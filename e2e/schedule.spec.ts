import { expect, test } from "@playwright/test";
import { DateTime } from "luxon";
import { signInAs } from "./sign-in";

test("a week lists all seven days and their events, and a training event's details list its workout's intervals in order", async ({
	page,
}) => {
	await signInAs(page, "member");
	// The seed dates the event six days out: next week, unless it ran on a Sunday.
	await page.goto(
		`/schedule?week=${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina" }).format(Date.now() + 7 * 24 * 60 * 60 * 1000)}`,
	);
	const event = page.getByRole("link", {
		name: "Rate ladder",
		exact: true,
		includeHidden: true,
	});
	await expect(page.getByRole("button", { name: "Next week" })).toBeVisible();
	await expect(page.getByRole("region", { name: /day, / })).toHaveCount(7);
	if ((await event.count()) === 0) {
		await page.goto("/schedule");
	}
	await expect(
		page.getByRole("link", { name: "Rate ladder", exact: true }),
	).toBeVisible();
	await expect(page.getByRole("region", { name: /day, / })).toHaveCount(7);
	await page.goto((await event.getAttribute("href")) ?? "");

	const details = page.getByRole("dialog");
	await expect(
		details.getByRole("heading", { name: "Rate ladder" }),
	).toBeVisible();
	await expect(details.getByText(/^6K[+−]\d+"$/)).toHaveText([
		'6K+6"',
		'6K+3"',
		'6K−2"',
	]);
	await expect(details.getByText(/^Open • /)).toBeVisible();
	await expect(details.getByText("Your split /500m")).toBeVisible();
	await expect(
		details.getByRole("list", { name: "Intervals" }).getByText(/^\d+:\d\d/),
	).toHaveCount(3);
	await expect(details.getByText(/^From your 6K test/)).toBeVisible();
});

