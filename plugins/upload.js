// every file goes to the external trueemit api (cloudflare r2) so the stored
// urls are reachable from outside the shop network (needed for the report sync).
// the api stores it under `cars/files/<dir>/`, and dir is built here so all
// uploads follow one layout:
//
//   {branch}/{car-id}/car-images   car images, note images, section images
//   {branch}/{car-id}/videos       car videos
//   {branch}/{car-id}/pdfs         the computer scan pdf
//   {branch}/branch-logos          shop / exclusive user logos
//
// docs: https://api.trueemit.dev/docs/management#/Files
export const UPLOAD_URL = "https://api.trueemit.dev/cars/images";
export const PRESIGN_URL = "https://api.trueemit.dev/cars/images/upload-url";

// FileDropAble `kind` -> folder under the car id
export const FOLDERS = { image: "car-images", video: "videos", file: "pdfs" };
export const LOGOS_FOLDER = "branch-logos";

// POST /cars/images goes through vercel and is capped at 4.5 MB;
// the presigned direct-to-r2 upload (POST /cars/images/upload-url) takes up to 5 GB
export const DIRECT_LIMIT = 4.5 * 1024 * 1024;
export const MAX_SIZE = 5 * 1024 * 1024 * 1024;
export const MAX_SIZE_TEXT = "5 ج.ب";

// keep each path segment a plain folder name (no "/" or ".." from an id)
const clean = (v) => String(v || "").replace(/[^\w-]/g, "");

export function uploadDir({ id, kind = "image", logo = false } = {}) {
	const branch = clean(process.env.BRANCH) || "default";
	if (logo) return `${branch}/${LOGOS_FOLDER}`;

	const folder = FOLDERS[kind] || FOLDERS.file;
	const car = clean(id);
	return car ? `${branch}/${car}/${folder}` : `${branch}/${folder}`;
}

// an axios-like error so callers can read err.response.status either way
function httpError(status, message) {
	const err = new Error(message);
	err.response = { status, data: { code: String(status), message } };
	return err;
}

export default ({ $axios }, inject) => {
	// 1) ask the api for a presigned url, 2) PUT the raw file straight to r2
	// PUT the file to the signed url. XMLHttpRequest, not fetch, because only
	// xhr reports upload progress; and not $axios, because the signed request
	// must not carry our Authorization header or the axios baseURL
	function put(uploadUrl, method, headers, file, onProgress) {
		return new Promise((resolve, reject) => {
			const xhr = new XMLHttpRequest();
			xhr.open(method || "PUT", uploadUrl);
			Object.entries(headers || {}).forEach(([k, v]) => xhr.setRequestHeader(k, v));

			xhr.upload.onprogress = (e) => {
				if (e.lengthComputable) onProgress(e.loaded, e.total);
			};
			xhr.onload = () =>
				xhr.status >= 200 && xhr.status < 300
					? resolve()
					: reject(httpError(xhr.status, `direct upload failed (${xhr.status})`));
			// network error: no response object, like a failed fetch
			xhr.onerror = () => reject(new Error("direct upload network error"));
			xhr.send(file);
		});
	}

	// 1) ask the api for a presigned url, 2) PUT the raw file straight to r2
	async function presigned(file, dir, onProgress) {
		const { uploadUrl, method, headers, url } = await $axios.$post(
			PRESIGN_URL,
			{ filename: file.name, size: file.size, contentType: file.type || undefined },
			{ params: { dir } },
		);

		await put(uploadUrl, method, headers, file, onProgress);
		return { url };
	}

	// the old single-request upload, only valid up to 4.5 MB
	function direct(file, dir, onProgress) {
		const formData = new FormData();
		// file.name, not file.filename (undefined) — the api builds the
		// blob path from it, so this is what keeps the .mp4 / .jpg extension
		formData.append("file", file, file.name);

		return $axios.$post(UPLOAD_URL, formData, {
			params: { dir },
			headers: { "Content-Type": "multipart/form-data" },
			onUploadProgress: (e) => e.total && onProgress(e.loaded, e.total),
		});
	}

	/**
	 * upload one file, resolves with `{ url }`.
	 * @param {File} file
	 * @param {{ id?: string, kind?: "image"|"video"|"file", logo?: boolean }} where
	 * @param {{ onProgress?: (loaded: number, total: number) => void }} options
	 */
	inject("upload", async (file, where = {}, { onProgress = () => {} } = {}) => {
		if (file.size > MAX_SIZE) throw httpError(413, "Request Entity Too Large");

		const dir = uploadDir(where);
		try {
			return await presigned(file, dir, onProgress);
		} catch (err) {
			// small files can still go through the regular endpoint
			if (file.size > DIRECT_LIMIT) throw err;
			console.warn("presigned upload failed, retrying directly:", err);
			onProgress(0, file.size);
			return direct(file, dir, onProgress);
		}
	});
};
