// not a nuxt plugin — a helper imported by the car form pages
// (pages/engineer/_id.vue, pages/exclusive/_id.vue).
//
// a car's content as a string, without the page's own state flags, so two
// snapshots are equal exactly when the car data is the same. used to tell
// "has unsaved changes" from "something was re-assigned with the same value".
const STATE_KEYS = ["saved", "updated"];

export function carSnapshot(car) {
	return JSON.stringify(car, (key, value) => (STATE_KEYS.includes(key) ? undefined : value));
}