test(
	"a coach sets an interval's goal by hand and it survives a later change to the description",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/schedule?action=create");
		const drawer = page.getByRole("dialog");
		const title = `Pyramid ${Date.now()}`;
		await drawer.getByRole("button", { name: "Training" }).click();
		await drawer.getByRole("textbox", { name: "Title" }).fill(title);
		await drawer.getByRole("button", { name: "Next" }).click();

		const workout = drawer.getByRole("textbox", { name: "Workout" });
		await workout.fill("5000m\n1000m @ R20, 2000m @ R22, 2000m @ R24");
		await workout.blur();
		await expect(drawer.getByText("Read from the description")).toBeVisible();
		const intervals = drawer.getByRole("list", { name: "Intervals" });
		await expect(intervals.getByRole("listitem")).toHaveCount(3);

		await intervals
			.getByRole("listitem")
			.nth(1)
			.getByRole("button")
			.first()
			.click();
		await drawer
			.getByRole("group", { name: "Split against" })
			.getByRole("button", { name: "6K" })
			.click();
		for (let press = 0; press < 3; press++) {
			await drawer.getByRole("button", { name: "One second slower" }).click();
		}
		await expect(drawer.getByText('3" slower than 6K pace')).toBeVisible();
		await drawer.getByRole("button", { name: "Done" }).click();
		await expect(drawer.getByText("Edited by hand")).toBeVisible();

		await workout.fill("5000m\n1000m @ R20, 2000m @ R22, 2000m @ R26");
		await workout.blur();
		await expect(drawer.getByText("Edited by hand")).toBeVisible();
		await expect(intervals.getByRole("listitem")).toHaveCount(3);
		await expect(intervals.getByText(/^[26]K[+−]\d+"$|^No split$/)).toHaveText([
			"No split",
			'6K+3"',
			"No split",
		]);
		await expect(intervals.getByText(/^R24 • /)).toBeVisible();

		await drawer.getByRole("button", { name: "Intensity C3" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(drawer).toBeHidden();
		await page.goto(
			(await page
				.getByRole("link", { name: title, exact: true, includeHidden: true })
				.getAttribute("href")) ?? "",
		);
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(
			details.getByText(/^[26]K[+−]\d+"$|^No split set$/),
		).toHaveText(['6K−5"', "No split set", '6K+3"', '6K−5"', "No split set"]);
		await expect(details.getByText(/^R20 • /)).toBeVisible();
		await expect(details.getByText(/^R24 • /)).toBeVisible();
	},
);

test(
	"a coach clears one interval's rate and opens another's",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/schedule?action=create");
		const drawer = page.getByRole("dialog");
		const title = `Open rate ${Date.now()}`;
		await drawer.getByRole("button", { name: "Training" }).click();
		await drawer.getByRole("textbox", { name: "Title" }).fill(title);
		await drawer.getByRole("button", { name: "Next" }).click();

		const workout = drawer.getByRole("textbox", { name: "Workout" });
		await workout.fill(
			"90', 4x8' w/5' active recovery, 4'@R24, 3'@R28, 1' open (R24@2k+10, R28@2k+8, open@2k+6)",
		);
		await workout.blur();
		await expect(drawer.getByText("Read from the description")).toBeVisible();
		const intervals = drawer.getByRole("list", { name: "Intervals" });
		await expect(intervals.getByRole("listitem")).toHaveCount(3);

		await intervals
			.getByRole("listitem")
			.nth(1)
			.getByRole("button")
			.first()
			.click();
		await drawer
			.getByRole("spinbutton", { name: "Rate (spm)", exact: true })
			.fill("");
		await drawer.getByRole("button", { name: "Done" }).click();
		await expect(intervals.getByText(/^03:00/)).toBeVisible();

		await intervals
			.getByRole("listitem")
			.nth(0)
			.getByRole("button")
			.first()
			.click();
		await drawer.getByRole("switch", { name: "Open rate" }).click();
		await expect(
			drawer.getByRole("spinbutton", { name: "Rate (spm)", exact: true }),
		).toBeDisabled();
		await expect(
			drawer.getByRole("spinbutton", { name: "Rate (spm)", exact: true }),
		).toHaveValue("");
		await drawer.getByRole("button", { name: "Done" }).click();
		await expect(intervals.getByText(/^Open • /)).toHaveCount(2);
		await expect(intervals.getByText(/^R24 • /)).toBeHidden();

		await drawer.getByRole("button", { name: "Intensity C3" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(drawer).toBeHidden();
		await page.goto(
			(await page
				.getByRole("link", { name: title, exact: true, includeHidden: true })
				.getAttribute("href")) ?? "",
		);
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		const detailIntervals = details.getByRole("list", { name: "Intervals" });
		await expect(detailIntervals.getByText(/^Open • /)).toHaveCount(2);
		await expect(detailIntervals.getByText(/^03:00/)).toBeVisible();
	},
);

test(
	"a member sees that a C6 session's intervals have no split, with a recommended split from their 2K test",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const title = `Steady C6 ${Date.now()}`;
		const created = await page.request.post(
			"/api/v1/trpc/schedule.createEvent",
			{
				data: {
					type: "training",
					title,
					// Weeks out, so it gets none of today's logged activities and stays out of this week's bulk-edit grid.
					startAt: DateTime.now()
						.setZone("America/Regina")
						.plus({ weeks: 3 })
						.startOf("day")
						.plus({ hours: 6 })
						.toISO(),
					workout: {
						description: "5000m; 1000m @ R20, 2000m @ R22, 2000m @ R24",
						activityType: "erg",
						workoutType: "distance",
						distance: 5000,
						intensityCategory: "C6",
						fragments: [
							{
								distance: 1000,
								rate: 20,
								relativeTo: null,
								relativeSplitMs: null,
							},
							{
								distance: 2000,
								rate: 22,
								relativeTo: null,
								relativeSplitMs: null,
							},
							{
								distance: 2000,
								rate: 24,
								relativeTo: null,
								relativeSplitMs: null,
							},
						],
					},
				},
			},
		);
		expect(created.ok()).toBe(true);

		await signInAs(page, "member");
		await page.goto(
			`/schedule?eventId=${(await created.json()).result.data.id}`,
		);
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		const intervals = details.getByRole("list", { name: "Intervals" });
		await expect(intervals.getByText('2K+25"', { exact: true })).toHaveCount(3);
		await expect(
			intervals.getByText("No split set", { exact: true }),
		).toHaveCount(3);
		await expect(intervals.getByText(/^\d:\d\d\.\d$/)).toHaveCount(3);
		await expect(
			details.getByText(/^From your 2K test .*Recommended for C6/),
		).toBeVisible();
		await intervals.getByText("No split set", { exact: true }).first().hover();
		await expect(page.getByText("No split set by the coach")).toContainText(
			'Recommended for C6: 25" slower than your 2K split',
		);
	},
);

test(
	"a member sees that a C3 session's intervals have no split, with a recommended split from their 6K test",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const title = `Steady C3 ${Date.now()}`;
		const created = await page.request.post(
			"/api/v1/trpc/schedule.createEvent",
			{
				data: {
					type: "training",
					title,
					// Weeks out, so it gets none of today's logged activities and stays out of this week's bulk-edit grid.
					startAt: DateTime.now()
						.setZone("America/Regina")
						.plus({ weeks: 3 })
						.startOf("day")
						.plus({ hours: 6 })
						.toISO(),
					workout: {
						description: "5000m; 1000m @ R20, 2000m @ R22, 2000m @ R24",
						activityType: "erg",
						workoutType: "distance",
						distance: 5000,
						intensityCategory: "C3",
						fragments: [
							{
								distance: 1000,
								rate: 20,
								relativeTo: null,
								relativeSplitMs: null,
							},
							{
								distance: 2000,
								rate: 22,
								relativeTo: null,
								relativeSplitMs: null,
							},
							{
								distance: 2000,
								rate: 24,
								relativeTo: null,
								relativeSplitMs: null,
							},
						],
					},
				},
			},
		);
		expect(created.ok()).toBe(true);

		await signInAs(page, "member");
		await page.goto(
			`/schedule?eventId=${(await created.json()).result.data.id}`,
		);
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		const intervals = details.getByRole("list", { name: "Intervals" });
		await expect(intervals.getByText('6K−5"', { exact: true })).toHaveCount(3);
		await expect(
			intervals.getByText("No split set", { exact: true }),
		).toHaveCount(3);
		await expect(intervals.getByText(/^\d:\d\d\.\d$/)).toHaveCount(3);
		await expect(
			details.getByText(
				/^From your 6K test .*Recommended for C3: 5" faster than your 6K split/,
			),
		).toBeVisible();
	},
);

test(
	"a coach takes the split off an interval, and the saved session shows it has none",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const title = `Split cleared ${Date.now()}`;
		const created = await page.request.post(
			"/api/v1/trpc/schedule.createEvent",
			{
				data: {
					type: "training",
					title,
					// Weeks out, so it gets none of today's logged activities and stays out of this week's bulk-edit grid.
					startAt: DateTime.now()
						.setZone("America/Regina")
						.plus({ weeks: 3 })
						.startOf("day")
						.plus({ hours: 6 })
						.toISO(),
					workout: {
						description: "2000m; 1000m @ R20, 1000m @ R22",
						activityType: "erg",
						workoutType: "distance",
						distance: 2000,
						intensityCategory: "C3",
						fragments: [
							{
								distance: 1000,
								rate: 20,
								relativeTo: "2K",
								relativeSplitMs: 5000,
							},
							{
								distance: 1000,
								rate: 22,
								relativeTo: "2K",
								relativeSplitMs: 3000,
							},
						],
					},
				},
			},
		);
		expect(created.ok()).toBe(true);

		await page.goto(
			`/schedule?eventId=${(await created.json()).result.data.id}`,
		);
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await details
			.locator("section")
			.filter({ has: page.getByRole("heading", { name: "Workout" }) })
			.getByRole("button", { name: "Edit" })
			.click();
		const intervals = details.getByRole("list", { name: "Intervals" });
		await intervals
			.getByRole("listitem")
			.first()
			.getByRole("button")
			.first()
			.click();
		await details
			.getByRole("group", { name: "Split against" })
			.getByRole("button", { name: "No split" })
			.click();
		await expect(details.getByText("Split per 500 m")).toBeHidden();
		await details.getByRole("button", { name: "Done" }).click();
		await expect(intervals.getByText(/^2K[+−]\d+"$|^No split$/)).toHaveText([
			"No split",
			'2K+3"',
		]);
		await details.getByRole("button", { name: "Save" }).click();
		await expect(details.getByRole("button", { name: "Save" })).toHaveCount(0);

		await page.reload();
		await expect(intervals.getByText(/^2K[+−]\d+"$|^No split set$/)).toHaveText(
			["No split set", '2K+3"'],
		);
	},
);

test(
	"a coach creates a social with no workout, and a member finds it under Socials and replies",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/schedule?action=create");
		const drawer = page.getByRole("dialog");
		const title = `Boathouse barbecue ${Date.now()}`;
		await drawer.getByRole("button", { name: "Social" }).click();
		await drawer.getByRole("textbox", { name: "Title" }).fill(title);
		await expect(drawer.getByRole("button", { name: "Next" })).toHaveCount(0);
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(drawer).toBeHidden();

		const event = page.getByRole("link", { name: title, exact: true });
		await expect(event).toBeVisible();
		await page.getByRole("button", { name: "Socials" }).click();
		await expect(page).toHaveURL(/type=social/);
		await expect(event).toBeVisible();
		await page.getByRole("button", { name: "Training", exact: true }).click();
		await expect(page).toHaveURL(/type=training/);
		await expect(event).toBeHidden();

		await signInAs(page, "member");
		await page.goto("/schedule?type=social");
		const card = page
			.locator("div")
			.filter({ has: event })
			.filter({ has: page.getByRole("group", { name: "RSVP" }) })
			.last();
		await expect(card.getByRole("button", { name: "Maybe" })).toBeVisible();
		await expect(card.getByRole("button", { name: "Can't go" })).toBeVisible();
		const replied = page.waitForResponse((response) =>
			response.url().includes("schedule.rsvp"),
		);
		await card.getByRole("button", { name: "Going" }).click();
		await expect(card.getByRole("button", { name: "Going" })).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		await replied;

		await page.goto((await event.getAttribute("href")) ?? "");
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(details.getByText("Social", { exact: true })).toBeVisible();
		await expect(details.getByRole("heading", { name: "Workout" })).toHaveCount(
			0,
		);
		await expect(
			details.getByRole("heading", { name: /^Going 1$/ }),
		).toBeVisible();
		await expect(details.getByText("Morgan Oarsby")).toBeVisible();
	},
);

