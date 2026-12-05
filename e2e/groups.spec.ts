import { expect, test } from "@playwright/test";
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
