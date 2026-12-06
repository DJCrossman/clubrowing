import { expect, type Locator, type Page, test } from "@playwright/test";
import sharp from "sharp";
import { signInAs } from "./sign-in";

// Larger than the 800 px a kept screenshot is shrunk to. Noise keeps the stored file above 64 KB: reading one that size back
// hangs on a dummy instance unless next.config.ts keeps @vercel/blob out of the bundle.
const SCREENSHOT_PNG = sharp({
	create: {
		width: 1600,
		height: 900,
		channels: 3,
		background: { r: 24, g: 64, b: 120 },
		noise: { type: "gaussian", mean: 128, sigma: 64 },
	},
})
	.png()
	.toBuffer();

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

test(
	"admin filters activities down to 2K and 6K tests",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/activities");

		const activities = page
			.getByRole("row")
			.or(
				page
					.getByRole("listitem")
					.filter({ has: page.getByRole("heading", { level: 2 }) })
					.getByRole("listitem"),
			)
			.filter({ has: page.getByRole("link") });
		await expect(activities.first()).toBeVisible();

		await page.getByRole("button", { name: "2K", exact: true }).click();
		await expect(
			page.getByRole("button", { name: "2K", exact: true, pressed: true }),
		).toBeVisible();
		await expect(
			activities.filter({ hasNot: page.getByText(/^2,?000\s?m$/) }),
		).toHaveCount(0);
		await expect(activities.first()).toBeVisible();

		await page.getByRole("button", { name: "6K", exact: true }).click();
		await expect(
			page.getByRole("button", { name: "6K", exact: true, pressed: true }),
		).toBeVisible();
		await expect(
			activities.filter({ hasNot: page.getByText(/^6,?000\s?m$/) }),
		).toHaveCount(0);
		await expect(activities.first()).toBeVisible();
	},
);

test("a member gets no member filter, and an activity's details open from its row before the server responds", async ({
	page,
}) => {
	await signInAs(page, "member");
	await page.goto("/activities");
	await expect(
		page.getByRole("button", { name: "2K", exact: true }),
	).toBeVisible();
	await expect(page.getByRole("button", { name: "All members" })).toHaveCount(
		0,
	);

	let respond = () => {};
	const response = new Promise<void>((resolve) => {
		respond = resolve;
	});
	await page.route(/activityId=/, async (route) => {
		await response;
		await route.continue();
	});

	await page.getByRole("link", { name: /4 x 500m/ }).click();
	const details = page.getByRole("dialog");
	await expect(
		details.getByRole("heading", { name: "4 x 500m" }),
	).toBeVisible();
	expect(page.url()).not.toContain("activityId=");

	respond();
	await expect(page).toHaveURL(/activityId=/);
	await expect(
		details.getByRole("heading", { name: "4 x 500m" }),
	).toBeVisible();
	await expect(
		details.getByRole("heading", { name: "Intervals" }),
	).toBeVisible();
	await expect(
		details
			.getByRole("row")
			.filter({ has: page.getByRole("cell", { name: /^500\s?m$/ }) }),
	).toHaveCount(4);
	await expect(details.getByText("Synced from Concept2")).toBeVisible();
	await expect(
		details.getByRole("heading", { name: "Stroke data" }),
	).toBeVisible();
	await expect(
		details.getByRole("button", { name: "Pace", exact: true }),
	).toBeVisible();
	await expect(
		details.getByRole("button", { name: "Rate", exact: true }),
	).toBeVisible();
	const heartRate = details.getByRole("button", {
		name: "Heart rate",
		exact: true,
	});
	await heartRate.click();
	await expect(heartRate).toHaveAttribute("aria-pressed", "true");

	await details.getByRole("button", { name: "Close", exact: true }).click();
	await expect(details).toBeHidden();
	await expect(page).not.toHaveURL(/activityId=/);
});