test(
	"a coach adds an interval, removes one, and re-reads the description to start over",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/schedule?action=create");
		const drawer = page.getByRole("dialog");
		await drawer.getByRole("button", { name: "Training" }).click();
		await drawer
			.getByRole("textbox", { name: "Title" })
			.fill(`Ladder ${Date.now()}`);
		await drawer.getByRole("button", { name: "Next" }).click();

		await expect(
			drawer.getByText(
				"No intervals yet. Add them if this session has set intervals.",
			),
		).toBeVisible();
		const workout = drawer.getByRole("textbox", { name: "Workout" });
		await workout.fill("5000m\n1000m @ R20, 2000m @ R22, 2000m @ R24");
		await workout.blur();
		await expect(drawer.getByText("Read from the description")).toBeVisible();
		const intervals = drawer.getByRole("list", { name: "Intervals" });
		await expect(intervals.getByRole("listitem")).toHaveCount(3);

		await drawer.getByRole("button", { name: "Add interval" }).click();
		await expect(intervals.getByRole("listitem")).toHaveCount(4);
		await expect(drawer.getByText("Edited by hand")).toBeVisible();
		await drawer
			.getByRole("group", { name: "Measured by" })
			.getByRole("button", { name: "Time" })
			.click();
		await drawer.getByRole("spinbutton", { name: "Minutes" }).fill("1");
		await drawer.getByRole("spinbutton", { name: "Seconds" }).fill("30");
		await drawer.getByRole("spinbutton", { name: "Rate (spm)" }).fill("30");
		await drawer.getByRole("button", { name: "Done" }).click();
		await expect(intervals.getByText(/^R30 • 0?1:30/)).toBeVisible();

		await intervals
			.getByRole("listitem")
			.first()
			.getByRole("button")
			.first()
			.click();
		await drawer.getByRole("button", { name: "Remove" }).click();
		await expect(intervals.getByRole("listitem")).toHaveCount(3);
		await expect(intervals.getByText(/^R20 • /)).toHaveCount(0);

		await intervals
			.getByRole("listitem")
			.first()
			.getByRole("button")
			.first()
			.click();
		await drawer.getByRole("button", { name: "Duplicate" }).click();
		await expect(intervals.getByRole("listitem")).toHaveCount(4);
		await expect(intervals.getByText(/^R22 • /)).toHaveCount(2);

		await drawer.getByRole("button", { name: "Re-read" }).click();
		await expect(drawer.getByText("Read from the description")).toBeVisible();
		await expect(intervals.getByRole("listitem")).toHaveCount(3);
		await expect(intervals.getByText(/^R20 • /)).toBeVisible();
		await expect(intervals.getByText(/^R30 • /)).toHaveCount(0);
	},
);

