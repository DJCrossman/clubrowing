import { describe, expect, it, vi } from "vitest";

const COACH_WEEK = `Hello all,

The program for the week is below. Similar work to the last two weeks, again bumping the intensity up. For those training consistently and with performance-based goals, really striving to hit target splits and completing the upper end of the C6 duration on Friday will be putting you in the best position for a strong result on the upcoming 6k (Dec. 19). For Friday's work, break the 90minutes up as needed, but keep rests short enough that when you start the next piece, your heart rate is very quickly back into the target zone (ideally 90"-3'). This week will be challenging, but you have a taper to look forward to the following week. For those whose focus is on sustainable and consistent training, there is a bit more wiggle room for target splits and Friday's volume, so don't be scared away by the work. 

General reminder, in the interest of doing the work together and finishing in good time for the folks who work early, please arrive with enough time that you can begin the on-erg portion of your warm-up at 6am on weekdays and 7am on weekends. Give yourself at least a few minutes to get belongings put away, and longer if you require more off-erg warmup. 

Lastly, the Christmas Party is on Dec. 12th! It would be great to see everyone there. 

Monday, Dec. 7

C5/C4

-20’ warm-up

-3x15’ @2k+14” w/5’ active recovery



Tuesday, Dec. 8
S&C/60’ C6 X-Train or OFF



Wednesday, Dec. 9
C4/C3

-20’ warm-up

-4x10’ @ 2k+8” w/5’ active recovery


7pm Yoga


Thursday, Dec. 10
S&C/60’ C6 X-Train or OFF



Friday, Dec. 11
C6

-70-90’ erg/spin/run (broken up as needed)



Saturday, Dec. 12
C3

-40’ warm-up

-4x5’ @ 2k+3” w/5’ active recovery



Sunday, Dec. 13
OFF


Upcoming Events:
RRC Christmas Party: December 12
SRA Erg Series Event #3: December 19, 2026
SRA Erg Series Event #4: January 23, 2027
Erg Series Event #5: February 27, 2027
SIRC’s: March 13, 2027


Kate Morstad

Club Coach
Regina Rowing Club`;

const generateObjectFromPrompt = vi.fn();

vi.mock("@/lib/ai/generateObject", () => ({ generateObjectFromPrompt }));
vi.mock("@/lib/auth", () => ({ requireAuth: vi.fn() }));

const { POST } = await import("./route");

describe("POST /api/v1/events/parse-prompt", () => {
	it("dates the model's weekday every week through the repeat date, without a workout", async () => {
		generateObjectFromPrompt.mockImplementation(async ({ schema }) =>
			schema.parse({
				events: [
					{
						type: "training",
						title: "Placeholder session",
						days: ["Wednesday"],
						allDay: false,
						startTime: "06:00",
					},
				],
			}),
		);

		const response = await POST(
			new Request("http://localhost/api/v1/events/parse-prompt", {
				method: "POST",
				body: JSON.stringify({
					prompt: "Placeholder session every Wednesday at 6:00 am",
					type: "training",
					// A Monday.
					startDate: "2026-11-02",
					repeatUntil: "2026-11-25",
				}),
			}),
		);

		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({
			events: ["2026-11-04", "2026-11-11", "2026-11-18", "2026-11-25"].map(
				(date) => ({
					type: "training",
					title: "Placeholder session",
					allDay: false,
					startTime: "06:00",
					date,
				}),
			),
		});
	});

	it("reads a coach's block-format week without the model", async () => {
		generateObjectFromPrompt.mockClear();
		const response = await POST(
			new Request("http://localhost/api/v1/events/parse-prompt", {
				method: "POST",
				body: JSON.stringify({
					prompt: COACH_WEEK,
					type: "training",
					startDate: "2026-12-06",
				}),
			}),
		);

		expect(generateObjectFromPrompt).not.toHaveBeenCalled();
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({
			events: [
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description: "-20’ warm-up\n-3x15’ @2k+14” w/5’ active recovery",
						activityType: "erg",
						intensityCategory: "C4",
					},
					date: "2026-12-07",
				},
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description: "-20’ warm-up\n-4x10’ @ 2k+8” w/5’ active recovery",
						activityType: "erg",
						intensityCategory: "C3",
					},
					date: "2026-12-09",
				},
				{
					type: "training",
					title: "Yoga",
					allDay: false,
					startTime: "19:00",
					date: "2026-12-09",
				},
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description: "-70-90’ erg/spin/run (broken up as needed)",
						activityType: "erg",
						intensityCategory: "C6",
					},
					date: "2026-12-11",
				},
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description: "-40’ warm-up\n-4x5’ @ 2k+3” w/5’ active recovery",
						activityType: "erg",
						intensityCategory: "C3",
					},
					date: "2026-12-12",
				},
			],
		});
	});
});