test("closing the share dialog keeps the activity open on its details", async ({
	page,
}) => {
	await signInAs(page, "member");
	await page.goto("/activities");
	const row = page.getByRole("link", { name: /4 x 500m/ });
	const details = page.getByRole("dialog", { name: "4 x 500m" });
	const share = page.getByRole("dialog", { name: "Share to chat" });
	const shareButton = details.getByRole("button", { name: "Share to chat" });

	await row.click();
	await shareButton.click();
	await share.getByRole("button", { name: "Cancel", exact: true }).click();
	await expect(share).toBeHidden();
	await expect(details.getByText("Synced from Concept2")).toBeVisible();

	await shareButton.click();
	await expect(share).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(share).toBeHidden();
	await expect(details.getByText("Synced from Concept2")).toBeVisible();

	await details.getByRole("button", { name: "Close", exact: true }).click();
	await expect(details).toBeHidden();
	await row.click();
	await expect(details.getByText("Synced from Concept2")).toBeVisible();
	await expect(share).toBeHidden();
});

test(
	"editing a Concept2 result keeps it an erg activity with its numbers, and shows the workout picked for it",
	{ tag: "@desktop" },
	async ({ page }) => {
		const picked = `Synced pick ${Date.now()}`;
		const name = `Concept2 edit ${Date.now()}`;
		await signInAs(page, "admin");
		await scheduleErgSession({
			page,
			title: picked,
			startAt: new Date("2016-03-05T14:00:00.000Z"),
		});
		await signInAs(page, "member");
		await syncConcept2Result({ page, name });
		// Before the session, so the picker lists it by its date.
		await page.clock.setFixedTime(new Date("2016-03-01T00:00:00.000Z"));
		await page.goto("/activities");
		await page.getByRole("link", { name }).click();
		const details = page.getByRole("dialog", { name });
		const edit = details.getByRole("button", { name: "Edit", exact: true });
		await edit.click();

		await expect(details.getByRole("tab", { name: "ERG" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		await expect(details.getByRole("tab", { name: "Boat" })).toBeDisabled();

		const id = new URL(page.url()).searchParams.get("activityId");
		expect(
			(
				await page.request.post("/api/v1/trpc/activities.updateActivity", {
					data: {
						id,
						type: "water",
						name,
						startDate: "2026-11-07T13:00:00.000Z",
						timezone: "America/Regina",
						workoutType: "distance",
						elapsedTime: 384_000,
						distance: 2000,
						athleteId: "ath_unused",
						boatId: "boat_unused",
					},
				})
			).status(),
		).toBe(400);

		const storedActivity = async () => {
			const response = await page.request.get(
				`/api/v1/trpc/activities.getActivityById?input=${encodeURIComponent(JSON.stringify({ id }))}`,
			);
			const { name, startDate, workoutType, elapsedTime, distance, workout } = (
				await response.json()
			).result.data;
			return {
				numbers: { name, startDate, workoutType, elapsedTime, distance },
				workout: workout?.description,
			};
		};
		const before = await storedActivity();
		const save = details.getByRole("button", { name: "Save", exact: true });
		const workout = details
			.locator('[data-slot="form-item"]', {
				has: page.getByText("Workout", { exact: true }),
			})
			.getByRole("combobox");
		const option = page.getByRole("option", { name: picked });
		await workout.click();
		await option.click();
		await save.click();
		await expect(edit).toBeVisible();
		await expect(details.getByText(picked, { exact: true })).toBeVisible();
		expect(await storedActivity()).toEqual({
			numbers: before.numbers,
			workout: picked,
		});

		// Today the session is in the past, which the picker lists only as the chosen workout.
		await page.clock.setFixedTime(new Date());
		await edit.click();
		await expect(workout).toContainText(picked);
		await workout.click();
		await option.click();
		await save.click();
		await expect(edit).toBeVisible();
		await expect(details.getByText(picked, { exact: true })).toHaveCount(0);
		expect(await storedActivity()).toEqual(before);
	},
);

test(
	"day headers show the year only for activities from an earlier year",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "member");
		await page.goto("/activities");
		const dayHeaders = page
			.getByRole("listitem")
			.or(page.getByRole("cell"))
			.getByRole("heading", { level: 2 });
		await expect(dayHeaders.first()).toBeVisible();
		await expect(dayHeaders.first()).not.toHaveText(/\d{4}$/);

		await page.clock.setFixedTime(
			new Date(new Date().getFullYear() + 1, 0, 12, 9),
		);
		await page.reload();
		await expect(dayHeaders.first()).toBeVisible();
		await expect(dayHeaders.filter({ hasNotText: /\d{4}$/ })).toHaveCount(0);
	},
);

test("admin filters activities by checking off members", async ({ page }) => {
	await signInAs(page, "admin");
	await page.goto("/activities");

	const activities = page
		.getByRole("row")
		.or(
			page
				.getByRole("listitem")
				.filter({ has: page.getByRole("heading", { level: 2 }) })
				.getByRole("listitem"),
		)
		.filter({ has: page.getByRole("link") });
	await expect(activities.first()).toBeVisible();

	await page.getByRole("button", { name: "All members" }).click();
	await page.getByRole("option", { name: "Morgan Oarsby" }).click();
	await expect(
		page.getByRole("option", { name: "Morgan Oarsby" }).getByRole("checkbox"),
	).toBeChecked();
	await expect(
		page.getByRole("button", { name: "Morgan Oarsby", pressed: true }),
	).toBeVisible();
	await expect(page).toHaveURL(/athleteIds=/);
	await expect(activities.filter({ hasNotText: "Morgan Oarsby" })).toHaveCount(
		0,
	);
	await expect(activities.first()).toBeVisible();

	await page.getByRole("option", { name: "Jordan Sculler" }).click();
	await expect(
		page.getByRole("button", { name: "2 members", pressed: true }),
	).toBeVisible();
	await expect(
		activities.filter({ hasText: "Jordan Sculler" }).first(),
	).toBeVisible();

	await page.reload();
	await page.getByRole("button", { name: "2 members", pressed: true }).click();
	await page.getByRole("button", { name: "Clear", exact: true }).click();
	await expect(
		page.getByRole("button", { name: "All members", pressed: false }),
	).toBeVisible();
	await expect(page).not.toHaveURL(/athleteIds=/);
	await expect(
		activities.filter({ hasNotText: "Morgan Oarsby" }).first(),
	).toBeVisible();
});

test("logging an activity from a screenshot keeps the screenshot", async ({
	page,
}) => {
	await signInAs(page, "member");
	const name = `Kept screenshot ${test.info().project.name} ${Date.now()}`;

	const id = await logActivityFromScreenshot({
		page,
		name,
		shouldKeepScreenshot: true,
	});

	const screenshot = page
		.getByRole("dialog")
		.getByAltText("Activity screenshot", { exact: true });
	await expect(screenshot).toHaveAttribute(
		"src",
		`/api/v1/activities/${id}/screenshot`,
	);
	await expect
		.poll(() =>
			screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth),
		)
		.toBeGreaterThan(0);

	const fullscreen = page.getByAltText("ERG activity screenshot (fullscreen)", {
		exact: true,
	});
	await screenshot.click();
	await expect(fullscreen).toBeVisible();
	await page.keyboard.press("Escape");
	await expect(fullscreen).toHaveCount(0);
	await expect(
		page.getByRole("dialog").getByRole("heading", { name }),
	).toBeVisible();

	const response = await page.request.get(
		`/api/v1/activities/${id}/screenshot`,
	);
	expect(response.status()).toBe(200);
	expect(response.headers()["content-type"]).toMatch(/^image\//);
	const body = await response.body();
	expect(body.length).toBeGreaterThan(64 * 1024);
	const { width = 0, height = 0 } = await sharp(body).metadata();
	expect(Math.max(width, height)).toBeGreaterThan(0);
	expect(Math.max(width, height)).toBeLessThanOrEqual(800);
});

test("the owner adds a screenshot to an existing activity without changing it", async ({
	page,
}) => {
	await signInAs(page, "member");
	const name = `Added screenshot ${test.info().project.name} ${Date.now()}`;
	const id = await logActivityFromScreenshot({
		page,
		name,
		shouldKeepScreenshot: false,
	});

	const details = page.getByRole("dialog");
	// The first "Distance" is the tile's label; the workout type tile reads "Distance" too.
	const distanceTile = details
		.getByText("Distance", { exact: true })
		.first()
		.locator("..");
	const timeTile = details.getByText("Time", { exact: true }).locator("..");
	const distance = (await distanceTile.textContent()) ?? "";
	const time = (await timeTile.textContent()) ?? "";
	const edit = details.getByRole("button", { name: "Edit", exact: true });
	const save = details.getByRole("button", { name: "Save", exact: true });
	const addScreenshot = details.getByRole("button", {
		name: "Add screenshot",
	});
	const screenshot = details.getByAltText("Activity screenshot", {
		exact: true,
	});
	await expect(addScreenshot).toHaveCount(0);
	await expect(screenshot).toHaveCount(0);

	await edit.click();
	await pickScreenshot({ page, button: addScreenshot });
	await expect(
		details.getByText("A screenshot can't be changed once it's saved."),
	).toBeVisible();
	await details.getByRole("button", { name: "Remove Image" }).click();
	await expect(addScreenshot).toBeVisible();
	await page.reload();
	await expect(screenshot).toHaveCount(0);

	await edit.click();
	await pickScreenshot({ page, button: addScreenshot });
	await expect(
		details.getByText("A screenshot can't be changed once it's saved."),
	).toBeVisible();
	await save.click();
	await expect(save).toHaveCount(0);
	await expect(screenshot).toHaveAttribute(
		"src",
		`/api/v1/activities/${id}/screenshot`,
	);
	await expect
		.poll(() =>
			screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth),
		)
		.toBeGreaterThan(0);
	await expect(distanceTile).toHaveText(distance);
	await expect(timeTile).toHaveText(time);

	await edit.click();
	await expect(details.getByRole("tab", { name: "ERG" })).toBeVisible();
	await expect(addScreenshot).toHaveCount(0);
	await expect(details.getByText("Upload ERG Screenshot")).toHaveCount(0);
	await expect(details.locator('input[type="file"]')).toHaveCount(0);
});