test(
	"an event with more than five intervals lists the first four until asked for the rest",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/schedule?action=create");
		const drawer = page.getByRole("dialog");
		const title = `Six by one ${Date.now()}`;
		await drawer.getByRole("button", { name: "Training" }).click();
		await drawer.getByRole("textbox", { name: "Title" }).fill(title);
		await drawer.getByRole("button", { name: "Next" }).click();

		const workout = drawer.getByRole("textbox", { name: "Workout" });
		await workout.fill(
			"6000m\n1000m @ R18, 1000m @ R20, 1000m @ R22, 1000m @ R24, 1000m @ R26, 1000m @ R28",
		);
		await workout.blur();
		await expect(
			drawer.getByRole("list", { name: "Intervals" }).getByRole("listitem"),
		).toHaveCount(6);
		await drawer.getByRole("button", { name: "Intensity C3" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(drawer).toBeHidden();

		await page.goto(
			(await page
				.getByRole("link", { name: title, exact: true, includeHidden: true })
				.getAttribute("href")) ?? "",
		);
		const details = page.getByRole("dialog");
		const intervals = details.getByRole("list", { name: "Intervals" });
		await expect(intervals.getByRole("listitem")).toHaveCount(4);
		await details.getByRole("button", { name: "Show all 6 intervals" }).click();
		await expect(intervals.getByRole("listitem")).toHaveCount(6);
		await expect(intervals.getByText(/^R28 • /)).toBeVisible();
	},
);

test(
	"a coach edits a session's intervals from bulk edit",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/schedule?action=create");
		const drawer = page.getByRole("dialog");
		const title = `Three by one ${Date.now()}`;
		await drawer.getByRole("button", { name: "Training" }).click();
		await drawer.getByRole("textbox", { name: "Title" }).fill(title);
		await drawer.getByRole("button", { name: "Next" }).click();

		const workout = drawer.getByRole("textbox", { name: "Workout" });
		await workout.fill("3000m\n1000m @ R20, 1000m @ R22, 1000m @ R24");
		await workout.blur();
		await expect(
			drawer.getByRole("list", { name: "Intervals" }).getByRole("listitem"),
		).toHaveCount(3);
		await drawer.getByRole("button", { name: "Intensity C3" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(drawer).toBeHidden();

		// The grid only renders the columns in view, so give it room for all of them.
		await page.setViewportSize({ width: 2800, height: 900 });
		await page.goto("/schedule/bulk-edit-training");
		const row = page.getByRole("row").filter({ hasText: title });
		await row.getByRole("button", { name: "3 intervals" }).click();
		const editor = page.getByRole("dialog");
		await expect(
			editor.getByRole("heading", { name: "Edit intervals" }),
		).toBeVisible();
		const intervals = editor.getByRole("list", { name: "Intervals" });
		await intervals
			.getByRole("listitem")
			.first()
			.getByRole("button")
			.first()
			.click();
		await editor.getByRole("button", { name: "Remove" }).click();
		await expect(intervals.getByRole("listitem")).toHaveCount(2);
		await editor.getByRole("button", { name: "Save" }).click();
		await expect(editor).toBeHidden();

		await row.getByRole("button", { name: "2 intervals" }).click();
		await editor
			.getByRole("button", { name: "Read intervals from the description" })
			.click();
		await expect(intervals.getByRole("listitem")).toHaveCount(3);
		await editor.getByRole("button", { name: "Save" }).click();
		await expect(
			row.getByRole("button", { name: "3 intervals" }),
		).toBeVisible();
	},
);

test(
	"a training event saved without a workout opens for a member, and shows the workout a coach adds later",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const title = `Placeholder ${Date.now()}`;
		const created = await page.request.post(
			"/api/v1/trpc/schedule.createEvent",
			{
				data: {
					type: "training",
					title,
					startAt: DateTime.now()
						.setZone("America/Regina")
						.startOf("day")
						.plus({ hours: 6 })
						.toISO(),
				},
			},
		);
		expect(created.ok()).toBe(true);
		const event = page.getByRole("link", {
			name: title,
			exact: true,
			includeHidden: true,
		});

		await signInAs(page, "member");
		await page.goto("/schedule");
		await expect(event).toBeVisible();
		const href = (await event.getAttribute("href")) ?? "";
		await page.goto(href);
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(details.getByRole("heading", { name: "Workout" })).toHaveCount(
			0,
		);
		await expect(details.getByText("No workout planned yet.")).toHaveCount(0);
		await expect(details.getByRole("list", { name: "Intervals" })).toHaveCount(
			0,
		);

		await signInAs(page, "admin");
		await page.goto(href);
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(details.getByText("No workout planned yet.")).toBeVisible();
		await details.getByRole("button", { name: "Add" }).click();
		const workout = details.getByRole("textbox", { name: "Workout" });
		await workout.fill("3000m\n1000m @ R20, 1000m @ R22, 1000m @ R24");
		await workout.blur();
		await expect(
			details.getByRole("list", { name: "Intervals" }).getByRole("listitem"),
		).toHaveCount(3);
		await details.getByRole("button", { name: "Intensity C3" }).click();
		await details.getByRole("button", { name: "Save" }).click();
		// The open form shows the intervals too, so wait for the saved workout in its place.
		await expect(details.getByRole("button", { name: "Save" })).toHaveCount(0);
		await expect(details.getByText("No workout planned yet.")).toHaveCount(0);
		await expect(
			details.getByRole("list", { name: "Intervals" }).getByRole("listitem"),
		).toHaveCount(3);
		await expect(details.getByText(/^R24 • /)).toBeVisible();
	},
);

test(
	"a coach creates a run of weekly training events without workouts from a prompt",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		// Two weeks out the form reads days from that week's Monday.
		await page.goto(
			`/schedule?week=${new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina" }).format(Date.now() + 14 * 24 * 60 * 60 * 1000)}&action=create`,
		);
		const drawer = page.getByRole("dialog");
		await drawer
			.getByRole("button", { name: "Create several events from a prompt" })
			.click();
		await drawer
			.getByRole("textbox", { name: "Describe the events" })
			.fill("Placeholder session every Wednesday at 6:00 am");
		await drawer
			.getByLabel("Repeat weekly until")
			.fill(
				new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina" }).format(
					Date.now() + 34 * 24 * 60 * 60 * 1000,
				),
			);
		await drawer.getByRole("button", { name: "Preview events" }).click();

		await expect(drawer.getByText(/^\d+ events found$/)).toBeVisible();
		const checklist = drawer.getByRole("checkbox");
		await expect(checklist).not.toHaveCount(0);
		await expect(drawer.getByText(/^Wed \d+ \w+ · /)).toHaveCount(
			await checklist.count(),
		);
		await expect(drawer.getByText(/^C\d+ · /)).toHaveCount(0);
		const title = (
			(await drawer
				.getByRole("button", { name: /^Edit / })
				.first()
				.getAttribute("aria-label")) ?? ""
		).replace(/^Edit /, "");
		await drawer.getByRole("button", { name: /^Create \d+ events$/ }).click();
		await expect(drawer).toBeHidden();

		const events = page.getByRole("link", {
			name: title,
			exact: true,
			includeHidden: true,
		});
		await expect(events.first()).toBeAttached();
		await page.goto((await events.first().getAttribute("href")) ?? "");
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(details.getByText("No workout planned yet.")).toBeVisible();
	},
);

