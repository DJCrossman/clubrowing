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

const TAPER_WEEK = `Hi all,

The program for the week is below. You'll notice a reduction in volume and intensity as we head into Saturday's 6k. This is a good opportunity to revisit your race plan and reflect on what you learned from your previous 6k, as well as update goals. Make any adjustments you feel are needed and carry those intentions into your sessions this week.

A reminder that scores must be submitted by Saturday, December 19, to be considered for the erg series. Athletes are responsible for submitting their own scores. If you're unavailable on Saturday, please check in with me to arrange an alternate time to complete your 6k.

Following this week, we'll transition to our Christmas schedule. There will still be a program to follow, though with a little less structure. I'd encourage everyone to stay engaged with it where possible to maintain the progress you've made over the last few months.

Link to submit erg series scores<https://example.com/erg-series-scores>


Monday, Dec. 14

C6

20’ warm-up

2x20’@2k+20 w/3’ rest


Tuesday, Dec. 15

S&C/60’ C6 X-Train or OFF


Wednesday, Dec. 16

C4

30’ warm-up

2x10’@ 2k+10” w/5’ active recovery


Thursday, Dec. 17

S&C/60’ C6 X-Train or OFF


Friday, Dec. 18

C6

6k/20’ warm-up practice followed by 20’ C6 SS w/10 stroke burst at 15’, 10’ and 5’


Saturday, Dec. 19

C3

40’ warm-up

6k/20 erg test (SRA erg series #3)


Sunday, Dec. 20

OFF



Upcoming Events:
SRA Erg Series Event #3: December 19, 2026
SRA Erg Series Event #4: January 23, 2027
Erg Series Event #5: February 27, 2027
SIRC’s: March 13, 2027

See you Monday!

Jordan Example

Club Coach
Example Rowing Club
[cid:00000000-0000-0000-0000-000000000000]`;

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

	it("reads a taper week with a warm-up practice and an erg test without the model", async () => {
		generateObjectFromPrompt.mockClear();
		const response = await POST(
			new Request("http://localhost/api/v1/events/parse-prompt", {
				method: "POST",
				body: JSON.stringify({
					prompt: TAPER_WEEK,
					type: "training",
					startDate: "2026-12-13",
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
						description: "20’ warm-up\n2x20’@2k+20 w/3’ rest",
						activityType: "erg",
						intensityCategory: "C6",
					},
					date: "2026-12-14",
				},
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description: "30’ warm-up\n2x10’@ 2k+10” w/5’ active recovery",
						activityType: "erg",
						intensityCategory: "C4",
					},
					date: "2026-12-16",
				},
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description:
							"6k/20’ warm-up practice followed by 20’ C6 SS w/10 stroke burst at 15’, 10’ and 5’",
						activityType: "erg",
						intensityCategory: "C6",
					},
					date: "2026-12-18",
				},
				{
					type: "training",
					title: "Morning ERG",
					allDay: false,
					workout: {
						description: "40’ warm-up\n6k/20 erg test (SRA erg series #3)",
						activityType: "erg",
						intensityCategory: "C3",
					},
					date: "2026-12-19",
				},
			],
		});
	});
});
