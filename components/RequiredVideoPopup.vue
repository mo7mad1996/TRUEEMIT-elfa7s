<template>
	<!-- the "welcome video" step of a new car report: shown over the form until
	     one video is uploaded. used by pages/engineer/_id.vue and pages/exclusive/_id.vue -->
	<div
		ref="overlay"
		class="required-video-overlay"
		role="dialog"
		aria-modal="true"
		aria-labelledby="required-video-title"
	>
		<div class="required-video-dialog">
			<h2 id="required-video-title" class="text-xl font-bold">إضافة فيديو السيارة</h2>
			<p v-if="!uploading">يجب رفع فيديو للسيارة قبل المتابعة.</p>

			<!-- while uploading, this large status replaces the drop zone so it is
			     clearly visible on a phone screen too -->
			<div v-if="uploading" class="uploading-status" aria-live="polite">
				<TrueemitLoader label="جاري اضافة الفيديو..." :progress="progress" />
				<p class="text-sm opacity-70">لا تغلق الصفحة حتى تكتمل إضافة الفيديو</p>
			</div>

			<!-- v-show, not v-if: the uploader must stay mounted while it uploads -->
			<FileDropAble
				v-show="!uploading"
				ref="upload"
				:id="id"
				kind="video"
				:single="true"
				:video-only="true"
				branded
				accept="video/*"
				loading-text="جاري اضافة الفيديو..."
				@input="uploaded"
				@loading="setUploading"
				@progress="progress = $event"
			/>

			<!-- back button: always the last thing in the popup, full width at the bottom.
			     hidden while uploading, leaving then would lose the video -->
			<button
				v-if="!uploading"
				type="button"
				@click="$emit('back')"
				class="btn d-block w-full mt-6 red"
			>
				رجوع
				<font-awesome-icon :icon="['fas', 'arrow-left']" />
			</button>
		</div>
	</div>
</template>

<script>
import { mapActions } from "vuex";

export default {
	name: "RequiredVideoPopup",
	// id = the car _id (the video is stored under {branch}/{id}/video)
	// emits: "input" (the uploaded video url), "back" (the back button)
	props: { id: String },
	data: () => ({ uploading: false, progress: 0 }),
	mounted() {
		this.$nextTick(() => {
			const input = this.$refs.upload?.$el.querySelector('input[type="file"]');
			if (input) input.focus();
		});
	},
	methods: {
		...mapActions({ setAlert: "alert/add" }),

		setUploading(on) {
			this.uploading = on;
			if (!on) return;
			this.progress = 0;
			// on a phone the popup may be scrolled: bring the status into view
			this.$nextTick(() => this.$refs.overlay?.scrollTo({ top: 0, behavior: "smooth" }));
		},

		uploaded(url) {
			if (typeof url !== "string" || !url.trim()) {
				console.error("Video upload returned an invalid URL");
				this.setAlert({ text: "تعذر اضافة الفيديو، حاول مرة أخرى", error: true });
				return;
			}
			this.$emit("input", url);
		},
	},
};
</script>

<style lang="scss" scoped>
.required-video-overlay {
	position: fixed;
	inset: 0;
	z-index: 100;
	/* flex + margin:auto centers the dialog but, unlike place-items:center,
	   never cuts off its top when it is taller than the screen */
	display: flex;
	overflow-y: auto;
	padding: 1rem;
	background: rgba(0, 0, 0, 0.6);
}

.required-video-dialog {
	margin: auto;
	width: min(100%, 560px);
	padding: 1.5rem;
	border-radius: 0.75rem;
	background: white;
	text-align: center;
}

.uploading-status {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 0.5rem;
	padding: 2rem 0 1rem;
}

.red {
	background: rgb(186, 38, 38);
	border-color: rgb(186, 38, 38);

	&:hover,
	&:focus {
		background: rgb(227, 48, 48);
		border-color: rgb(227, 48, 48);
	}
}
</style>