test(
	"a coach's prompt gives its workout to an empty training event at the same time",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		// Weeks start on Sunday, which is the day the form starts on.
		const sunday = DateTime.now()
			.setZone("America/Regina")
			.plus({ weeks: 6 })
			.startOf("week")
			.minus({ days: 1 })
			.toISODate();
		// Runs can share one database at the same time, so each takes its own time.
		const startTime = `${String(5 + Math.floor(Math.random() * 12)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`;
		const title = `Winter session ${test.info().project.name} ${Date.now()}`;
		await page.goto(`/schedule?week=${sunday}&action=create`);
		const drawer = page.getByRole("dialog");
		await drawer.getByRole("button", { name: "Training" }).click();
		await drawer.getByRole("textbox", { name: "Title" }).fill(title);
		await drawer
			.getByRole("textbox", { name: "Start", exact: true })
			.fill(startTime);
		await drawer.getByRole("textbox", { name: "End", exact: true }).fill("");
		await drawer.getByRole("button", { name: "Next" }).click();
		await drawer.getByRole("button", { name: "Skip for now" }).click();
		await expect(drawer).toBeHidden();

		const promptTitle = `Prompted ${title}`;
		await page.route("**/api/v1/events/parse-prompt", (route) =>
			route.fulfill({
				json: {
					events: [
						{
							type: "training",
							title: promptTitle,
							date: sunday,
							allDay: false,
							startTime,
							workout: {
								description: "3x1000m @ R20, R22, R24",
								activityType: "erg",
								intensityCategory: "C4",
							},
						},
					],
				},
			}),
		);
		await page.goto(`/schedule?week=${sunday}&action=create`);
		await drawer
			.getByRole("button", { name: "Create several events from a prompt" })
			.click();
		await drawer
			.getByRole("textbox", { name: "Describe the events" })
			.fill(`Sunday ${startTime} 3x1000m @ R20, R22, R24`);
		await drawer.getByRole("button", { name: "Preview events" }).click();
		await expect(drawer.getByText("1 event found")).toBeVisible();
		await drawer.getByRole("button", { name: "Create 1 event" }).click();
		await expect(drawer).toBeHidden();
		await expect(
			page.getByText("1 workout added to an existing session"),
		).toBeVisible();

		await expect(
			page.getByRole("link", { name: promptTitle, includeHidden: true }),
		).toHaveCount(0);
		const event = page.getByRole("link", {
			name: title,
			exact: true,
			includeHidden: true,
		});
		await expect(event).toHaveCount(1);
		await page.goto((await event.getAttribute("href")) ?? "");
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(details.getByText("No workout planned yet.")).toHaveCount(0);
		await expect(details.getByText("3x1000m @ R20, R22, R24")).toBeVisible();
	},
);

