<template>
	<section class="car-files container grid grid-cols-1 md:grid-cols-2 gap-4">
		<div>
			<h1 class="my-4 opacity-60">صور السيارة</h1>

			<FileDropAble
				accept="image/*"
				:id="car._id"
				@input="(image) => $set(car, 'car_images', [...(car.car_images || []), { image, description: '' }])"
				@delete="
					(fileName) =>
						$set(car, 'car_images', (car.car_images || []).filter(({ image }) => image !== fileName))
				"
			>
				<template v-slot="{ removeFile, deleting }">
					<ul v-if="car.car_images && car.car_images.length" class="file-list">
						<li v-for="(file, n) in car.car_images" :key="n" class="file-item simple_form">
							<img :src="file.image" class="object-contain" />

							<button
								@click="removeFile(file.image)"
								class="remove-btn aspect-square"
								:disabled="deleting.includes(file.image)"
							>
								<font-awesome-icon
									:icon="deleting.includes(file.image) ? ['fas', 'spinner'] : ['fas', 'close']"
									:spin="deleting.includes(file.image)"
									class="text-red-400"
								/>
							</button>

							<div class="description form-input">
								<textarea v-model="file.description" placeholder="الوصف" rows="2"></textarea>
							</div>
						</li>
					</ul>
				</template>
			</FileDropAble>
		</div>
		<div>
			<h1 class="my-4 opacity-60">صور الملاحظات</h1>

			<FileDropAble
				:id="car._id"
				@input="(image) => $set(car, 'images', [...(car.images || []), { image, description: '' }])"
				@delete="
					(fileName) => $set(car, 'images', (car.images || []).filter(({ image }) => image !== fileName))
				"
			>
				<template v-slot="{ removeFile, deleting }">
					<ul v-if="car.images && car.images.length" class="file-list">
						<li v-for="(file, n) in car.images" :key="(file, n)" class="file-item simple_form">
							<img :src="file.image" />

							<button
								@click="removeFile(file.image)"
								class="remove-btn"
								:disabled="deleting.includes(file.image)"
							>
								<font-awesome-icon
									:icon="deleting.includes(file.image) ? ['fas', 'spinner'] : ['fas', 'close']"
									:spin="deleting.includes(file.image)"
								/>
							</button>

							<div class="description form-input">
								<textarea v-model="file.description" placeholder="الوصف" rows="2"></textarea>
							</div>
						</li>
					</ul>
				</template>
			</FileDropAble>
		</div>
	</section>
</template>

<script>
export default {
	props: ["car"],
};
</script>

<style lang="scss" scoped>
/* the image lists come from FileDropAble's slot, so ::v-deep reaches them */
.car-files ::v-deep {
	.file-drop-container {
		max-width: none;

		@media (max-width: 767px) {
			padding: 0;
		}
	}

	.file-drop-zone {
		@media (max-width: 767px) {
			padding: 24px 12px;
		}
	}

	.file-list {
		@media (max-width: 767px) {
			margin-top: 12px;
			padding: 10px;
		}
	}

	.file-item {
		gap: 0.75rem;

		img {
			width: 96px;
			height: 72px;
			object-fit: cover;
			border-radius: 6px;
			background: #eee;
		}

		/* big enough to hit with a finger */
		.remove-btn {
			min-width: 40px;
			min-height: 40px;
			display: inline-flex;
			align-items: center;
			justify-content: center;
		}

		.description {
			margin-top: 0.5em;
		}
	}
}
</style>
