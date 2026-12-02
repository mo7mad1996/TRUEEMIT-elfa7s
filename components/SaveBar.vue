<template>
	<!-- the sticky save / print / back bar under the car form.
	     used by pages/engineer/_id.vue and pages/exclusive/_id.vue -->
	<div class="save-bar container">
		<!-- where the report stands, so the result of saving is always visible -->
		<p class="save-status" :class="statusClass" aria-live="polite">
			<font-awesome-icon :icon="statusIcon" :spin="loading" />
			{{ statusText }}
		</p>

		<div class="save-actions">
			<!-- nothing to save: print is the main action -->
			<button
				v-if="canPrint"
				type="button"
				@click="$emit('print')"
				class="btn green"
			>
				طباعه
				<font-awesome-icon :icon="['fas', 'print']" />
			</button>

			<button
				v-else
				type="button"
				:disabled="loading"
				@click="$emit('save')"
				class="btn"
			>
				<Loader v-if="loading" />
				<template v-else>
					حفظ
					<font-awesome-icon :icon="['fas', 'floppy-disk']" />
				</template>
			</button>

			<button
				v-if="saved || !dirty"
				type="button"
				@click="$emit('back')"
				class="btn red"
			>
				رجوع
				<font-awesome-icon :icon="['fas', 'arrow-left']" />
			</button>
		</div>
	</div>
</template>

<script>
export default {
	name: "SaveBar",
	// saved = the car exists in the database, dirty = it has changes the
	// database does not have yet. emits: save, print, back
	props: {
		saved: Boolean,
		dirty: Boolean,
		loading: Boolean,
	},
	computed: {
		canPrint() {
			return this.saved && !this.dirty && !this.loading;
		},
		statusText() {
			if (this.loading) return "جاري الحفظ...";
			if (!this.saved) return "لم يتم حفظ التقرير بعد";
			if (this.dirty) return "يوجد تعديلات غير محفوظة";
			return "تم الحفظ، التقرير جاهز للطباعة";
		},
		statusIcon() {
			if (this.loading) return ["fas", "spinner"];
			if (!this.saved || this.dirty) return ["fas", "circle-exclamation"];
			return ["fas", "circle-check"];
		},
		statusClass() {
			if (this.loading) return "is-saving";
			if (!this.saved || this.dirty) return "is-dirty";
			return "is-saved";
		},
	},
};
</script>

<style lang="scss" scoped>
.save-bar {
	position: sticky;
	bottom: 1rem;
	z-index: 20;
	margin-top: 1.5rem;
	padding: 0.75rem;
	border-radius: 0.75rem;
	background: rgba(255, 255, 255, 0.95);
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
	backdrop-filter: blur(4px);
}

.save-status {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 0.5em;
	margin: 0 0 0.6rem;
	font-size: 0.9rem;
	font-weight: 600;

	&.is-saved {
		color: rgb(22, 128, 61);
	}
	&.is-dirty {
		color: rgb(180, 83, 9);
	}
	&.is-saving {
		color: #555;
	}
}

.save-actions {
	display: flex;
	gap: 0.75rem;

	.btn {
		flex: 1;
		min-height: 2.9rem;
	}
}

.green {
	background: rgb(22, 128, 61);
	border-color: rgb(22, 128, 61);

	&:hover,
	&:focus {
		background: rgb(21, 150, 70);
		border-color: rgb(21, 150, 70);
	}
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
