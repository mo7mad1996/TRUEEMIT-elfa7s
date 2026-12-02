const mongoose = require("mongoose");
const Car = mongoose.model("Car");
const Clients = mongoose.model("clients");

const { buildCarFilter, parsePaging } = require("../../utils/carQuery");

module.exports = (router) => {
	router.get("/add_new_one", (req, res) => {
		const car = new Car(),
			newcar = new Object({ ...car._doc, saved: false, updated: false });

		res.json(newcar);
	});

	router.post("/save", async (req, res) => {
		// a new car report must have at least one video
		const { videos } = req.body || {};
		if (
			!Array.isArray(videos) ||
			!videos.some((item) => item && typeof item.video === "string" && item.video.trim())
		) {
			return res.status(400).json({ error: "يجب رفع فيديو للسيارة قبل الحفظ" });
		}

		try {
			await new Car(req.body).save();
			return res.json(true);
		} catch (error) {
			console.error("تعذر حفظ السيارة:", error);
			return res.status(500).json({ error: "تعذر حفظ السيارة" });
		}
	});
	router.post("/update", (req, res) => {
		const client = req.body.client || null;
		Car.findByIdAndUpdate(req.body._id, { ...req.body, client }).then(res.json("Done"));
	});

	router.delete("/delete", async (req, res) => {
		const { date } = req.query;
		const parsedDate = new Date(date);

		if (isNaN(parsedDate)) {
			return res.status(400).json({ error: "Invalid date format" });
		}

		const result = await Car.deleteMany({ date: { $lt: parsedDate } });

		return res.json(result);
	});

	router.get("/:id", async (req, res) => {
		const car = await Car.findById(req.params.id);
		res.json(car);
	});
	router.delete("/:id", async (req, res) => {
		const car = await Car.findByIdAndDelete(req.params.id);
		res.json(car);
	});

	// paginated + filterable list. Returns { data, total, page, pages, limit }.
	router.get("/", async (req, res) => {
		const filter = buildCarFilter(req.query);
		const { page, limit, skip, all } = parsePaging(req.query);

		const list = Car.find(filter).sort({ _id: -1 });
		if (!all) list.skip(skip).limit(limit);

		const [total, data] = await Promise.all([Car.countDocuments(filter), list]);

		res.json({
			data,
			total,
			page,
			pages: all ? 1 : Math.max(1, Math.ceil(total / limit)),
			limit: all ? total : limit,
		});
	});

	router.get("/last/:days", async (req, res) => {
		var d = new Date();
		d.setDate(d.getDate() - +req.params.days);

		if (+req.params.days == 1) d = d.setHours(24, 0, 0, 0);

		const cars = await Car.find({ date: { $gt: d } }).select([
			"cost",
			"payment",
			"service",
			"date",
			"createdAt",
		]);

		res.json(cars);
	});

	router.get("/special/:start/:end", async (req, res) => {
		const { start, end } = req.params;

		// Validate the timestamps
		const startTimestamp = Number(start);
		const endTimestamp = Number(end);

		if (isNaN(startTimestamp) || isNaN(endTimestamp)) {
			return res.status(400).json({
				error: "Invalid date format. Please provide valid timestamps.",
			});
		}

		try {
			// Find cars within the date range
			const cars = await Car.find({
				date: { $gte: startTimestamp, $lte: endTimestamp },
			}).select(["cost", "payment", "service", "date", "createdAt"]);

			// Send the result as JSON
			res.json(cars);
		} catch (error) {
			// Handle errors
			console.error("Error fetching cars:", error);
			res.status(500).json({ error: "Internal server error" });
		}
	});

	return router;
};
