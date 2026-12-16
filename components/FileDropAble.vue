<template>
	<label class="">
		<div class="file-drop-container m-auto">
			<div
				:class="['file-drop-zone', { 'drag-over': isDragOver }]"
				@dragenter="handleDragEnter"
				@dragover="handleDragOver"
				@dragleave="handleDragLeave"
				@drop.stop="handleDrop"
			>
				<div class="drop-content">
					<div class="drop-icon">
						<svg
							class="mx-auto"
							width="48"
							height="48"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							stroke-width="2"
						>
							<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
							<polyline points="7,10 12,15 17,10" />
							<line x1="12" y1="15" x2="12" y2="3" />
						</svg>
					</div>
					<h3 class="drop-title">أسقِط الملفات هنا</h3>
					<p class="drop-subtitle underline">"أو انقر للتصفح"</p>					<input
						type="file"
						@change="handleFileSelect"
						:multiple="!single"
						class="file-input"
						:accept="accept"
						:disabled="loading"
					/>
				</div>

				<div v-if="loading && branded" class="upload-loading">
					<TrueemitLoader :label="loadingText || 'جاري رفع الملف...'" :progress="progress" />
				</div>
				<div v-else-if="loading" class="upload-loading">
					<font-awesome-icon :icon="['fas', 'spinner']" spin class="text-3xl" />
					<span>{{ loadingText || "جاري رفع الصور..." }}</span>
				</div>
			</div>
		</div>

		<slot v-bind="{ files, removeFile, deleting }" />

		<div
			v-if="isDragOver"
			class="drag-overlay"
			@dragenter="handleDragEnter"
			@dragover="handleDragOver"
			@dragleave="handleDragLeave"
			@drop.stop="handleDrop"
		>
			<div class="drag-overlay-content">
				<div class="drag-overlay-icon">
					<svg
						class="mx-auto"
						width="64"
						height="64"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						stroke-width="2"
					>
						<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
						<polyline points="7,10 12,15 17,10" />
						<line x1="12" y1="15" x2="12" y2="3" />
					</svg>
				</div>
				<h2>أسقِط الملفات في أي مكان</h2>
			</div>
		</div>
	</label>
</template>

<script>
import { mapActions } from "vuex";
import { UPLOAD_URL, MAX_SIZE, MAX_SIZE_TEXT } from "~/plugins/upload";

// the api answers with 413 { code: "413", message: "Request Entity Too Large" }
// when the file is bigger than the allowed size (5 GB with the presigned
// upload, see plugins/upload.js). when the 413 comes from the edge (no cors
// headers) only a network error is seen, so anything bigger than this is
// reported as "too large" too instead of a meaningless generic error.
const TOO_LARGE_HINT = MAX_SIZE;

