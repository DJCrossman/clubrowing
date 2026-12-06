import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./sign-in";

test(
	"tapping a program in a group's details opens its card",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "admin");
		await page.goto("/groups");
		await page.getByRole("link", { name: /^Club Racers\b/ }).click();

		// Members list "Masters Rowing" as their program too, so find the button.
		await page.getByRole("button", { name: "Masters Rowing" }).tap();
		const card = page.getByRole("dialog", { name: "Masters Rowing" });
		await expect(card.getByText("Dates", { exact: true })).toBeVisible();
		await expect(card.getByText("Active", { exact: true })).toBeVisible();
	},
);

test(
	"an admin adds a member to a group by hand and removes them again",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "admin");
		const name = `Hand Picked ${Date.now()}`;
		const groupId = await createGroup({ page, name });
		try {
			await page.goto(`/groups?groupId=${groupId}`);
			const drawer = page.getByRole("dialog", { name });

			await drawer.getByRole("button", { name: "Add members" }).click();
			const picker = page.getByRole("dialog", { name: "Add members" });
			await picker.getByPlaceholder("Search members").fill("Robin Swivel");
			await picker.getByRole("option", { name: /Robin Swivel/ }).click();
			await picker.getByRole("button", { name: "Add 1 member" }).click();

			const row = drawer
				.getByRole("listitem")
				.filter({ hasText: "Robin Swivel" });
			await expect(row.getByText("Added by hand")).toBeVisible();
			await expect(row.getByText("Manual")).toBeVisible();
			await expect(drawer.getByText(/\b1 member\b/)).toBeVisible();

			await row
				.getByRole("button", { name: `Remove Robin Swivel from ${name}` })
				.click();
			await expect(row.getByText(`Remove from ${name}?`)).toBeVisible();
			await row.getByRole("button", { name: "Remove", exact: true }).click();
			await expect(drawer.getByText("Robin Swivel")).toHaveCount(0);
			await expect(drawer.getByText(/\b0 members\b/)).toBeVisible();
		} finally {
			await page.request.post("/api/v1/trpc/groups.deleteGroup", {
				data: { id: groupId },
			});
		}
	},
);

test(
	"a member added to a group by hand can open its chat",
	{ tag: "@phone" },
	async ({ page, browser }) => {
		const adminContext = await browser.newContext();
		const adminPage = await adminContext.newPage();
		await signInAs(adminPage, "admin");
		const name = `Hand Picked Chat ${Date.now()}`;
		const groupId = await createGroup({ page: adminPage, name });
		const athletes = await adminPage.request.get(
			`/api/v1/trpc/athletes.getAthletes?input=${encodeURIComponent(JSON.stringify({ pageSize: 200 }))}`,
		);
		const morgan = (await athletes.json()).result.data.data.find(
			(athlete: { firstName: string; lastName: string }) =>
				athlete.firstName === "Morgan" && athlete.lastName === "Oarsby",
		);
		const added = await adminPage.request.post(
			"/api/v1/trpc/groups.addGroupMembers",
			{ data: { groupId, athleteIds: [morgan.id] } },
		);
		expect(added.ok()).toBe(true);

		try {
			await signInAs(page, "member");
			await page.goto("/chat");
			await page
				.getByRole("searchbox", { name: "Search conversations" })
				.fill(name);
			await page.getByRole("link", { name: new RegExp(name) }).click();
			await expect(page.getByRole("heading", { name, level: 1 })).toBeVisible();
			await expect(
				page.getByRole("textbox", { name: `Message ${name}` }),
			).toBeVisible();
		} finally {
			// The group's channel would otherwise stay in the shared member's chat list.
			await adminPage.request.post("/api/v1/trpc/groups.deleteGroup", {
				data: { id: groupId },
			});
			await adminContext.close();
		}
	},
);

async function createGroup({
	page,
	name,
}: {
	page: Page;
	name: string;
}): Promise<string> {
	const created = await page.request.post("/api/v1/trpc/groups.createGroup", {
		data: { name },
	});
	expect(created.ok()).toBe(true);
	return (await created.json()).result.data.id;
}
