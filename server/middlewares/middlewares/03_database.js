const mongoose = require("mongoose");

// one-time data fixes, run after every successful connect. each one must be
// idempotent: once the data is fixed it matches nothing and does nothing.
async function migrate() {
  // payment method "شبكة" was renamed to "تحويل"
  for (const name of ["Car", "Car-exclusive"]) {
    if (!mongoose.modelNames().includes(name)) continue;
    const { modifiedCount } = await mongoose
      .model(name)
      .updateMany({ payment: "شبكة" }, { $set: { payment: "تحويل" } });
    if (modifiedCount) console.log(`${name}: ${modifiedCount} cars "شبكة" -> "تحويل"`);
  }
}

// ..:: connect to database ::..
module.exports = async function connectWithRetry() {
  mongoose.set("strictQuery", true);

  try {
    const connection = await mongoose.connect(process.env.DB_URI);
    migrate().catch((err) => console.error("migration failed:", err));
    return connection;
  } catch (err) {
    console.error("Connection failed. Retrying in 2 seconds...", err);
    setTimeout(connectWithRetry, 2000);
  }
};