test(
	"only someone who can see the activity can fetch its screenshot",
	{ tag: "@phone" },
	async ({ page }) => {
		const project = test.info().project.name;
		await signInAs(page, "admin");
		const adminActivityId = await logActivity({
			page,
			name: `Admin screenshot ${project} ${Date.now()}`,
			shouldAttachScreenshot: true,
		});

		await signInAs(page, "member");
		const memberActivityName = `Member screenshot ${project} ${Date.now()}`;
		const memberActivityId = await logActivity({
			page,
			name: memberActivityName,
			shouldAttachScreenshot: true,
		});
		const memberActivityWithoutScreenshotName = `Member no screenshot ${project} ${Date.now()}`;
		const memberActivityWithoutScreenshotId = await logActivity({
			page,
			name: memberActivityWithoutScreenshotName,
			shouldAttachScreenshot: false,
		});
		expect(
			(
				await page.request.get(
					`/api/v1/activities/${adminActivityId}/screenshot`,
				)
			).status(),
		).toBe(403);

		await page.context().clearCookies();
		expect(
			(
				await page.request.get(
					`/api/v1/activities/${adminActivityId}/screenshot`,
				)
			).status(),
		).toBe(401);

		await signInAs(page, "admin");
		expect(
			(
				await page.request.get(
					`/api/v1/activities/${memberActivityId}/screenshot`,
				)
			).status(),
		).toBe(200);
		expect(
			(
				await page.request.post(
					"/api/v1/trpc/activities.attachActivityScreenshot",
					{
						data: {
							id: memberActivityWithoutScreenshotId,
							uploadId: "upl_unused",
						},
					},
				)
			).status(),
		).toBe(403);
		const details = page.getByRole("dialog");
		await page.goto(`/activities?activityId=${memberActivityId}`);
		await expect(
			details.getByRole("heading", { name: memberActivityName }),
		).toBeVisible();
		await expect
			.poll(() =>
				details
					.getByAltText("Activity screenshot", { exact: true })
					.evaluate((image: HTMLImageElement) => image.naturalWidth),
			)
			.toBeGreaterThan(0);

		await page.goto(
			`/activities?activityId=${memberActivityWithoutScreenshotId}`,
		);
		await expect(
			details.getByRole("heading", {
				name: memberActivityWithoutScreenshotName,
			}),
		).toBeVisible();
		await expect(details.getByText("Athlete", { exact: true })).toBeVisible();
		await expect(
			details.getByRole("button", { name: "Add screenshot" }),
		).toHaveCount(0);
	},
);

