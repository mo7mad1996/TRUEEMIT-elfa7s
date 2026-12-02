<template>
  <div v-if="car">
    <!-- a new car report can not be filled before a video is uploaded -->
    <RequiredVideoPopup
      v-if="requiresVideo"
      :id="car._id"
      @input="addRequiredVideo"
      @back="$router.push('/engineer')"
    />

    <EngineerHeader :car="car" />
    <FirstPage :car="car" v-if="car?.service != 'محركات'" />
    <SecondPage :car="car" />
    <Files :car="car" />
    <Videos :car="car" />

    <SaveBar
      :saved="car.saved"
      :dirty="car.updated"
      :loading="loading"
      @save="save"
      @print="print"
      @back="$router.push('/engineer')"
    />
  </div>
  <div v-else class="text-center font-bold pt-12">
    جاري تحميل بيانات السيارة
  </div>
</template>

<script>
import EngineerHeader from "@/components/engineer/header";
import SecondPage from "@/components/engineer/SecondPage";
import FirstPage from "@/components/engineer/First_page";
import Files from "@/components/engineer/Files";
import Videos from "@/components/engineer/Videos";

import { mapActions } from "vuex";
import { carSnapshot } from "@/plugins/car-snapshot";

export default {
  middleware: "engineer",
  props: ["cars", "socket", "updateCars"],
  head: () => ({ title: " فحص السياره" }),
  // baseline = snapshot of the car as the server last got it (or as it was
  // opened); car.updated is true only while the car really differs from it
  data: () => ({ car: null, loading: false, baseline: null, dirtyAtLoad: false }),
  computed: {
    // a car that was never saved needs at least one uploaded video
    requiresVideo() {
      return Boolean(
        this.car &&
          !this.car.saved &&
          !(this.car.videos || []).some(
            (item) => item && typeof item.video === "string" && item.video.trim()
          )
      );
    },
  },
  methods: {
    ...mapActions({ setAlert: "alert/add" }),

    // RequiredVideoPopup only emits a checked, non-empty url
    addRequiredVideo(url) {
      this.$set(this.car, "videos", [
        ...(this.car.videos || []),
        { video: url, description: "" },
      ]);
    },

    // compare with the baseline instead of guessing from "something changed":
    // a re-assignment with the same values no longer flips the button back
    // to "حفظ" right after saving
    update() {
      if (!this.car || this.baseline == null) return;
      const dirty = this.dirtyAtLoad || carSnapshot(this.car) !== this.baseline;
      if (this.car.updated !== dirty) this.car.updated = dirty;
    },

    print() {
      open("/print/" + this.$route.params.id);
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
      let url = "/cars/update";
      if (!this.car.saved) url = "/cars/save";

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
          this.socket.emit("save-car");
        })
        .catch((err) => {
          console.error(err);
          this.setAlert({
            text: err.response?.data?.error || "تعذر حفظ السيارة",
            error: true,
          });
        })
        .finally(() => (this.loading = false));
    },

    getCar() {
      // wait if no cars
      if (!this.cars) return;
      if (!this.cars.length) return this.$router.push("/");

      this.car = this.cars.filter((car) => car._id == this.$route.params.id)[0];

      // if no car go home
      if (!this.car) return this.$router.push("/");

      // first time this car is opened here: remember how it looks now
      if (this.baseline == null) {
        this.baseline = carSnapshot(this.car);
        this.dirtyAtLoad = Boolean(this.car.updated);
      }
    },
  },
  mounted() {
    this.getCar();

    if (this.car) this.socket.emit("join-room", this.car._id);

    // socket
    this.socket.on("delete-car", () =>
      this.setAlert({ text: "شخص ما حذف السيارة", error: true })
    );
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
  },
};
</script>

<style lang="scss" scoped>
.fixed {
  position: fixed;
  padding: 2em;
  top: 0;
  backdrop-filter: blur(5px);
}
</style>
