<template>
	<div v-if="car">
		<!-- a new car report can not be filled before a video is uploaded -->
		<RequiredVideoPopup
			v-if="requiresVideo"
			:id="car._id"
			@input="addRequiredVideo"
			@back="goBack"
		/>

		<template v-else>
			<EngineerHeader :car="car" />
			<FirstPage :car="car" v-if="car?.service != 'محركات'" />
			<secondPage :car="car" />
			<Files :car="car" />
			<Videos :car="car" />
			<Sections :car="car" />

			<SaveBar
				:saved="car.saved"
				:dirty="car.updated"
				:loading="loading"
				@save="save"
				@print="print"
				@back="$router.push('/exclusive')"
			/>
		</template>
	</div>
	<div v-else-if="notFound" class="container text-center pt-12 flex flex-col items-center gap-4">
		<p class="font-bold">لم يتم العثور على السيارة</p>

		<button @click="$router.push('/exclusive/cars')" class="btn d-block red">
			السيارات
			<font-awesome-icon :icon="['fas', 'arrow-left']" />
		</button>
	</div>
	<div v-else class="text-center font-bold pt-12">جاري تحميل بيانات السيارة</div>
</template>

<script>
import EngineerHeader from "@/components/engineer/header";
import SecondPage from "@/components/engineer/SecondPage";
import FirstPage from "@/components/engineer/First_page";
import Files from "@/components/engineer/Files";
import Videos from "@/components/engineer/Videos";
import Sections from "@/components/engineer/Sections";

import { mapActions } from "vuex";
import { carSnapshot } from "@/plugins/car-snapshot";