test(
	"the owner hides an activity from coaches and can show it again",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "member");
		const name = `Hidden ${test.info().project.name} ${Date.now()}`;
		const id = await logActivity({ page, name, shouldAttachScreenshot: false });
		const details = page.getByRole("dialog");
		await page.goto(`/activities?activityId=${id}`);
		await expect(details.getByRole("heading", { name })).toBeVisible();
		const edit = details.getByRole("button", { name: "Edit", exact: true });
		const hide = details.getByRole("switch", { name: "Hide from others" });
		await expect(hide).toHaveCount(0);
		await edit.click();
		await expect(hide).not.toBeChecked();
		await hide.click();
		let respond = () => {};
		const response = new Promise<void>((resolve) => {
			respond = resolve;
		});
		await page.route("**/activities.updateActivity**", async (route) => {
			await response;
			await route.continue();
		});
		const hidden = page.waitForResponse((response) =>
			response.url().includes("activities.updateActivity"),
		);
		await details.getByRole("button", { name: "Save", exact: true }).click();
		await expect(
			details.getByRole("button", { name: "Saving..." }),
		).toBeDisabled();
		respond();
		expect((await hidden).ok()).toBe(true);
		await page.unroute("**/activities.updateActivity**");
		await page.reload();
		await details.getByRole("button", { name: "Edit", exact: true }).click();
		await expect(hide).toBeChecked();

		await signInAs(page, "admin");
		await page.goto(`/activities?activityId=${id}`);
		await expect(
			page.getByRole("button", { name: "2K", exact: true }),
		).toBeVisible();
		await expect(details.getByRole("heading", { name })).toHaveCount(0);
		expect(
			(
				await page.request.post("/api/v1/trpc/activities.updateActivity", {
					data: {
						id,
						type: "erg",
						name,
						startDate: "2015-06-01T13:00:00.000Z",
						timezone: "America/Regina",
						workoutType: "distance",
						elapsedTime: 301_700,
						distance: 1234,
						athleteId: "ath_unused",
						isHidden: false,
					},
				})
			).status(),
		).toBe(403);

		await signInAs(page, "member");
		await page.goto(`/activities?activityId=${id}`);
		await details.getByRole("button", { name: "Edit", exact: true }).click();
		await expect(hide).toBeChecked();
		await hide.click();
		const shown = page.waitForResponse((response) =>
			response.url().includes("activities.updateActivity"),
		);
		await details.getByRole("button", { name: "Save", exact: true }).click();
		expect((await shown).ok()).toBe(true);

		await signInAs(page, "admin");
		await page.goto(`/activities?activityId=${id}`);
		await expect(details.getByRole("heading", { name })).toBeVisible();
		await expect(edit).toHaveCount(0);
	},
);