test(
	"a coach's prompt without a time gives its workout to the day's empty training event",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		// A Saturday far enough out that no other run has a session on it.
		const saturday = DateTime.now()
			.setZone("America/Regina")
			.plus({ weeks: 10 + Math.floor(Math.random() * 500) })
			.startOf("week")
			.plus({ days: 5, hours: 7 });
		const title = `Morning ERG ${Date.now()}`;
		expect(
			(
				await page.request.post("/api/v1/trpc/schedule.createEvent", {
					data: { type: "training", title, startAt: saturday.toISO() },
				})
			).status(),
		).toBe(200);

		const promptTitle = `Prompted ${title}`;
		await page.route("**/api/v1/events/parse-prompt", (route) =>
			route.fulfill({
				json: {
					events: [
						{
							type: "training",
							title: promptTitle,
							date: saturday.toISODate(),
							allDay: false,
							workout: {
								description: "2x6km @ R20",
								activityType: "erg",
								intensityCategory: "C5",
							},
						},
					],
				},
			}),
		);
		await page.goto(`/schedule?week=${saturday.toISODate()}&action=create`);
		const drawer = page.getByRole("dialog");
		await drawer
			.getByRole("button", { name: "Create several events from a prompt" })
			.click();
		await drawer
			.getByRole("textbox", { name: "Describe the events" })
			.fill("Saturday 2x6km @ R20");
		await drawer.getByRole("button", { name: "Preview events" }).click();
		await expect(drawer.getByText(/^Sat \d+ \w+ · 7:00 AM$/)).toBeVisible();
		await drawer.getByRole("button", { name: "Create 1 event" }).click();
		await expect(drawer).toBeHidden();
		await expect(
			page.getByText("1 workout added to an existing session"),
		).toBeVisible();

		await expect(
			page.getByRole("link", { name: promptTitle, includeHidden: true }),
		).toHaveCount(0);
		const event = page.getByRole("link", {
			name: title,
			exact: true,
			includeHidden: true,
		});
		await expect(event).toHaveCount(1);
		await page.goto((await event.getAttribute("href")) ?? "");
		const details = page.getByRole("dialog");
		await expect(details.getByRole("heading", { name: title })).toBeVisible();
		await expect(details.getByText("2x6km @ R20")).toBeVisible();
	},
);

