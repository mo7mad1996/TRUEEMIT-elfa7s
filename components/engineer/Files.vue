<template>
	<section class="container grid grid-cols-2 gap-4">
		<div class="col-span-1">
			<h1 class="my-4 opacity-60">صور السيارة</h1>

			<FileDropAble
				accept="image/*"
				:id="car._id"
				@input="(image) => add('car_images', image)"
				@delete="(fileName) => remove('car_images', fileName)"
			>
				<template v-slot="{ removeFile, deleting }">
					<ul v-if="carImages.length" class="file-list">
						<li v-for="(file, n) in carImages" :key="n" class="file-item simple_form">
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
		<div class="col-span-1">
			<h1 class="my-4 opacity-60">صور الملاحظات</h1>

			<FileDropAble
				class="col-span-1"
				:id="car._id"
				@input="(image) => add('images', image)"
				@delete="(fileName) => remove('images', fileName)"
			>
				<template v-slot="{ removeFile, deleting }">
					<ul v-if="noteImages.length" class="file-list">
						<li v-for="(file, n) in noteImages" :key="n" class="file-item simple_form">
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
	computed: {
		// cars saved before these fields existed have no arrays at all
		carImages() {
			return this.car.car_images || [];
		},
		noteImages() {
			return this.car.images || [];
		},
	},
	methods: {
		add(field, image) {
			this.$set(this.car, field, [...(this.car[field] || []), { image, description: "" }]);
		},
		remove(field, fileName) {
			this.$set(
				this.car,
				field,
				(this.car[field] || []).filter(({ image }) => image !== fileName),
			);
		},
	},
};
</script>