test(
	"a new activity proposes the workout of the session it started during, and never replaces one the member picks",
	{ tag: "@phone" },
	async ({ page }) => {
		// A January morning years back, at random: the proposal takes the closest session, so runs must not share a time.
		const sessionStart = Date.UTC(
			2001 + Math.floor(Math.random() * 15),
			0,
			1 + Math.floor(Math.random() * 28),
			14,
			Math.floor(Math.random() * 60),
		);
		const proposed = `Proposed ${Date.now()}`;
		const picked = `Picked ${Date.now()}`;
		await signInAs(page, "admin");
		await Promise.all([
			scheduleErgSession({
				page,
				title: proposed,
				startAt: new Date(sessionStart),
			}),
			// Days later, so the picker lists it but nothing proposes it.
			scheduleErgSession({
				page,
				title: picked,
				startAt: new Date(sessionStart + 3 * DAY),
			}),
		]);

		await signInAs(page, "member");
		await page.clock.setFixedTime(new Date(sessionStart + 5 * MINUTE));
		await page.route("**/api/v1/activities/screenshot", async (route) => {
			const body = route.request().postDataBuffer()?.toString("latin1") ?? "";
			await route.fulfill({
				json: {
					success: true,
					data: {
						type: "erg",
						name: "Morning row",
						startDate: new Date(sessionStart + 10 * MINUTE).toISOString(),
						timezone: "America/Regina",
						workoutType: "distance",
						elapsedTime: 1_500_000,
						distance: 7500,
						athleteId: body.match(/name="athleteId"\r\n\r\n([^\r]+)/)?.[1],
					},
				},
			});
		});
		const drawer = page.getByRole("dialog", { name: "Add Activity" });
		const workout = drawer
			.locator('[data-slot="form-item"]', {
				has: page.getByText("Workout", { exact: true }),
			})
			.getByRole("combobox");
		const parsing = drawer.getByText("Parsing...");

		await page.goto("/activities");
		await page.getByRole("button", { name: "Add Activity" }).click();
		await expect(workout).toContainText(proposed);
		await drawer.locator('input[type="file"]').setInputFiles({
			name: "pm5.png",
			mimeType: "image/png",
			buffer: await SCREENSHOT_PNG,
		});
		await expect(drawer.getByText("Parsed Data")).toBeVisible();
		await expect(parsing).toHaveCount(0);
		await expect(workout).toContainText(proposed);

		await workout.click();
		await page.getByRole("option", { name: picked }).click();
		await expect(workout).toContainText(picked);
		const parsedAgain = page.waitForResponse("**/api/v1/activities/screenshot");
		await drawer.getByRole("button", { name: "Parse Again" }).click();
		await parsedAgain;
		await expect(parsing).toHaveCount(0);
		await expect(workout).toContainText(picked);
	},
);

