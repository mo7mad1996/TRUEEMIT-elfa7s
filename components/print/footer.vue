<template>
	<!-- shown on every report page, for every user: the disclaimer always,
	     the shop contact details only when the shop has an address -->
	<footer class="footer text-center bg-neutral-50">
		<p class="disclaimer">
			هذا التقرير ما هو الا رأي المركز الفني، والمركز لا يتحمل اي خسارة مادية او معنوية او
			تعويضات تنتج عنه.
		</p>

		<template v-if="$shop.address">
			<hr class="m-0 border-black" />
			<div class="flex">
				<div class="right">
					<span>
						<font-awesome-icon :icon="['fas', 'map-location-dot']" />
						{{ $shop.address }}
					</span>
					<span v-if="$shop.phone">
						<font-awesome-icon :icon="['fas', 'mobile-screen-button']" />
						{{ $shop.phone }}
					</span>
				</div>

				<div class="left">
					<span v-if="$shop.website_url">
						<font-awesome-icon :icon="['fas', 'globe']" />
						{{ $shop.website_url }}
					</span>
					<span v-if="$shop.twitter">
						<font-awesome-icon :icon="['fab', 'twitter']" />
						{{ $shop.twitter }}
					</span>
					<span v-if="$shop.tiktok">
						<font-awesome-icon :icon="['fab', 'tiktok']" />
						{{ $shop.tiktok }}
					</span>
				</div>
			</div>
		</template>
	</footer>
</template>

<style lang="scss" scoped>
footer.footer {
	display: table-footer-group;
}

.disclaimer {
	margin: 0;
	padding: 0.35em 0.5em;
	font-size: 11px;
	font-weight: 600;
	line-height: 1.5;
	color: #333;
}

.flex {
	display: flex;
	justify-content: space-between;
}
</style>
