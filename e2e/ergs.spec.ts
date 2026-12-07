import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./sign-in";

test("the ERGs page is in the sidebar on desktop and in More on a phone", async ({
	page,
}, testInfo) => {
	await signInAs(page, "member");
	await page.goto(testInfo.project.name === "phone" ? "/more" : "/");

	await page.getByRole("link", { name: "ERGs", exact: true }).click();
	await expect(page).toHaveURL(/\/ergs$/);
	await expect(page.getByRole("heading", { name: "ERGs" })).toBeVisible();
});

test("an admin sees every erg with its distance and who it belongs to", async ({
	page,
}) => {
	await signInAs(page, "admin");
	await page.goto("/ergs");
	// A table on desktop, a list of cards on a phone.
	const ergs = page.getByRole("row").or(page.getByRole("listitem"));

	for (const name of ["Erg 1", "Erg 2", "Erg 3", "Erg 4"]) {
		await expect(
			ergs.filter({ hasText: name }).getByText(/^[\d,.]+ (km|m)$/),
		).toBeVisible();
	}
	await expect(
		ergs.filter({ hasText: "Erg 1" }).getByText(/^[\d,.]+ (km|m)$/),
	).toBeInViewport();
	await expect(ergs.filter({ hasText: "Erg 1" })).toContainText("Club");
	await expect(ergs.filter({ hasText: "Erg 3" })).toContainText(
		"Personal · Jordan",
	);
	await expect(page.getByRole("button", { name: "Add ERG" })).toBeVisible();
});

test(
	"a member sees the club ergs but not another athlete's personal erg, even by its link, without admin controls",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/ergs");
		const link = await page
			.getByRole("link", { name: "Erg 3", exact: true })
			.evaluate((anchor: HTMLAnchorElement) => anchor.href);

		await signInAs(page, "member");
		await page.goto("/ergs");
		const ergs = page.getByRole("table");
		await expect(ergs.getByRole("link", { name: "Erg 1" })).toBeVisible();
		await expect(ergs.getByRole("link", { name: "Erg 2" })).toBeVisible();
		await expect(ergs.getByRole("link", { name: "Erg 3" })).toHaveCount(0);
		await expect(page.getByRole("button", { name: "Add ERG" })).toHaveCount(0);

		await ergs.getByRole("link", { name: "Erg 1" }).click();
		const drawer = page.getByRole("dialog");
		await expect(
			drawer.getByText("Ownership", { exact: true }).locator(".."),
		).toContainText("Club");
		await expect(drawer.getByRole("button", { name: "Edit" })).toHaveCount(0);
		await expect(drawer.getByRole("button", { name: "My erg" })).toHaveCount(0);

		await page.goto(link);
		await expect(page.getByRole("link", { name: "Erg 1" })).toBeVisible();
		await expect(page.getByRole("dialog")).toHaveCount(0);
	},
);