async function logActivityFromScreenshot({
	page,
	name,
	shouldKeepScreenshot,
}: {
	page: Page;
	name: string;
	shouldKeepScreenshot: boolean;
}) {
	// A dummy instance has no vision model, so the parse answers with this result.
	await page.route("**/api/v1/activities/screenshot", async (route) => {
		const body = route.request().postDataBuffer()?.toString("latin1") ?? "";
		await route.fulfill({
			json: {
				success: true,
				data: {
					type: "erg",
					name,
					// Years back, so the rows these tests leave never reach the first page of the list.
					startDate: "2015-06-01T13:00:00.000Z",
					timezone: "America/Regina",
					workoutType: "distance",
					elapsedTime: 301_700,
					distance: 1234,
					athleteId: body.match(/name="athleteId"\r\n\r\n([^\r]+)/)?.[1],
				},
			},
		});
	});
	await page.goto("/activities");
	await page.getByRole("button", { name: "Add Activity" }).click();
	const createDrawer = page.getByRole("dialog", { name: "Add Activity" });
	await createDrawer.getByRole("tab", { name: "ERG" }).click();
	await createDrawer.locator('input[type="file"]').setInputFiles({
		name: "pm5.png",
		mimeType: "image/png",
		buffer: await SCREENSHOT_PNG,
	});
	await expect(createDrawer.getByText("Parsed Data")).toBeVisible();
	await expect(createDrawer.getByText("Parsing...")).toHaveCount(0);
	if (!shouldKeepScreenshot) {
		await createDrawer.getByRole("button", { name: "Remove Image" }).click();
		await expect(createDrawer.getByText("Parsed Data")).toHaveCount(0);
	}
	const created = page.waitForResponse((response) =>
		response.url().includes("activities.createActivity"),
	);
	const attached =
		shouldKeepScreenshot &&
		page.waitForResponse((response) =>
			response.url().includes("activities.attachActivityScreenshot"),
		);
	await createDrawer.getByRole("button", { name: "Save", exact: true }).click();
	const [{ result }] = await (await created).json();
	const id: string = result.data.id;
	await expect(createDrawer).toBeHidden();
	if (attached) {
		expect((await attached).ok()).toBe(true);
	}

	await page.goto(`/activities?activityId=${id}`);
	const details = page.getByRole("dialog");
	await expect(details.getByRole("heading", { name })).toBeVisible();
	if (shouldKeepScreenshot) {
		await expect(
			details.getByAltText("Activity screenshot", { exact: true }),
		).toBeVisible();
	}
	return id;
}

