import { expect, test } from "@playwright/test";
import { signInAs } from "./sign-in";

// Page.getInstallabilityErrors always reports "in-incognito" in a Playwright context, so check the manifest Chrome installs from.
test(
	"Chrome finds a manifest it can install the app from",
	{ tag: "@phone" },
	async ({ page, request }) => {
		await signInAs(page, "member");
		await page.goto("/");
		const cdp = await page.context().newCDPSession(page);

		const { errors, manifest } = await cdp.send("Page.getAppManifest", {});

		expect(errors).toEqual([]);
		expect(manifest.name).toBe("Club Rowing");
		expect(manifest.display).toBe("kStandalone");
		const [icon] = (manifest.icons ?? []).filter(
			({ sizes }) => Number.parseInt(sizes ?? "", 10) >= 144,
		);
		expect(icon).toBeDefined();
		const response = await request.get(icon.url);
		expect(response.status()).toBe(200);
		expect(response.headers()["content-type"]).toBe("image/png");
	},
);

test(
	"the last onboarding step installs the app when Chrome offers it",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "member");
		await page.goto("/onboarding?step=done");
		const install = page.getByRole("button", { name: "Install app" });

		// Chrome fires beforeinstallprompt once, so fire it until hydration has attached the listener.
		await expect
			.poll(async () => {
				await page.evaluate(() => {
					window.dispatchEvent(
						Object.assign(
							new Event("beforeinstallprompt", { cancelable: true }),
							{
								prompt: async () => {
									Object.assign(window, { installPrompted: true });
								},
								userChoice: Promise.resolve({ outcome: "accepted" }),
							},
						),
					);
				});
				return install.isVisible();
			})
			.toBe(true);
		await install.click();

		await expect
			.poll(() => page.evaluate(() => "installPrompted" in window))
			.toBe(true);
		await expect(page).not.toHaveURL(/\/onboarding/);
	},
);

test(
	"on iPhone Safari the last onboarding step explains how to add the app to the home screen",
	{ tag: "@phone" },
	async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "standalone", { value: false });
		});
		await signInAs(page, "member");
		await page.goto("/onboarding?step=done");

		await expect(
			page.getByText("To install the app, tap Share, then Add to Home Screen."),
		).toBeVisible();
		await expect(page.getByRole("button", { name: "Install app" })).toHaveCount(
			0,
		);
	},
);

test(
	"on iPhone Safari the notifications step says to turn them on from the home screen app",
	{ tag: "@desktop" },
	async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "standalone", { value: false });
			// A Safari tab has no Notification; only the home screen app does.
			Reflect.deleteProperty(window, "Notification");
		});
		await signInAs(page, "member");
		await page.goto("/onboarding?step=notifications");

		await expect(
			page.getByText(
				"Notifications only work from the app on your home screen. Tap Share, then Add to Home Screen, and turn them on there.",
			),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Turn on notifications" }),
		).toBeDisabled();
	},
);

test(
	"the onboarding details step picks a gender with one tap",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "member");
		await page.goto("/onboarding?step=details");

		await expect(
			page.getByRole("button", { name: "Man", exact: true, pressed: true }),
		).toBeVisible();
		await page.getByRole("button", { name: "Woman", exact: true }).click();
		await expect(
			page.getByRole("button", { name: "Woman", exact: true, pressed: true }),
		).toBeVisible();
		await expect(
			page.getByRole("button", { name: "Man", exact: true, pressed: false }),
		).toBeVisible();
	},
);

test(
	"the Concept2 onboarding step fits a phone screen",
	{ tag: "@phone" },
	async ({ page }) => {
		await signInAs(page, "member");
		await page.goto("/onboarding?step=concept2");

		await expect(
			page.getByText("Connect Concept2", { exact: true }),
		).toBeVisible();
		expect(
			await page.evaluate(
				() =>
					document.documentElement.scrollWidth <=
					document.documentElement.clientWidth,
			),
		).toBe(true);
	},
);

test(
	"the dashboard offers to install the app until the member dismisses it",
	{ tag: "@desktop" },
	async ({ page }) => {
		await signInAs(page, "member");
		await page.goto("/");
		const card = page.getByRole("alert").filter({ hasText: "Install the app" });

		await expect
			.poll(async () => {
				await page.evaluate(() => {
					window.dispatchEvent(
						Object.assign(
							new Event("beforeinstallprompt", { cancelable: true }),
							{
								prompt: async () => {},
								userChoice: Promise.resolve({ outcome: "dismissed" }),
							},
						),
					);
				});
				return card.isVisible();
			})
			.toBe(true);
		await expect(
			card.getByRole("button", { name: "Install app" }),
		).toBeVisible();
		await card.getByRole("button", { name: "Dismiss" }).click();
		await expect(card).toBeHidden();

		await page.reload();
		// The hook cancels every offer it hears, so dispatchEvent returns false once it is listening.
		await expect
			.poll(() =>
				page.evaluate(
					() =>
						!window.dispatchEvent(
							Object.assign(
								new Event("beforeinstallprompt", { cancelable: true }),
								{
									prompt: async () => {},
									userChoice: Promise.resolve({ outcome: "dismissed" }),
								},
							),
						),
				),
			)
			.toBe(true);
		await expect(card).toBeHidden();
	},
);

test(
	"on iPhone Safari the dashboard explains how to add the app to the home screen",
	{ tag: "@phone" },
	async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "standalone", { value: false });
		});
		await signInAs(page, "member");
		await page.goto("/");

		await expect(
			page.getByText(
				"Tap Share, then Add to Home Screen to open it like any other app.",
			),
		).toBeVisible();
		await expect(page.getByRole("button", { name: "Install app" })).toHaveCount(
			0,
		);
	},
);

test(
	"on iPhone Safari the notification settings say to turn them on from the home screen app",
	{ tag: "@phone" },
	async ({ page }) => {
		await page.addInitScript(() => {
			Object.defineProperty(navigator, "standalone", { value: false });
			Reflect.deleteProperty(window, "Notification");
		});
		await signInAs(page, "member");
		await page.goto("/settings/notifications");

		await expect(
			page.getByText(
				"Notifications only work from the app on your home screen. Tap Share, then Add to Home Screen, and turn them on there.",
			),
		).toBeVisible();
		await expect(
			page.getByRole("switch", { name: "Push notifications" }),
		).toBeDisabled();
	},
);
