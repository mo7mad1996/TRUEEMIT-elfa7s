const mongoose = require("mongoose");

const Schema = mongoose.Schema;
const car = new Schema(
	{
		date: { type: Date, default: Date.now },
		// the exclusive user who created the car — each user only sees his own
		user: { type: mongoose.Schema.Types.ObjectId, ref: "Users", default: null, index: true },
		server_id: { type: String, default: "" },
		type: { type: String, default: "" },
		car_id: { type: String, default: "" },
		// free-text customer details typed on the form (not the deferred-payment `client` ref)
		client_name: { type: String, default: "" },
		client_phone: { type: String, default: "" },
		vin_no: { type: String, default: "" },

		engine: { type: String, default: "" },
		gear: { type: String, default: "" },
		fuel: { type: String, default: "" },

		model: { type: String, default: "" },

		service: { type: String, default: "" },
		odometer: { type: String, default: "" },
		mechanical: { type: String, default: "" },
		computer: { type: String, default: "" },
		// url of the computer scan pdf uploaded to the trueemit api
		computer_pdf: { type: String, default: "" },
		ground: { type: String, default: "" },
		body: {
			hood: { type: Number, default: 0 },
			fender_f_r: { type: Number, default: 0 },
			door_f_r: { type: Number, default: 0 },
			door_b_r: { type: Number, default: 0 },
			fender_b_r: { type: Number, default: 0 },
			fender_f_l: { type: Number, default: 0 },
			door_f_l: { type: Number, default: 0 },
			door_b_l: { type: Number, default: 0 },
			fender_b_l: { type: Number, default: 0 },
			fish_r: { type: Number, default: 0 },
			fish_l: { type: Number, default: 0 },
			stand_r: { type: Number, default: 0 },
			stand_l: { type: Number, default: 0 },
			trunk: { type: Number, default: 0 },
			// trunk_door: { type: Number, default: 0 },
			pillar_r: { type: Number, default: 0 },
			pillar_l: { type: Number, default: 0 },
			truck_door: { type: Number, default: 0 },
			bumper_f: { type: Number, default: 0 },
			bumper_b: { type: Number, default: 0 },
			roof: { type: Number, default: 0 },
			note: { type: String, default: "" },
		},
		chassis: { type: String, default: "" },
		accessories: { type: String, default: "" },
		client: { type: mongoose.Schema.Types.ObjectId, ref: "clients" },
		representative: { type: String, default: "" },
		payment: { type: String, default: "" },
		cost: { type: Number, default: 0 },
		cost_disabled: { type: Boolean, default: false },
		is_payed: { type: Boolean, default: false },
		images: [
			{
				image: { type: String, default: "" },
				description: { type: String, default: "" },
			},
		],
		car_images: [
			{
				image: { type: String, default: "" },
				description: { type: String, default: "" },
			},
		],

		videos: [
			{
				video: { type: String, default: "" },
				description: { type: String, default: "" },
			},
		],

		sections: [
			{
				title: { type: String, default: "" },
				title_en: { type: String, default: "" },
				items: [
					{
						name: { type: String, default: "" },
						name_en: { type: String, default: "" },
						image: { type: String, default: "" },
						description: { type: String, default: "" },
					},
				],
			},
		],
	},
	{ timestamps: true },
);

mongoose.model("Car-exclusive", car);
