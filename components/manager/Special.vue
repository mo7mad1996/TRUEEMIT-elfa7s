<template>
  <section class="simple_form">
    <div class="row">
      <div class="form-input">
        <label for="start">من</label>
        <DatePicker v-model="start" id="start" />
      </div>
      <div class="form-input">
        <label for="end">إلى</label>
        <DatePicker v-model="end" id="end" />
      </div>
    </div>

    <Charts
      v-if="cars"
      :data="filtered"
      :x="charts.x"
      :y="charts.y"
      :pays_enabled="pays_enabled"
    />
  </section>
</template>

<script>
//
import Charts from "@/components/manager/charts";

export default {
  // `base` picks the collection (/cars or /cars-exclusive) — or several, as an
  // array, whose cars are merged — and `user` narrows an exclusive report down
  // to a single company
  props: {
    base: { type: [String, Array], default: "/cars" },
    user: { type: String, default: "" },
    // client payments belong to the shop — off for an exclusive-only report
    pays_enabled: { type: Boolean, default: true },
    // optional report-wide filters from the statistics page
    service: { type: String, default: "" },
    payment: { type: String, default: "" },
  },
  data() {
    const date = new Date();

    return {
      start: date.toISOString().slice(0, 10), // today
      end: date.toISOString().slice(0, 10),
      cars: null, // data to show
    };
  },
  watch: {
    start() {
      this.getData(this.start, this.end);
    },
    end() {
      this.getData(this.start, this.end);
    },
    user() {
      this.getData(this.start, this.end);
    },
    base() {
      this.getData(this.start, this.end);
    },
  },
  methods: {
    async getData(s, e) {
      // main constanrs
      const one_day = 1000 * 60 * 60 * 24;
      const start = new Date(s).getTime();
      const end = new Date(e).getTime();

      // timestamps
      const start_timestamp = Math.min(start, end);
      const end_timestamp = Math.max(start, end) + one_day;

      // request — one per collection, merged into one list
      const params = this.user ? { user: this.user } : {};
      const lists = await Promise.all(
        [].concat(this.base).map((base) =>
          this.$axios.$get(`${base}/special/${start_timestamp}/${end_timestamp}`, { params })
        )
      );

      this.cars = lists.flat();
    },
  },
  computed: {
    // the fetched cars narrowed by the report-wide service / payment filters
    filtered() {
      return (this.cars || []).filter(
        (c) =>
          (!this.service || c.service === this.service) &&
          (!this.payment || c.payment === this.payment)
      );
    },
    charts() {
      const x = [];
      const y = [];

      const s = this.start;
      const e = this.end;

      const start = new Date(s).getTime();
      const end = new Date(e).getTime();

      // timestamps
      const start_timestamp = Math.min(start, end);
      const end_timestamp = Math.max(start, end);

      // Calculate the difference in milliseconds
      const diffInMillis = end - start;

      // Convert milliseconds to days
      const oneDay = 1000 * 60 * 60 * 24;
      const diffInDays = diffInMillis / oneDay;

      let times = this.filtered.map((el) => Date.parse(el.date));

      let t = new Date(e);
      let n = t;
      let v = 0;
      let i = 0;

      do {
        v = t - i * oneDay;
        x.push(times.filter((el) => el > v && el < n).length);
        // y.push(this.$moment(v).format("dddd, Do MMMM  YYYY"));
        y.push(v);
        n = v;
        i++;
      } while (i <= diffInDays);

      return { x, y };
    },
  },
  components: { Charts },
  mounted() {
    this.getData(this.start, this.end);
  },
};
</script>

<style lang="scss" scoped>
.row {
  display: flex;
  gap: 2em;
}
</style>
