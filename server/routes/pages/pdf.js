// One Chromium is kept running and reused: launching it for every report
// cost a few seconds on each click. If it crashes / disconnects, the next
// request launches a new one.
let browserPromise = null;

async function getBrowser() {
	if (browserPromise) {
		const browser = await browserPromise.catch(() => null);
		if (browser && browser.isConnected()) return browser;
		browserPromise = null;
	}

	const puppeteer = await import("puppeteer");
	browserPromise = puppeteer.default
		.launch({
			headless: true,
			args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
		})
		.then((browser) => {
			browser.on("disconnected", () => (browserPromise = null));
			return browser;
		});

	browserPromise.catch(() => (browserPromise = null));
	return browserPromise;
}

// the report is a static snapshot: scripts, media and prefetched chunks
// are never needed and only slow the page load down
const BLOCKED = new Set(["script", "media", "websocket", "eventsource", "manifest", "texttrack"]);

// wait for the images, but never longer than `ms` for a slow / broken one
const WAIT_IMAGES = (ms) => `
	Promise.race([
		Promise.all([...document.images].map((img) =>
			img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })
		)).then(() => document.fonts && document.fonts.ready),
		new Promise((r) => setTimeout(r, ${ms})),
	])
`;

module.exports = (router) => {
	router.post("/:id", async (req, res) => {
		const { id } = req.params;
		const { html } = req.body || {};

		if (typeof html !== "string" || !html.trim()) {
			return res.status(400).json({ error: "html is required" });
		}

		let page;
		try {
			const browser = await getBrowser();
			page = await browser.newPage();

			await page.setRequestInterception(true);
			page.on("request", (request) => {
				const type = request.resourceType();
				const url = request.url();
				if (BLOCKED.has(type) || /\/_nuxt\/.*\.js(\?|$)/.test(url)) return request.abort();
				request.continue();
			});

			// "load" instead of "networkidle0": networkidle0 waits until NOTHING
			// has touched the network for 500ms, which with many remote images
			// (and any slow request) added a lot of seconds
			await page.setContent(html, { waitUntil: "load", timeout: 30000 }).catch((e) => {
				// a slow image must not fail the whole report
				if (e.name !== "TimeoutError") throw e;
			});
			await page.evaluate(WAIT_IMAGES(10000));

			const pdf = await page.pdf({
				format: "A4",
				printBackground: true,
				margin: {
					top: "0.5in",
					bottom: "0in",
					left: ".5in",
					right: ".5in",
				},
				displayHeaderFooter: false,
				landscape: false,
				scale: 1,
			});

			res.setHeader("Content-Type", "application/pdf");
			res.setHeader("Content-Disposition", `attachment; filename="report-${id}.pdf"`);
			return res.send(Buffer.from(pdf));
		} catch (error) {
			console.error("تعذر إنشاء ملف PDF:", error);
			return res.status(500).json({ error: "تعذر إنشاء ملف PDF. راجع سجلات الخادم." });
		} finally {
			if (page) page.close().catch(() => {});
		}
	});

	return router;
};