export default {
	middleware: "exclusive",
	props: ["cars", "socket", "updateCars"],
	head: () => ({ title: " فحص السياره" }),
	data: () => ({
		car: null,
		loading: false,
		notFound: false,
		fetching: false,
		triedDB: false,
		leavingOnPurpose: false,
		// baseline = snapshot of the car as the server last got it (or as it
		// was opened); car.updated is true only while the car differs from it
		baseline: null,
		dirtyAtLoad: false,
	}),
	computed: {
		requiresVideo() {
			return Boolean(
				this.car &&
					!this.car.saved &&
					!(this.car.videos || []).some(
						(item) => item && typeof item.video === "string" && item.video.trim(),
					),
			);
		},
	},
	beforeRouteLeave(to, from, next) {
		this.checkVideoBeforeLeaving(next);
	},
	beforeRouteUpdate(to, from, next) {
		if (to.params.id === from.params.id) return next();
		this.checkVideoBeforeLeaving(next);
	},
	methods: {
		...mapActions({ setAlert: "alert/add" }),

		// the back button on the video popup: leaving on purpose is allowed,
		// only accidental navigation away is blocked
		goBack() {
			this.leavingOnPurpose = true;
			this.$router.push("/exclusive");
		},

		checkVideoBeforeLeaving(next) {
			if (!this.requiresVideo || this.leavingOnPurpose) return next();
			this.setAlert({ text: "يجب رفع فيديو للسيارة قبل المغادرة", error: true });
			next(false);
		},

		// RequiredVideoPopup only emits a checked, non-empty url
		addRequiredVideo(url) {
			this.$set(this.car, "videos", [...(this.car.videos || []), { video: url, description: "" }]);
		},

		confirmLeave(event) {
			if (!this.requiresVideo) return;
			event.preventDefault();
			event.returnValue = "";
		},

		// compare with the baseline instead of guessing from "something changed":
		// getCar() re-assigns car.sections on every list update, which used to
		// flip the button back to "حفظ" right after saving
		update() {
			if (!this.car || this.baseline == null) return;
			const dirty = this.dirtyAtLoad || carSnapshot(this.car) !== this.baseline;
			if (this.car.updated !== dirty) this.car.updated = dirty;
		},

		print() {
			open("/print/" + this.$route.params.id + "?pdf");
		},

		save() {
			if (this.requiresVideo)
				return this.setAlert({ text: "يجب رفع فيديو للسيارة قبل الحفظ", error: true });
			if (!this.car.payment || !this.car.cost) {
				window.scrollTo({ top: 0, behavior: "smooth" });
				return this.setAlert({ text: "تاكد من بيانات الدفع", error: true });
			}

			// nothing changed since the last save: the button is "طباعه"
			if (!this.car.updated && this.car.saved) return this.print();

			// remove client
			if (this.car.payment !== "أجل") delete this.car.client;

			// check about the payment and client
			if (this.car.payment == "أجل" && this.car.client == undefined)
				return this.setAlert({ text: "يجب اضافة عميل", error: true });

			// update the car with cost_disabled => false
			this.car.cost_disabled = true;

			this.loading = true;
			let url = "/cars-exclusive/update";
			if (!this.car.saved) url = "/cars-exclusive/save";

			// what the server gets — edits typed while the request runs stay "unsaved"
			const sent = carSnapshot(this.car);

			this.$axios
				.$post(url, this.car)
				.then((res) => {
					this.baseline = sent;
					this.dirtyAtLoad = false;
					this.car.saved = true;
					this.car.updated = carSnapshot(this.car) !== sent;

					this.setAlert({ text: "تم الحفظ" });

					// socket
					// this.socket.emit("save-car");
				})
				.catch((err) => {
					console.error(err);
					this.setAlert({ text: err.response?.data?.error || "تعذر حفظ السيارة", error: true });
				})
				.finally(() => (this.loading = false));
		},

		async getCar() {
			const id = this.$route.params.id;

			// a car that is still being worked on lives in the realtime list
			const draft = (this.cars || []).find((car) => car._id == id);

			if (draft) {
				this.car = draft;
				this.notFound = false;
			}
			// an already saved car is only in the database — open it for editing
			else if (!this.car && !this.fetching && !this.triedDB) {
				this.fetching = true;
				this.triedDB = true;

				try {
					const saved = await this.$axios.$get("/cars-exclusive/" + id);
					this.car = { ...saved, saved: true, updated: false };
				} catch (err) {
					// it may still be a draft the socket has not delivered yet,
					// the watcher below picks it up and clears this
					this.notFound = true;
				} finally {
					this.fetching = false;
				}
			}

			if (!this.car) return;

			// if no sections
			const sections = this.$auth.user.sections.map((s) => ({
				...s,
				items: s.items.map((i) => ({ ...i, description: "", image: "" })),
			}));

			if (this.car.sections.length == 0) this.car.sections = sections;

			// first time this car is opened here: remember how it looks now
			// (after the sections above, so filling them is not an "edit")
			if (this.baseline == null) {
				this.baseline = carSnapshot(this.car);
				this.dirtyAtLoad = Boolean(this.car.updated);
			}

			this.socket.emit("join-room", this.car._id);
		},
	},
	mounted() {
		window.addEventListener("beforeunload", this.confirmLeave);
		this.getCar();

		// socket
		this.socket.on("delete-car", () => this.setAlert({ text: "شخص ما حذف السيارة", error: true }));
	},
	beforeDestroy() {
		window.removeEventListener("beforeunload", this.confirmLeave);
	},

	watch: {
		cars() {
			this.getCar();
		},
		car: {
			handler() {
				this.update();
			},
			deep: true,
		},
	},

	components: {
		EngineerHeader,
		SecondPage,
		FirstPage,
		Files,
		Videos,
		Sections,
	},
};
</script>

<style lang="scss" scoped>
.red {
	background: rgb(186, 38, 38);

	&:hover,
	&:focus {
		background: rgb(227, 48, 48);
	}
}

.fixed {
	position: fixed;
	padding: 2em;
	top: 0;
	backdrop-filter: blur(5px);
}
</style>
