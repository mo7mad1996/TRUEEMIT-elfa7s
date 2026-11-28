<template>
	<div class="page" :class="!(car.service == 'محركات' || car.service == 'صيانة') && 'break'">
		<PrintHeader :car="car" :lang="lang" />

		<div class="page2">
			<ul v-if="car.service == 'صيانة'">
				<template v-if="['exclusive'].includes(viewJob)">
					<li>
						- الفحص عباره عن فحص القطع الاستهلاكيه التي بحاجة غيار + تهريبات الزيوت .
						<br />
						- Inspection covers consumable parts that need replacement + oil leaks.
					</li>

					<li>
						- لم يتم فحص الاجزاء المفكوكه للمكينه + القير - لم يتم فحص الشواصي .
						<br />
						- Engine and transmission disassembled parts were not inspected + chassis not inspected.
					</li>

					<li>
						- لم يتم فحص البدي - لم يتم فحص الكمبيوتر + الارباقات .
						<br />

						- Body not inspected + computer and airbags not inspected.
					</li>
				</template>
				<template v-else>
					<li v-if="lang === 'ar'">
						- الفحص عباره عن فحص القطع الاستهلاكيه التي بحاجة غيار + تهريبات الزيوت .
					</li>
					<li v-else>- Inspection covers consumable parts that need replacement + oil leaks.</li>

					<li v-if="lang === 'ar'">
						- لم يتم فحص الاجزاء المفكوكه للمكينه + القير - لم يتم فحص الشواصي .
					</li>
					<li v-else>
						- Engine and transmission disassembled parts were not inspected + chassis not inspected.
					</li>

					<li v-if="lang === 'ar'">- لم يتم فحص البدي - لم يتم فحص الكمبيوتر + الارباقات .</li>
					<li v-else>- Body not inspected + computer and airbags not inspected.</li>
				</template>
			</ul>

			<!-- الكمبيوتر -->
			<div
				class="section"
				v-if="!['فحص أساسي', 'صيانة'].includes(car.service)"
				:class="{
					one: viewJob != 'exclusive',
				}"
			>
				<h4 v-if="['exclusive'].includes(viewJob)">
					<font-awesome-icon :icon="['fas', 'computer']" />
					<span> فحص الكمبيوتر </span>
					<span>(Computer scan)</span>
				</h4>
				<h4 v-else>
					<span v-if="lang == 'ar'"> فحص الكمبيوتر </span>
					<span v-else> Computer scan </span>
					<font-awesome-icon :icon="['fas', 'computer']" />
					<span class="squire"></span>
				</h4>
				<div class="lines" v-html="$nltobr(car.computer)" v-if="car.computer"></div>

				<!-- زر يفتح ملف فحص الكمبيوتر (يعمل كرابط داخل الـ PDF) -->
				<a
					v-if="car.computer_pdf"
					:href="car.computer_pdf"
					:download="computerPdfName"
					target="_blank"
					rel="noopener"
					class="pdf-btn"
					@click.prevent="$downloadUrl(car.computer_pdf, computerPdfName)"
				>
					<font-awesome-icon :icon="['fas', 'file-pdf']" />
					<span v-if="['exclusive'].includes(viewJob) || lang == 'ar'">عرض فحص الكمبيوتر</span>
					<span v-else>View computer scan</span>
				</a>
			</div>

			<!-- الاكسسورات -->
			<div
				class="section"
				:class="{
					five: viewJob != 'exclusive',
				}"
				v-if="
					car.service == 'VIP' || car.service == 'محركات'
					// || car.service == 'شامل'
				"
			>
				<h4 v-if="['exclusive'].includes(viewJob)">
					<font-awesome-icon :icon="['fas', 'gears']" />

					<span> فحص الاكسسورات </span>
					<span>(Check accessories)</span>
				</h4>
				<h4 v-else>
					<span v-if="lang == 'ar'"> فحص الاكسسورات </span>
					<span v-else> Check accessories</span>
					<font-awesome-icon :icon="['fas', 'gears']" />
					<span class="squire"></span>
				</h4>
				<div class="lines" v-if="car.accessories" v-html="$nltobr(car.accessories)"></div>
			</div>

			<!-- الميداني -->
			<div class="section three" v-if="viewJob != 'exclusive'">
				<h4 v-if="['exclusive'].includes(viewJob)">
					<font-awesome-icon :icon="['fas', 'car']" />

					<span>الفحص الميداني</span>
					<span>(Field examination)</span>
				</h4>
				<h4 v-else>
					<span v-if="lang == 'ar'"> الفحص الميداني </span>
					<span v-else> Field examination</span>
					<font-awesome-icon :icon="['fas', 'car']" />
					<span class="squire"></span>
				</h4>
				<div class="lines" v-if="car.ground" v-html="$nltobr(car.ground)"></div>
			</div>

			<!-- الميكانيكا -->
			<section class="section two" v-if="viewJob != 'exclusive'">
				<div class="service">
					<h4 v-if="['exclusive'].includes(viewJob)">
						<font-awesome-icon :icon="['fas', 'wrench']" />

						<span>فحص ميكانيكا</span>
						<span>(Mechanical inspection)</span>
					</h4>
					<template v-else>
						<h4>
							<span v-if="lang == 'ar'">
								{{ car.service == "صيانة" ? "فحص القطع الاستهلاكيه والتهريبات" : "فحص ميكانيكا" }}
							</span>
							<span v-else>
								{{
									car.service === "صيانة"
										? "Consumables and leak inspection"
										: "Mechanical inspection"
								}}
							</span>
							<font-awesome-icon :icon="['fas', 'wrench']" />
							<span class="squire"></span>
						</h4>
					</template>

					<div class="lines" v-html="$nltobr(car.mechanical)" v-if="car.mechanical"></div>
				</div>
			</section>
		</div>

		<!-- <div
			class="text-[7px] leading-3 text-red-500 mt-2 flex justify-between p-2"
			v-if="['exclusive'].includes(viewJob)"
		>
			<span class="text-right">
				ضمان على الفحص شهر أو 1000 كيلو<br />
				البدي 3 أيام<br />
				حسب الشروط
			</span>
			<span class="text-left">
				Inspection warranty: 1 month or 1000 km<br />
				Body warranty: 3 days<br />
				According to terms and conditions
			</span>
		</div> -->
		<PrintFooter />
	</div>