export default {
	name: "FileDropAble",
	// accept / loadingText let the same uploader serve images and videos —
	// the endpoint itself takes any file.
	// id = the car _id, kind = "image" | "video" | "file" — together they pick
	// the folder the file is stored in: {branch}/{id}/{kind}
	props: {
		id: String,
		kind: { type: String, default: "image" },
		accept: String,
		loadingText: String,
		single: Boolean,
		videoOnly: Boolean,
		// show the TRUEEMIT wordmark loader (TrueemitLoader) instead of the spinner
		branded: Boolean,
	},
	data() {
		return {
			isDragOver: false,
			files: [],
			dragCounter: 0,
			loading: false,
			progress: 0,
			deleting: [],
		};
	},
	methods: {
		...mapActions({ setAlert: "alert/add" }),

		handleDragEnter(e) {
			e.preventDefault();
			this.dragCounter++;
			this.isDragOver = true;
		},

		handleDragOver(e) {
			e.preventDefault();
		},

		handleDragLeave(e) {
			e.preventDefault();
			this.dragCounter--;
			if (this.dragCounter === 0) {
				this.isDragOver = false;
			}
		},

		handleDrop(e) {
			e.preventDefault();
			this.dragCounter = 0;
			this.isDragOver = false;

			const droppedFiles = Array.from(e.dataTransfer?.files || []);
			this.appendFiles(droppedFiles);
		},

		handleFileSelect(e) {
			const target = e.target;
			if (target.files) {
				const selectedFiles = Array.from(target.files);
				target.value = "";
				this.appendFiles(selectedFiles);
			}
		},

		async appendFiles(files) {
			let list = Array.from(files);
			if (!list.length || this.loading) return;

			// check the size before anything is sent: files over the api limit
			// (MAX_SIZE, see plugins/upload.js) are rejected here, the rest go on
			const tooBig = list.filter((file) => file.size > MAX_SIZE);
			if (tooBig.length) {
				const text = tooBig
					.map(
						(file) =>
							`حجم الملف "${file.name}" كبير جدًا${this.fileSize(file)} — الحد الأقصى ${MAX_SIZE_TEXT}`,
					)
					.join("\n");
				this.setAlert({ text, error: true });
				this.$emit("error", text);
				list = list.filter((file) => file.size <= MAX_SIZE);
				if (!list.length) return;
			}
			if (this.single && list.length !== 1) {
				this.setAlert({ text: "يرجى اختيار ملف فيديو واحد", error: true });
				return;
			}
			if (this.videoOnly && list.some((file) => !file.type.startsWith("video/"))) {
				this.setAlert({ text: "يرجى اختيار ملف فيديو صالح", error: true });
				return;
			}

			this.loading = true;
			this.$emit("loading", true);

			// overall progress of this batch: bytes sent / bytes to send
			const sent = list.map(() => 0);
			const total = list.reduce((sum, file) => sum + file.size, 0) || 1;
			this.setProgress(0);

			// every file is handled on its own so one rejected file
			// does not cancel the ones that can still be uploaded
			const errors = [];
			try {
				await Promise.all(
					list.map(async (file, i) => {
						try {
							// send request
							const res = await this.appendFile(file, (loaded) => {
								sent[i] = loaded;
								this.setProgress(sent.reduce((a, b) => a + b, 0) / total);
							});

							// update dom
							this.$emit("input", res.url);
							this.files.push(res.url);
						} catch (err) {
							console.error(err);
							errors.push(this.uploadErrorText(err, file));
						}
					}),
				);
			} finally {
				this.loading = false;
				this.$emit("loading", false);

				if (errors.length) {
					const text = errors.join("\n");
					this.setAlert({ text, error: true });
					this.$emit("error", text);
				}
			}
		},

		// turns an upload failure into a readable arabic message
		uploadErrorText(err, file) {
			const res = err?.response;
			const status = Number(res?.status || res?.data?.code || 0);
			const name = file?.name ? ` "${file.name}"` : "";

			const tooLarge = status == 413 || (!res && file?.size > TOO_LARGE_HINT);
			if (tooLarge)
				return `حجم الملف${name} كبير جدًا${this.fileSize(file)} — الرجاء ضغطه أو اختيار ملف أصغر`;

			if (!res) return `تعذر الاتصال بالخادم، لم يتم رفع الملف${name}`;

			return `حدث خطأ أثناء رفع الملف${name}، حاول مرة أخرى`;
		},

		fileSize(file) {
			if (!file?.size) return "";
			return ` (${(file.size / (1024 * 1024)).toFixed(1)} م.ب)`;
		},

		// stored under {branch}/{car id}/{kind} on the external api (plugins/upload.js)
		appendFile(file, onProgress) {
			return this.$upload(file, { id: this.id, kind: this.kind }, { onProgress });
		},

		// 0..100, also sent to the parent as the "progress" event
		setProgress(ratio) {
			const percent = Math.min(100, Math.max(0, Math.round(ratio * 100)));
			if (percent === this.progress) return;
			this.progress = percent;
			this.$emit("progress", percent);
		},

		async removeFile(fileName) {
			if (this.deleting.includes(fileName)) return;
			this.deleting.push(fileName);
			try {
				// DELETE https://api.trueemit.dev/cars/images is disabled on every branch:
				// files stay on the external api, they are only dropped from the car here.
				// await this.$axios.$delete(UPLOAD_URL, {
				// 	data: { url: fileName },
				// 	headers: { "Content-Type": "application/json" },
				// });
				this.$emit("delete", fileName);
				this.files = this.files.filter((i) => i != fileName);
			} catch (err) {
				console.error(err);
				this.setAlert({ text: "تعذر حذف الملف، حاول مرة أخرى", error: true });
			} finally {
				this.deleting = this.deleting.filter((i) => i != fileName);
			}
		},

		// Window-level drag and drop handlers
		handleWindowDragEnter(e) {
			e.preventDefault();
			this.dragCounter++;
			this.isDragOver = true;
		},

		handleWindowDragOver(e) {
			e.preventDefault();
		},

		handleWindowDragLeave(e) {
			e.preventDefault();
			this.dragCounter--;
			if (this.dragCounter === 0) this.isDragOver = false;
		},

		handleWindowDrop(e) {
			e.preventDefault();
			this.dragCounter = 0;
			this.isDragOver = false;

			const droppedFiles = Array.from(e.dataTransfer?.files || []);
			this.appendFiles(droppedFiles);
		},
	},

	mounted() {
		window.addEventListener("dragenter", this.handleWindowDragEnter);
		window.addEventListener("dragover", this.handleWindowDragOver);
		window.addEventListener("dragleave", this.handleWindowDragLeave);
		window.addEventListener("drop", this.handleWindowDrop);
	},

	beforeDestroy() {
		window.removeEventListener("dragenter", this.handleWindowDragEnter);
		window.removeEventListener("dragover", this.handleWindowDragOver);
		window.removeEventListener("dragleave", this.handleWindowDragLeave);
		window.removeEventListener("drop", this.handleWindowDrop);
	},
};
</script>