// Through the API, for tests about an activity that already exists: the Add Activity drawer has its own tests above.
async function logActivity({
	page,
	name,
	shouldAttachScreenshot,
}: {
	page: Page;
	name: string;
	shouldAttachScreenshot: boolean;
}) {
	const created = await page.request.post(
		"/api/v1/trpc/activities.createActivity",
		{
			data: {
				type: "erg",
				name,
				// Years back, like the drawer's rows, so these never reach the first page of the list either.
				startDate: "2015-06-01T13:00:00.000Z",
				timezone: "America/Regina",
				workoutType: "distance",
				elapsedTime: 301_700,
				distance: 1234,
				athleteId: "ath_unused",
			},
		},
	);
	expect(created.ok()).toBe(true);
	const id: string = (await created.json()).result.data.id;
	if (shouldAttachScreenshot) {
		const uploaded = await page.request.post("/api/v1/uploads", {
			multipart: {
				file: {
					name: "pm5.png",
					mimeType: "image/png",
					// Shrunk as the browser does before it uploads: the route refuses anything over 4 MB.
					buffer: await sharp(await SCREENSHOT_PNG)
						.resize(800)
						.toBuffer(),
				},
				kind: "screenshot",
			},
		});
		expect(uploaded.ok()).toBe(true);
		expect(
			(
				await page.request.post(
					"/api/v1/trpc/activities.attachActivityScreenshot",
					{ data: { id, uploadId: (await uploaded.json()).id } },
				)
			).ok(),
		).toBe(true);
	}
	return id;
}

async function pickScreenshot({
	page,
	button,
}: {
	page: Page;
	button: Locator;
}) {
	const fileChooser = page.waitForEvent("filechooser");
	await button.click();
	await (await fileChooser).setFiles({
		name: "pm5.png",
		mimeType: "image/png",
		buffer: await SCREENSHOT_PNG,
	});
}

// Through the API, as the admin: schedule.spec.ts covers the session form.
async function scheduleErgSession({
	page,
	title,
	startAt,
}: {
	page: Page;
	title: string;
	startAt: Date;
}): Promise<string> {
	const created = await page.request.post("/api/v1/trpc/schedule.createEvent", {
		data: {
			type: "training",
			title,
			startAt: startAt.toISOString(),
			workout: {
				description: title,
				activityType: "erg",
				workoutType: "distance",
				intensityCategory: "C3",
			},
		},
	});
	expect(created.ok()).toBe(true);
	return (await created.json()).result.data.workout.id;
}

async function syncConcept2Result({
	page,
	name,
}: {
	page: Page;
	name: string;
}): Promise<string> {
	const resultId = Date.now();
	const startDate = new Date(Date.now() - 2 * DAY);
	const sqlDate = startDate.toISOString().replace("T", " ").slice(0, 19);
	const synced = await page.request.post("/api/v1/concept2/webhook", {
		data: {
			type: "result-added",
			result: {
				id: resultId,
				// The member's Concept2 user id in scripts/lib/dummy-data.ts.
				user_id: 800_001,
				date: sqlDate,
				timezone: "America/Regina",
				date_utc: sqlDate,
				distance: 2000,
				type: "rower",
				time: 3840,
				time_formatted: "6:24.0",
				workout_type: "FixedDistanceInterval",
				source: "ErgData",
				weight_class: "H",
				verified: true,
				ranked: false,
				stroke_rate: 30,
				metadata: { data: { serial_number: "DUMMY-0002" } },
			},
		},
	});
	expect(synced.ok()).toBe(true);

	let id = "";
	await expect
		.poll(async () => {
			const response = await page.request.get(
				`/api/v1/trpc/activities.getActivities?input=${encodeURIComponent(JSON.stringify({ type: "erg", pageSize: 200 }))}`,
			);
			const activities: {
				id: string;
				conceptTwoData: { id: number } | null;
			}[] = (await response.json()).result.data.data;
			id =
				activities.find((activity) => activity.conceptTwoData?.id === resultId)
					?.id ?? "";
			return id;
		})
		.not.toBe("");

	const renamed = await page.request.post(
		"/api/v1/trpc/activities.updateActivity",
		{
			data: {
				id,
				type: "erg",
				name,
				startDate: startDate.toISOString(),
				timezone: "America/Regina",
				workoutType: "distance",
				elapsedTime: 384_000,
				distance: 2000,
				athleteId: "ath_unused",
			},
		},
	);
	expect(renamed.ok()).toBe(true);
	return id;
}