test(
	"an event in Up next on the dashboard opens its details",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "member");
		await page.goto("/");
		const event = page
			.locator("section")
			.filter({ has: page.getByRole("heading", { name: "Up next" }) })
			.locator('a[href^="/schedule?eventId="]')
			.first();
		await expect(event).toBeVisible();
		const href = (await event.getAttribute("href")) ?? "";
		const text = (await event.textContent()) ?? "";
		const week = Promise.withResolvers<void>();
		await page.route(
			(url) => url.pathname.includes("schedule.getWeek"),
			async (route) => {
				await week.promise;
				await route.continue();
			},
		);

		await event.click();
		await expect(page).toHaveURL(href);
		await expect(
			page.getByRole("dialog").getByText("When", { exact: true }),
		).toBeVisible();
		const title = page.getByRole("dialog").getByRole("heading").first();
		await expect(title).toBeVisible();
		expect(text).toContain(await title.textContent());

		week.resolve();
		await page
			.getByRole("dialog")
			.getByRole("button", { name: "Close", exact: true })
			.click();
		await expect(page.getByRole("region", { name: /day, / })).toHaveCount(7);
		await expect(
			page.locator(
				`a[href*="eventId=${new URL(href, page.url()).searchParams.get("eventId")}"]`,
			),
		).toBeVisible();
	},
);

test(
	"on-water sessions show the lake's forecast, and a thunderstorm or high wind is flagged",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const today = DateTime.now().setZone("America/Regina").startOf("day");
		const [calm, storm, wind, later] = [
			{ title: "Calm", days: 1, start: { hours: 7 }, end: { hours: 8.5 } },
			{ title: "Storm", days: 2, start: { hours: 6 }, end: { hours: 7.5 } },
			{ title: "Wind", days: 3, start: { hours: 6 }, end: { hours: 7.5 } },
			{ title: "Later", days: 10, start: { hours: 6 }, end: { hours: 7.5 } },
		].map((session) => ({
			title: `${session.title} on the lake ${Date.now()}`,
			start: today.plus({ days: session.days, ...session.start }),
			end: today.plus({ days: session.days, ...session.end }),
		}));
		for (const { title, start, end } of [calm, storm, wind, later]) {
			const created = await page.request.post(
				"/api/v1/trpc/schedule.createEvent",
				{
					data: {
						type: "training",
						title,
						startAt: start.toISO(),
						endAt: end.toISO(),
						timezone: "America/Regina",
						location: "Wascana Lake",
						workout: {
							description: "10000m steady state",
							activityType: "water",
							workoutType: "distance",
							distance: 10000,
							intensityCategory: "C6",
						},
					},
				},
			);
			expect(created.ok()).toBe(true);
		}
		const card = (title: string) =>
			page
				.locator("div")
				.filter({ has: page.getByRole("link", { name: title, exact: true }) })
				.filter({ has: page.getByRole("button", { name: "Event actions" }) })
				.last();

		await page.goto(`/schedule?week=${calm.start.toISODate()}`);
		await expect(card(calm.title).getByText(/^\d+°$/)).toBeVisible();
		await expect(card(calm.title).getByText("Thunderstorms")).toHaveCount(0);
		await expect(card(calm.title).getByText("High wind")).toHaveCount(0);

		await page.goto(`/schedule?week=${wind.start.toISODate()}`);
		await expect(
			card(wind.title).getByText("High wind", { exact: true }),
		).toBeVisible();

		await page.goto(`/schedule?week=${later.start.toISODate()}`);
		await expect(
			card(later.title).getByText(/^Forecast from \w{3}, \w{3} \d+$/),
		).toBeVisible();

		await page.goto(`/schedule?week=${storm.start.toISODate()}`);
		await expect(
			card(storm.title).getByText("Thunderstorms", { exact: true }),
		).toBeVisible();
		await page.getByRole("link", { name: storm.title, exact: true }).click();
		await expect(
			page
				.getByRole("dialog", { name: storm.title })
				.getByText(
					"Club rule: stay off the water until 30 minutes after the last thunder or lightning.",
				),
		).toBeVisible();
	},
);