<style lang="scss" scoped>
.file-drop-container {
	max-width: 500px;
	padding: 20px;
}

.file-drop-zone {
	border: 2px dashed #ddd;
	border-radius: 12px;
	padding: 40px 20px;
	text-align: center;
	background-color: #fafafa;
	transition: all 0.3s ease;
	cursor: pointer;
	position: relative;
	overflow: hidden;

	&:hover {
		border-color: #007bff;
		background-color: #f0f8ff;
	}

	&.drag-over {
		border-color: #007bff;
		background-color: #e8f4ff;
		transform: scale(1.02);
		box-shadow: 0 8px 25px rgba(0, 123, 255, 0.15);
	}
}

.drop-content {
	pointer-events: none;
}

.upload-loading {
	position: absolute;
	inset: 0;
	z-index: 5;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.6em;
	background-color: rgba(255, 255, 255, 0.85);
	backdrop-filter: blur(2px);
	color: #007bff;
	font-weight: 600;
}

.drop-icon {
	color: #666;
	margin-bottom: 16px;
	transition: color 0.3s ease;

	.drag-over & {
		color: #007bff;
	}
}

.drop-title {
	margin: 0 0 8px 0;
	color: #333;
	font-size: 18px;
	font-weight: 600;
}

.drop-subtitle {
	margin: 0;
	color: #666;
	font-size: 14px;
}

.file-input {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	opacity: 0;
	cursor: pointer;
	pointer-events: all;
}

.file-list {
	margin-top: 24px;
	padding: 20px;
	background-color: #f8f9fa;
	border-radius: 8px;

	h4 {
		margin: 0 0 16px 0;
		color: #333;
		font-size: 16px;
		font-weight: 600;
	}

	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}
}

.file-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 12px 16px;
	margin-bottom: 8px;
	background-color: white;
	border-radius: 6px;
	border: 1px solid #e9ecef;
	transition: all 0.2s ease;
	flex-wrap: wrap;

	img {
		width: 45px;
		height: 45px;
		display: block;
		object-fit: cover;
		border-radius: 5px;
	}

	.description {
		width: 100%;
		margin: 1em 0 0;

		textarea {
			height: 5em;
		}
	}

	&:hover {
		border-color: #007bff;
		box-shadow: 0 2px 8px rgba(0, 123, 255, 0.1);
	}

	&:last-child {
		margin-bottom: 0;
	}
}

.file-name {
	flex: 1;
	text-align: left;
	color: #333;
	font-weight: 500;
}

.file-size {
	color: #666;
	font-size: 14px;
	margin-right: 12px;
}

.remove-btn {
	background: none;
	border: none;
	color: #dc3545;
	font-size: 18px;
	cursor: pointer;
	padding: 4px 8px;
	border-radius: 4px;
	transition: background-color 0.2s ease;

	&:hover {
		background-color: #f8d7da;
	}
}

.drag-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background-color: rgba(0, 123, 255, 0.9);
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
	backdrop-filter: blur(5px);
	animation: fadeIn 0.2s ease;
}

.drag-overlay-content {
	text-align: center;
	color: white;
	padding: 40px;
	border-radius: 16px;
	background-color: rgba(255, 255, 255, 0.1);
	border: 2px solid rgba(255, 255, 255, 0.3);
	backdrop-filter: blur(10px);
	transform: scale(0.9);
	animation: scaleIn 0.3s ease forwards;
}

.drag-overlay-icon {
	margin-bottom: 20px;
	animation: bounce 1s infinite;
}

.drag-overlay-content h2 {
	margin: 0;
	font-size: 28px;
	font-weight: 600;
	text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

@keyframes fadeIn {
	from {
		opacity: 0;
	}
	to {
		opacity: 1;
	}
}

@keyframes scaleIn {
	from {
		transform: scale(0.9);
	}
	to {
		transform: scale(1);
	}
}

@keyframes bounce {
	0%,
	20%,
	50%,
	80%,
	100% {
		transform: translateY(0);
	}
	40% {
		transform: translateY(-10px);
	}
	60% {
		transform: translateY(-5px);
	}
}

@media (prefers-color-scheme: dark) {
	.file-drop-zone {
		background-color: #2d3748;
		border-color: #4a5568;

		&:hover {
			background-color: #1a202c;
			border-color: #3182ce;
		}

		&.drag-over {
			background-color: #2c5aa0;
		}
	}

	.drop-title {
		color: #e2e8f0;
	}

	.drop-subtitle {
		color: #a0aec0;
	}

	.file-list {
		background-color: #2d3748;

		h4 {
			color: #e2e8f0;
		}
	}

	.file-item {
		background-color: #1a202c;
		border-color: #4a5568;

		&:hover {
			border-color: #3182ce;
		}
	}

	.file-name {
		color: #e2e8f0;
	}

	.file-size {
		color: #a0aec0;
	}
}
</style>
