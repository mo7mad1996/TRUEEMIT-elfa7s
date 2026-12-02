<template>
	<!-- branded loading state, ported from the trueemit dashboard (DashLoader.vue):
	     the TRUEEMIT wordmark (static/text.svg) used as a mask over a gray
	     gradient that sweeps on a 0.6s shimmer -->
	<div class="trueemit-loader" role="status">
		<span class="trueemit-loader__mark" aria-hidden="true" />
		<span v-if="label" class="trueemit-loader__label">{{ label }}</span>

		<!-- optional upload progress, 0..100 -->
		<template v-if="progress != null">
			<div
				class="trueemit-loader__bar"
				role="progressbar"
				aria-valuemin="0"
				aria-valuemax="100"
				:aria-valuenow="progress"
			>
				<span :style="{ width: progress + '%' }" />
			</div>
			<span class="trueemit-loader__percent" dir="ltr">{{ progress }}%</span>
		</template>
	</div>
</template>

<script>
export default {
	name: "TrueemitLoader",
	props: { label: String, progress: { type: Number, default: null } },
};
</script>

<style lang="scss" scoped>
.trueemit-loader {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 0.75rem;
	padding: 2rem 0;
}

.trueemit-loader__mark {
	width: 132px;
	height: 19px;
	/* two-band gradient with a one-tile period, so the left-to-right sweep
	   loops seamlessly (no bounce, no jump at the reset) */
	background: linear-gradient(
		100deg,
		#6a8183 0%,
		rgba(106, 129, 131, 0.2) 25%,
		#6a8183 50%,
		rgba(106, 129, 131, 0.2) 75%,
		#6a8183 100%
	);
	background-size: 200% 100%;
	-webkit-mask: url("/text.svg") center / contain no-repeat;
	mask: url("/text.svg") center / contain no-repeat;
	animation: trueemit-loader-shimmer 0.6s linear infinite;
}

.trueemit-loader__label {
	color: #6a8183;
	font-size: 0.875rem;
	font-weight: 600;
}

.trueemit-loader__bar {
	width: min(240px, 80%);
	height: 8px;
	border-radius: 999px;
	background: rgba(106, 129, 131, 0.2);
	overflow: hidden;

	span {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: #6a8183;
		transition: width 0.2s linear;
	}
}

.trueemit-loader__percent {
	color: #6a8183;
	font-size: 1rem;
	font-weight: 700;
}

@keyframes trueemit-loader-shimmer {
	from {
		background-position: 100% 0;
	}
	to {
		background-position: 0% 0;
	}
}

@media (prefers-reduced-motion: reduce) {
	.trueemit-loader__mark {
		animation: none;
		opacity: 0.55;
	}
}
</style>