</template>

<script>
import PrintHeader from "@/components/print/header";
import PrintFooter from "@/components/print/footer";

export default {
	name: "Page2",
	props: ["car", "lang"],
	components: { PrintHeader, PrintFooter },
	computed: {
		computerPdfName() {
			return `computer-scan-${this.car.car_id || this.car._id || "report"}.pdf`;
		},
	},
};
</script>

<style lang="scss" scoped>
.page {
	display: flex;
	flex-direction: column;
	overflow: hidden;

	&.break {
		page-break-before: always;
	}
}

.page2 {
	display: grid;
	grid-template-rows: 1fr 1fr 1fr;
	grid-template-columns: repeat(2, 1fr);
	flex: 1;
	overflow: hidden;
	gap: 10px;

	// صيانه
	ul {
		padding: 0;

		li {
			border-right: 7px solid #2c2c2c;
			background: #ddd;
			padding: 0.5em;
			font-size: 0.8em;
			margin-top: 10px;
			list-style: none;
		}
	}

	.pdf-btn {
		margin: 5px 0 0;
		padding: 5px 10px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5em;
		border-radius: 5px;
		border: 1px solid #1e3a5f;
		background: #e8eef5;
		color: #1e3a5f;
		font-size: 0.8em;
		font-weight: 600;
		text-decoration: none;

		// keep the button colors in the PDF (printBackground:false)
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;

		svg {
			display: block;
			width: 1em;
		}
	}

	h4 {
		color: rgb(0, 0, 0);
		gap: 0.4em;
		display: flex;
		align-items: center;
		margin: 0.3em 0 0;

		.squire {
			border: 2px solid rgb(0, 0, 0);
			display: inline-block;
			height: 1.5em;
			aspect-ratio: 1 / 1;
			margin-right: auto;
			border-radius: 4px;
		}
	}
	.one {
		grid-column-start: 1;
		grid-column-end: 2;
		grid-row-start: 1;
		grid-row-end: 2;
	}
	.two {
		grid-column-start: 2;
		grid-column-end: 3;
		grid-row-start: 1;
		grid-row-end: 4;
		position: relative;
		&::after {
			transform: translateY(-50%);
		}
	}
	.three {
		grid-column-start: 1;
		grid-column-end: 2;
		grid-row-start: 3;
		grid-row-end: 4;
		position: relative;
		&::after {
			// content: "";
			border-top: 1px solid #000;
			position: absolute;
			width: 100%;
			top: -5px;
			left: 0;
		}
	}
	.five {
		grid-column-start: 1;
		grid-column-end: 2;
		grid-row-start: 2;
		grid-row-end: 3;
	}
}
</style>