test(
	"an admin builds crews from an on-water session's details, swaps two rowers in the seat sheet and publishes, and the member sees their boat",
	{ tag: "@phone" },
	async ({ page, browser }) => {
		await signInAs(page, "admin");
		const title = `Crew row ${Date.now()}`;
		const created = await page.request.post(
			"/api/v1/trpc/schedule.createEvent",
			{
				data: {
					type: "training",
					title,
					startAt: DateTime.now()
						.plus({ days: 30 })
						.set({ hour: 6, minute: 0 })
						.toISO(),
					workout: {
						description: title,
						activityType: "water",
						workoutType: "distance",
						intensityCategory: "C3",
					},
				},
			},
		);
		expect(created.ok()).toBe(true);
		const eventId: string = (await created.json()).result.data.id;
		const memberContext = await browser.newContext();
		const memberPage = await memberContext.newPage();
		await signInAs(memberPage, "member");
		for (const request of [page.request, memberContext.request]) {
			const rsvp = await request.post("/api/v1/trpc/schedule.rsvp", {
				data: { eventId, status: "yes" },
			});
			expect(rsvp.ok()).toBe(true);
		}

		await page.goto(`/schedule?eventId=${eventId}`);
		await page
			.getByRole("dialog")
			.getByRole("button", { name: "Build crews" })
			.click();
		await expect(
			page.getByRole("heading", { name: "Build crews" }),
		).toBeVisible();
		await page.getByRole("checkbox", { name: /Catch Me If You Can/ }).click();
		await expect(page.getByText("Seats 2 · Going 2")).toBeVisible();
		await page.getByRole("button", { name: "Auto-fill crews" }).click();

		const crew = page.getByRole("list", {
			name: "Catch Me If You Can seats, stroke to bow",
		});
		await expect(
			crew.getByRole("button", {
				name: /^Stroke: (Avery Coxwell|Morgan Oarsby)$/,
			}),
		).toBeVisible();
		const stroke = (
			(await crew
				.getByRole("button", { name: /^Stroke: / })
				.getAttribute("aria-label")) ?? ""
		).replace("Stroke: ", "");
		const bow = (
			(await crew
				.getByRole("button", { name: /^Bow: / })
				.getAttribute("aria-label")) ?? ""
		).replace("Bow: ", "");
		expect([stroke, bow].sort()).toEqual(["Avery Coxwell", "Morgan Oarsby"]);

		await crew.getByRole("button", { name: /^Stroke: / }).click();
		const sheet = page.getByRole("dialog");
		await sheet.getByRole("button", { name: new RegExp(bow) }).click();
		await expect(sheet.getByText(`${stroke} goes to`)).toBeVisible();
		await sheet.getByRole("button", { name: "Done" }).click();
		await expect(
			crew.getByRole("button", { name: `Stroke: ${bow}` }),
		).toBeVisible();
		await expect(
			crew.getByRole("button", { name: `Bow: ${stroke}` }),
		).toBeVisible();

		await page.getByRole("button", { name: "Publish crews" }).click();
		await expect(
			page
				.getByText("Published · members see their boat")
				.filter({ visible: true }),
		).toBeVisible();

		await memberPage.goto(`/schedule?eventId=${eventId}`);
		const details = memberPage.getByRole("dialog");
		await expect(details.getByText("Your boat")).toBeVisible();
		await expect(details.getByText("Catch Me If You Can")).toBeVisible();
		await expect(
			details.getByRole("list", { name: /Catch Me If You Can crew/ }),
		).toContainText("Avery Coxwell");
		await memberContext.close();
	},
);

test(
	"a member's rowing preferences are kept after a reload and nobody else sees them",
	{ tag: "@desktop" },
	async ({ page, browser }) => {
		await signInAs(page, "member");
		const reset = await page.request.post(
			"/api/v1/trpc/users.setRowingPreferences",
			{ data: {} },
		);
		expect(reset.ok()).toBe(true);
		await page.goto("/settings/rowing-preferences");
		await page.getByRole("button", { name: "Port", exact: true }).click();
		await page.getByRole("button", { name: "Sweep", exact: true }).click();
		await page.getByRole("switch", { name: "Happy to cox" }).click();
		await page.getByRole("button", { name: "Add someone to Row with" }).click();
		await page.getByPlaceholder("Search members").fill("Avery");
		await page.getByRole("option", { name: "Avery Coxwell" }).click();
		await page.getByRole("button", { name: "Save preferences" }).click();
		await expect(page.getByText("Rowing preferences saved")).toBeVisible();

		await page.reload();
		await expect(
			page.getByRole("button", { name: "Port", exact: true }),
		).toHaveAttribute("aria-pressed", "true");
		await expect(
			page.getByRole("button", { name: "Sweep", exact: true }),
		).toHaveAttribute("aria-pressed", "true");
		await expect(
			page.getByRole("switch", { name: "Happy to cox" }),
		).toBeChecked();
		await expect(
			page.getByRole("list", { name: "Row with", exact: true }),
		).toContainText("Avery Coxwell");

		const adminContext = await browser.newContext();
		const adminPage = await adminContext.newPage();
		await signInAs(adminPage, "admin");
		await adminPage.goto("/settings/rowing-preferences");
		await expect(
			adminPage.getByRole("button", { name: "Save preferences" }),
		).toBeVisible();
		await expect(adminPage.getByText("Morgan Oarsby")).toHaveCount(0);
		await adminContext.close();
	},
);
