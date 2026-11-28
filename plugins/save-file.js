// $saveFile(blob, filename): save a file to the device straight away.
//
// desktop / android: a normal <a download> click.
// iphone / ipad (safari, and the in-app browser whatsapp opens links in):
//   <a download> on a blob is ignored or blank in WKWebView, so we use the
//   share sheet ("Save to Files", or send it back to whatsapp). If the share
//   sheet is not allowed (no user gesture left, old iOS) we open the file so
//   iOS shows its own viewer, which has the share / save button.
//
// $downloadUrl(url, filename): fetch a remote file and save it the same way.
// If the fetch is blocked (CORS / offline) it falls back to opening the url.

const isIOS = () =>
	/iPad|iPhone|iPod/.test(navigator.userAgent) ||
	// iPadOS reports itself as a mac
	(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

function anchorDownload(href, filename) {
	const a = document.createElement("a");
	a.href = href;
	a.download = filename;
	a.rel = "noopener";
	a.style.display = "none";
	document.body.appendChild(a);
	a.click();
	a.remove();
}

function openUrl(url) {
	// popups are blocked inside whatsapp's browser, so fall back to the same tab
	const w = window.open(url, "_blank");
	if (!w) window.location.href = url;
}

async function saveFile(blob, filename) {
	if (isIOS()) {
		const file = new File([blob], filename, { type: blob.type || "application/pdf" });
		if (navigator.canShare && navigator.canShare({ files: [file] })) {
			try {
				await navigator.share({ files: [file], title: filename });
				return;
			} catch (e) {
				// the user closed the sheet: done, don't open anything else
				if (e && e.name === "AbortError") return;
				// NotAllowedError etc: fall through to opening the file
			}
		}

		const url = URL.createObjectURL(blob);
		openUrl(url);
		// iOS loads the blob lazily: revoking it right away gives a blank page
		setTimeout(() => URL.revokeObjectURL(url), 60 * 1000);
		return;
	}

	const url = URL.createObjectURL(blob);
	anchorDownload(url, filename);
	setTimeout(() => URL.revokeObjectURL(url), 10 * 1000);
}

async function downloadUrl(url, filename) {
	if (!filename) {
		try {
			filename = decodeURIComponent(new URL(url, location.href).pathname.split("/").pop()) || "file";
		} catch (e) {
			filename = "file";
		}
	}

	let blob;
	try {
		const res = await fetch(url, { mode: "cors" });
		if (!res.ok) throw new Error(`download failed (${res.status})`);
		blob = await res.blob();
	} catch (e) {
		console.error(e);
		openUrl(url);
		return;
	}
	await saveFile(blob, filename);
}

export default (ctx, inject) => {
	inject("saveFile", saveFile);
	inject("downloadUrl", downloadUrl);
};