// Each project changes a different erg, as both run at the same time against one database.
test(
	"a member marks a club erg they row on as their own",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/ergs");
		await page.getByRole("link", { name: "Erg 2", exact: true }).click();
		const drawer = page.getByRole("dialog");
		const ownership = drawer
			.getByText("Ownership", { exact: true })
			.locator("..");
		await drawer.getByRole("button", { name: "Edit" }).click();
		await drawer.getByRole("combobox", { name: "Ownership" }).click();
		await page.getByRole("option", { name: "Club" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		// The open form shows "Club" too, so wait for the saved erg in its place.
		await expect(drawer.getByRole("button", { name: "Save" })).toHaveCount(0);
		await expect(ownership).toContainText("Club");

		await signInAs(page, "member");
		await page.goto("/ergs");
		await page.getByRole("link", { name: "Erg 2", exact: true }).click();
		await drawer.getByRole("button", { name: "My erg" }).click();
		await expect(ownership).toContainText("Personal · Morgan");
		await expect(drawer.getByRole("button", { name: "My erg" })).toHaveCount(0);

		await page.goto("/ergs");
		await expect(
			page.getByRole("row").filter({ hasText: "Erg 2" }),
		).toContainText("Personal · Morgan");
	},
);

test(
	"an admin gives an erg an owner, then makes it a club erg again",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/ergs");
		// The Next.js dev badge sits over the phone sheet's Save button.
		await page.addStyleTag({ content: "nextjs-portal { display: none }" });
		await page.getByRole("link", { name: "Erg 4", exact: true }).click();
		const drawer = page.getByRole("dialog");
		const ownership = drawer
			.getByText("Ownership", { exact: true })
			.locator("..");

		await drawer.getByRole("button", { name: "Edit" }).click();
		await drawer.getByRole("combobox", { name: "Ownership" }).click();
		await page.getByRole("option", { name: "Personal" }).click();
		await drawer.getByRole("combobox", { name: "Owner", exact: true }).click();
		await page.getByRole("option", { name: "Riley Feathers" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(ownership).toContainText("Personal · Riley");

		await drawer.getByRole("button", { name: "Edit" }).click();
		await drawer.getByRole("combobox", { name: "Ownership" }).click();
		await page.getByRole("option", { name: "Club" }).click();
		await drawer.getByRole("button", { name: "Save" }).click();
		await expect(ownership).toContainText("Club");
		await expect(drawer.getByRole("button", { name: "My erg" })).toHaveCount(0);
	},
);

// Each test logs on an erg of its own: the seeded ergs' distances are asserted above.
test(
	"an admin logs an erg's meters and a service, and the reading corrects its total distance",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const id = await createClubErg({ page, name: `Logbook ${Date.now()}` });
		try {
			await page.goto(`/ergs?ergId=${id}`);
			const drawer = page.getByRole("dialog");
			const totalDistance = drawer
				.getByText("Total distance", { exact: true })
				.locator("..");
			await expect(
				totalDistance.getByText("0 m", { exact: true }),
			).toBeVisible();
			await expect(drawer.getByText("No log entries yet")).toBeVisible();

			await drawer.getByRole("button", { name: "Log meters" }).click();
			await drawer.getByLabel("Lifetime meters").fill("4812300");
			await drawer.getByRole("button", { name: "Save reading" }).click();
			const entries = drawer.getByRole("list", { name: "Log entries" });
			await expect(entries).toContainText("4,812,300 m");
			await expect(entries).toContainText("Avery Coxwell");
			await expect(
				drawer.getByText("Last reading", { exact: true }).locator(".."),
			).toContainText("4,812,300 m");
			await expect(totalDistance).toContainText("4.8K km");

			await drawer.getByRole("button", { name: "Log service" }).click();
			await drawer.getByRole("button", { name: "Save service" }).click();
			await expect(
				drawer.getByText("Choose what was done", { exact: true }),
			).toBeVisible();
			await drawer.getByRole("button", { name: "Chain oiled" }).click();
			await drawer.getByLabel("Notes").fill("Monitor batteries replaced");
			await drawer.getByLabel("Cost (optional)").fill("64");
			await drawer.getByRole("button", { name: "Save service" }).click();
			const service = entries
				.getByRole("listitem")
				.filter({ hasText: "Chain oiled" });
			await expect(service).toContainText("Service");
			await expect(service).toContainText("$64.00");
			await expect(service).toContainText("Monitor batteries replaced");
			await expect(
				drawer
					.getByText("Since last service", { exact: true })
					.locator("..")
					.getByText("0 m", { exact: true }),
			).toBeVisible();

			await drawer.getByRole("button", { name: "Log meters" }).click();
			await drawer.getByLabel("Lifetime meters").fill("4000000");
			await drawer.getByRole("button", { name: "Save reading" }).click();
			await expect(
				drawer.getByText("Enter a reading of at least 4,812,300 m.", {
					exact: true,
				}),
			).toBeVisible();
		} finally {
			// Ergs list by id, so a leftover erg could push the seeded ones off the first page.
			await page.request.post("/api/v1/trpc/ergs.deleteErg", { data: { id } });
		}
	},
);

test(
	"a member sees an erg's log without the buttons to log",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const id = await createClubErg({
			page,
			name: `Service log ${Date.now()}`,
		});
		try {
			expect(
				(
					await page.request.post("/api/v1/trpc/ergs.logErgService", {
						data: {
							ergId: id,
							date: "2026-09-12",
							serviceType: "chainOiled",
							meters: 4_499_900,
						},
					})
				).ok(),
			).toBe(true);
			expect(
				(
					await page.request.post("/api/v1/trpc/ergs.logErgMeters", {
						data: { ergId: id, date: "2026-10-20", meters: 4_812_300 },
					})
				).ok(),
			).toBe(true);

			await signInAs(page, "member");
			await page.goto(`/ergs?ergId=${id}`);
			const drawer = page.getByRole("dialog");
			const entries = drawer
				.getByRole("list", { name: "Log entries" })
				.getByRole("listitem");
			await expect(entries).toHaveCount(2);
			await expect(entries.first()).toContainText("4,812,300 m");
			await expect(entries.last()).toContainText("Chain oiled");
			await expect(
				drawer.getByText("Since last service", { exact: true }).locator(".."),
			).toContainText("312,400 m");
			await expect(
				drawer.getByRole("button", { name: "Log meters" }),
			).toHaveCount(0);
			await expect(
				drawer.getByRole("button", { name: "Log service" }),
			).toHaveCount(0);
		} finally {
			await signInAs(page, "admin");
			await page.request.post("/api/v1/trpc/ergs.deleteErg", { data: { id } });
		}
	},
);

async function createClubErg({
	page,
	name,
}: {
	page: Page;
	name: string;
}): Promise<string> {
	const created = await page.request.post("/api/v1/trpc/ergs.createErg", {
		data: { name, manufacturer: "concept2", ownership: "club", ownerId: null },
	});
	expect(created.ok()).toBe(true);
	return (await created.json()).result.data.id;
}
