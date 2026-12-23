import { PrismaPg } from "@prisma/adapter-pg";
import {
	type ActivityType,
	type ErgOwnership,
	type EventType,
	type Gender,
	type IntensityCategory,
	type Prisma,
	PrismaClient,
	type RsvpStatus,
	type WorkoutType,
} from "../../src/generated/prisma/client";
import { EVERYONE_CHANNEL_ID } from "../../src/schemas/chat.schema";
import {
	type Concept2Activity,
	concept2ActivitySchema,
} from "../../src/schemas/concept2Activity.schema";
import type { Concept2Strokes } from "../../src/schemas/concept2Strokes.schema";

const DAY = 24 * 60 * 60 * 1000;

export const DUMMY_ORGANIZATION_ID = "org_dummy_clubrowing";
export const E2E_ADMIN_USER_ID = "user_e2e_admin";
export const E2E_MEMBER_USER_ID = "user_e2e_member";
export const E2E_JUNIOR_USER_ID = "user_e2e_junior";

const PROGRAMS = [
	{
		rcaProgramId: "dummy-masters",
		name: "Masters Rowing",
		description: "Early-morning crews for rowers who remember wooden oars.",
	},
	{
		rcaProgramId: "dummy-competitive",
		name: "Competitive Squad",
		description: "Racing crews training for the summer regatta season.",
	},
	{
		rcaProgramId: "dummy-learn-to-row",
		name: "Learn to Row",
		description: "Eight weeks from never-held-an-oar to a full crew.",
	},
];

// The first athlete is the e2e admin, the second the e2e member and the
// thirteenth the e2e junior, who stays 11 so the under-13 rules always apply.
// Every athlete is also a Clerk emulator user. `splitSeconds` is their 2K pace
// per 500 m. `joinedDaysAgo` dates their club join, null leaves it empty, and
// without it the athlete joined 400 days ago plus 30 for each place in the list.
export const ATHLETES: {
	userId: string;
	email: string;
	firstName: string;
	lastName: string;
	gender: Gender;
	dateOfBirth: string;
	heightInCm: number;
	weightInKg: number;
	program: string;
	splitSeconds: number;
	joinedDaysAgo?: number | null;
}[] = [
	{
		userId: E2E_ADMIN_USER_ID,
		email: "avery.coxwell@example.com",
		firstName: "Avery",
		lastName: "Coxwell",
		gender: "female",
		dateOfBirth: "1984-03-12",
		heightInCm: 168,
		weightInKg: 62,
		program: "dummy-masters",
		splitSeconds: 112,
	},
	{
		userId: E2E_MEMBER_USER_ID,
		email: "morgan.oarsby@example.com",
		firstName: "Morgan",
		lastName: "Oarsby",
		gender: "male",
		dateOfBirth: "1998-07-04",
		heightInCm: 188,
		weightInKg: 84,
		program: "dummy-competitive",
		splitSeconds: 98,
	},
	{
		userId: "user_dummy_03",
		email: "jordan.sculler@example.com",
		firstName: "Jordan",
		lastName: "Sculler",
		gender: "nonbinary",
		dateOfBirth: "1995-11-23",
		heightInCm: 176,
		weightInKg: 71,
		program: "dummy-competitive",
		splitSeconds: 104,
	},
	{
		userId: "user_dummy_04",
		email: "riley.feathers@example.com",
		firstName: "Riley",
		lastName: "Feathers",
		gender: "female",
		dateOfBirth: "2001-01-30",
		heightInCm: 174,
		weightInKg: 67,
		program: "dummy-competitive",
		splitSeconds: 106,
	},
	{
		userId: "user_dummy_05",
		email: "casey.catchpole@example.com",
		firstName: "Casey",
		lastName: "Catchpole",
		gender: "male",
		dateOfBirth: "1979-05-17",
		heightInCm: 182,
		weightInKg: 88,
		program: "dummy-masters",
		splitSeconds: 108,
	},
	{
		userId: "user_dummy_06",
		email: "quinn.portside@example.com",
		firstName: "Quinn",
		lastName: "Portside",
		gender: "female",
		dateOfBirth: "1999-09-09",
		heightInCm: 180,
		weightInKg: 73,
		program: "dummy-competitive",
		splitSeconds: 102,
	},
	{
		userId: "user_dummy_07",
		email: "taylor.bowman@example.com",
		firstName: "Taylor",
		lastName: "Bowman",
		gender: "male",
		dateOfBirth: "1972-02-14",
		heightInCm: 179,
		weightInKg: 81,
		program: "dummy-masters",
		splitSeconds: 115,
	},
	{
		userId: "user_dummy_08",
		email: "rowan.rigger@example.com",
		firstName: "Rowan",
		lastName: "Rigger",
		gender: "nonbinary",
		dateOfBirth: "2003-06-21",
		heightInCm: 171,
		weightInKg: 65,
		program: "dummy-learn-to-row",
		splitSeconds: 124,
	},
	{
		userId: "user_dummy_09",
		email: "jamie.blade@example.com",
		firstName: "Jamie",
		lastName: "Blade",
		gender: "female",
		dateOfBirth: "1990-12-01",
		heightInCm: 165,
		weightInKg: 59,
		program: "dummy-learn-to-row",
		splitSeconds: 128,
	},
	{
		userId: "user_dummy_10",
		email: "sam.keelson@example.com",
		firstName: "Sam",
		lastName: "Keelson",
		gender: "male",
		dateOfBirth: "1987-08-08",
		heightInCm: 185,
		weightInKg: 90,
		program: "dummy-masters",
		splitSeconds: 110,
	},
	{
		userId: "user_dummy_11",
		email: "drew.gunwale@example.com",
		firstName: "Drew",
		lastName: "Gunwale",
		gender: "female",
		dateOfBirth: "2000-04-18",
		heightInCm: 177,
		weightInKg: 70,
		program: "dummy-competitive",
		splitSeconds: 105,
	},
	{
		userId: "user_dummy_12",
		email: "robin.swivel@example.com",
		firstName: "Robin",
		lastName: "Swivel",
		gender: "male",
		dateOfBirth: "2004-10-10",
		heightInCm: 183,
		weightInKg: 76,
		program: "dummy-learn-to-row",
		splitSeconds: 121,
	},
	{
		userId: E2E_JUNIOR_USER_ID,
		email: "kit.puddler@example.com",
		firstName: "Kit",
		lastName: "Puddler",
		gender: "nonbinary",
		dateOfBirth: new Date(
			new Date().setUTCFullYear(new Date().getUTCFullYear() - 11),
		)
			.toISOString()
			.slice(0, 10),
		heightInCm: 148,
		weightInKg: 40,
		program: "dummy-learn-to-row",
		splitSeconds: 140,
	},
	{
		userId: "user_dummy_14",
		email: "logan.thwart@example.com",
		firstName: "Logan",
		lastName: "Thwart",
		gender: "male",
		dateOfBirth: "1996-02-11",
		heightInCm: 191,
		weightInKg: 88,
		program: "dummy-competitive",
		splitSeconds: 99,
		joinedDaysAgo: 2_400,
	},
	{
		userId: "user_dummy_15",
		email: "peyton.slide@example.com",
		firstName: "Peyton",
		lastName: "Slide",
		gender: "female",
		dateOfBirth: "1981-06-25",
		heightInCm: 172,
		weightInKg: 66,
		program: "dummy-masters",
		splitSeconds: 113,
		joinedDaysAgo: 1_500,
	},
	{
		userId: "user_dummy_16",
		email: "reese.oarlock@example.com",
		firstName: "Reese",
		lastName: "Oarlock",
		gender: "female",
		dateOfBirth: "1997-10-03",
		heightInCm: 178,
		weightInKg: 72,
		program: "dummy-competitive",
		splitSeconds: 103,
		joinedDaysAgo: 1_200,
	},
	{
		userId: "user_dummy_17",
		email: "skyler.rowlands@example.com",
		firstName: "Skyler",
		lastName: "Rowlands",
		gender: "male",
		dateOfBirth: "1975-01-19",
		heightInCm: 184,
		weightInKg: 86,
		program: "dummy-masters",
		splitSeconds: 109,
		joinedDaysAgo: 3_000,
	},
	{
		userId: "user_dummy_18",
		email: "emerson.hull@example.com",
		firstName: "Emerson",
		lastName: "Hull",
		gender: "female",
		dateOfBirth: "1993-08-14",
		heightInCm: 169,
		weightInKg: 63,
		program: "dummy-learn-to-row",
		splitSeconds: 126,
		joinedDaysAgo: 200,
	},
	{
		userId: "user_dummy_19",
		email: "finley.drive@example.com",
		firstName: "Finley",
		lastName: "Drive",
		gender: "male",
		dateOfBirth: "2002-03-27",
		heightInCm: 186,
		weightInKg: 80,
		program: "dummy-learn-to-row",
		splitSeconds: 119,
		joinedDaysAgo: 120,
	},
	{
		userId: "user_dummy_20",
		email: "hayden.catchwell@example.com",
		firstName: "Hayden",
		lastName: "Catchwell",
		gender: "nonbinary",
		dateOfBirth: "1999-12-12",
		heightInCm: 175,
		weightInKg: 69,
		program: "dummy-competitive",
		splitSeconds: 107,
		joinedDaysAgo: null,
	},
	{
		userId: "user_dummy_21",
		email: "parker.bowline@example.com",
		firstName: "Parker",
		lastName: "Bowline",
		gender: "male",
		dateOfBirth: "2000-07-07",
		heightInCm: 189,
		weightInKg: 85,
		program: "dummy-competitive",
		splitSeconds: 101,
		joinedDaysAgo: 300,
	},
	{
		userId: "user_dummy_22",
		email: "sage.fairwater@example.com",
		firstName: "Sage",
		lastName: "Fairwater",
		gender: "female",
		dateOfBirth: "1988-04-04",
		heightInCm: 166,
		weightInKg: 60,
		program: "dummy-learn-to-row",
		splitSeconds: 130,
		joinedDaysAgo: 60,
	},
	{
		userId: "user_dummy_23",
		email: "blake.stretcher@example.com",
		firstName: "Blake",
		lastName: "Stretcher",
		gender: "male",
		dateOfBirth: "1970-09-30",
		heightInCm: 180,
		weightInKg: 83,
		program: "dummy-masters",
		splitSeconds: 116,
		joinedDaysAgo: 1_800,
	},
	{
		userId: "user_dummy_24",
		email: "charlie.wake@example.com",
		firstName: "Charlie",
		lastName: "Wake",
		gender: "female",
		dateOfBirth: "2003-05-05",
		heightInCm: 173,
		weightInKg: 64,
		program: "dummy-competitive",
		splitSeconds: 108,
		joinedDaysAgo: null,
	},
	{
		userId: "user_dummy_25",
		email: "dakota.strokes@example.com",
		firstName: "Dakota",
		lastName: "Strokes",
		gender: "male",
		dateOfBirth: "1994-11-11",
		heightInCm: 187,
		weightInKg: 82,
		program: "dummy-competitive",
		splitSeconds: 100,
		joinedDaysAgo: 1_000,
	},
	{
		userId: "user_dummy_26",
		email: "ellis.coxley@example.com",
		firstName: "Ellis",
		lastName: "Coxley",
		gender: "nonbinary",
		dateOfBirth: "2001-02-02",
		heightInCm: 160,
		weightInKg: 52,
		program: "dummy-learn-to-row",
		splitSeconds: 135,
		joinedDaysAgo: 250,
	},
	{
		userId: "user_dummy_27",
		email: "frankie.spoon@example.com",
		firstName: "Frankie",
		lastName: "Spoon",
		gender: "female",
		dateOfBirth: "1983-12-24",
		heightInCm: 170,
		weightInKg: 65,
		program: "dummy-masters",
		splitSeconds: 114,
		joinedDaysAgo: 2_000,
	},
	{
		userId: "user_dummy_28",
		email: "lennon.ripple@example.com",
		firstName: "Lennon",
		lastName: "Ripple",
		gender: "male",
		dateOfBirth: "1991-06-06",
		heightInCm: 181,
		weightInKg: 78,
		program: "dummy-learn-to-row",
		splitSeconds: 123,
		joinedDaysAgo: null,
	},
	{
		userId: "user_dummy_29",
		email: "marlow.bankside@example.com",
		firstName: "Marlow",
		lastName: "Bankside",
		gender: "nonbinary",
		dateOfBirth: "1977-03-03",
		heightInCm: 177,
		weightInKg: 74,
		program: "dummy-masters",
		splitSeconds: 117,
		joinedDaysAgo: 800,
	},
];

const GROUPS = [
	{ name: "Masters Squad", programs: ["dummy-masters"] },
	{ name: "Competitive Crew", programs: ["dummy-competitive"] },
	{ name: "Novices", programs: ["dummy-learn-to-row"] },
	{ name: "Club Racers", programs: ["dummy-masters", "dummy-competitive"] },
];

const BOATS = [
	{
		name: "Pun Intended",
		manufacturer: "hudson",
		seats: "1",
		rigging: "sculling",
		weightMinKg: 60,
		weightMaxKg: 80,
		preferredWeightUnit: "kilogram",
	},
	{
		name: "Catch Me If You Can",
		manufacturer: "fluidesign",
		seats: "2",
		rigging: "sculling",
		weightMinKg: 65,
		weightMaxKg: 85,
		preferredWeightUnit: "kilogram",
	},
	{
		name: "Feathered Friends",
		manufacturer: "kaschper_racing_shells_ltd",
		seats: "4",
		rigging: "sweep",
		weightMinKg: 70,
		weightMaxKg: 90,
		preferredWeightUnit: "pound",
	},
	{
		name: "Eight Expectations",
		manufacturer: "swift_racing_canada",
		seats: "8",
		rigging: "sweep",
		weightMinKg: 75,
		weightMaxKg: 95,
		preferredWeightUnit: "kilogram",
	},
	{
		name: "Quad Erat Demonstrandum",
		manufacturer: "empacher",
		seats: "4",
		rigging: "sculling",
		weightMinKg: 70,
		weightMaxKg: 90,
		preferredWeightUnit: "kilogram",
	},
] as const;

// Athlete i rows on erg i % 4: Avery (0) on Erg 1, Morgan (1) on Erg 2, and
// Jordan (2) on Erg 3, the erg Jordan owns.
const ERGS: { name: string; ownership?: ErgOwnership; owner?: number }[] = [
	{ name: "Erg 1", ownership: "club" },
	{ name: "Erg 2" },
	{ name: "Erg 3", ownership: "personal", owner: 2 },
	{ name: "Erg 4" },
];

const WORKOUTS: {
	description: string;
	daysFromToday: number;
	workoutType: WorkoutType;
	activityType?: ActivityType;
	elapsedTime?: number;
	distance?: number;
	intervalCount: number;
	intensityCategory: IntensityCategory;
	zoneMinutes: { intensityCategory: IntensityCategory; minutes: number }[];
	fragments: {
		rate?: number;
		isOpen?: boolean;
		elapsedTime?: number;
		distance?: number;
		relativeTo: "2K" | "6K";
		relativeSplitMs: number;
	}[];
}[] = [
	{
		description: "2K test",
		daysFromToday: -42,
		workoutType: "distance",
		distance: 2000,
		intervalCount: 1,
		intensityCategory: "C1",
		zoneMinutes: [{ intensityCategory: "C1", minutes: 8 }],
		fragments: [],
	},
	{
		description: "6K test",
		daysFromToday: -28,
		workoutType: "distance",
		distance: 6000,
		intervalCount: 1,
		intensityCategory: "C2",
		zoneMinutes: [{ intensityCategory: "C2", minutes: 24 }],
		fragments: [],
	},
	{
		description: "3 x 10' at rate 20",
		daysFromToday: -10,
		workoutType: "time",
		elapsedTime: 30 * 60 * 1000,
		intervalCount: 3,
		intensityCategory: "C4",
		zoneMinutes: [
			{ intensityCategory: "C5", minutes: 10 },
			{ intensityCategory: "C4", minutes: 30 },
		],
		fragments: [
			{
				rate: 20,
				elapsedTime: 10 * 60 * 1000,
				relativeTo: "2K",
				relativeSplitMs: 14 * 1000,
			},
		],
	},
	{
		description: "4 x 1500m on the water",
		daysFromToday: 1,
		workoutType: "distance",
		activityType: "water",
		distance: 6000,
		intervalCount: 4,
		intensityCategory: "C4",
		zoneMinutes: [{ intensityCategory: "C4", minutes: 28 }],
		fragments: [],
	},
	{
		description: "60' steady state",
		daysFromToday: 3,
		workoutType: "time",
		elapsedTime: 60 * 60 * 1000,
		intervalCount: 1,
		intensityCategory: "C6",
		zoneMinutes: [{ intensityCategory: "C6", minutes: 60 }],
		fragments: [
			{
				rate: 18,
				elapsedTime: 60 * 60 * 1000,
				relativeTo: "2K",
				relativeSplitMs: 22 * 1000,
			},
		],
	},
	{
		description: "6000m\n2000m @ R22, 2000m @ R24, 2000m open rate",
		daysFromToday: 6,
		workoutType: "distance",
		distance: 6000,
		intervalCount: 3,
		intensityCategory: "C3",
		zoneMinutes: [{ intensityCategory: "C3", minutes: 24 }],
		fragments: [
			{
				rate: 22,
				distance: 2000,
				relativeTo: "6K",
				relativeSplitMs: 6 * 1000,
			},
			{
				rate: 24,
				distance: 2000,
				relativeTo: "6K",
				relativeSplitMs: 3 * 1000,
			},
			{
				isOpen: true,
				distance: 2000,
				relativeTo: "6K",
				relativeSplitMs: -2 * 1000,
			},
		],
	},
	{
		description: "Steady 10 km on the water",
		daysFromToday: -9,
		workoutType: "distance",
		activityType: "water",
		distance: 10_000,
		intervalCount: 1,
		intensityCategory: "C6",
		zoneMinutes: [{ intensityCategory: "C6", minutes: 75 }],
		fragments: [],
	},
	{
		description: "Pause drills at the catch, 8 km",
		daysFromToday: -6,
		workoutType: "distance",
		activityType: "water",
		distance: 8_000,
		intervalCount: 1,
		intensityCategory: "C6",
		zoneMinutes: [{ intensityCategory: "C6", minutes: 75 }],
		fragments: [],
	},
	{
		description: "Steady 14 km on the water",
		daysFromToday: -2,
		workoutType: "distance",
		activityType: "water",
		distance: 14_000,
		intervalCount: 1,
		intensityCategory: "C6",
		zoneMinutes: [{ intensityCategory: "C6", minutes: 75 }],
		fragments: [],
	},
	{
		description: "Steady 12 km on the water",
		daysFromToday: 1,
		workoutType: "distance",
		activityType: "water",
		distance: 12_000,
		intervalCount: 1,
		intensityCategory: "C6",
		zoneMinutes: [{ intensityCategory: "C6", minutes: 75 }],
		fragments: [],
	},
];

const EVENTS: {
	type: EventType;
	title: string;
	description: string;
	daysFromToday: number;
	startsAtHour?: number;
	hours: number;
	allDay?: boolean;
	location: string;
	workout?: string;
	groups?: string[];
	volunteerSpots?: number;
	rsvps: [athlete: number, status: RsvpStatus][];
	crews?: { boat: string; athletes: number[] }[];
}[] = [
	{
		type: "training",
		title: "Eights on the lake",
		description: "Out from the dock, weather permitting.",
		daysFromToday: 1,
		hours: 1.5,
		location: "Dummy Lake dock",
		workout: "4 x 1500m on the water",
		rsvps: [
			[0, "yes"],
			[1, "yes"],
			[4, "maybe"],
		],
	},
	{
		type: "training",
		title: "Saturday steady state",
		description: "Long and easy. Bring water and a sense of humour.",
		daysFromToday: 3,
		hours: 1.5,
		location: "Dummy Lake boathouse",
		workout: "60' steady state",
		rsvps: [
			[0, "yes"],
			[1, "yes"],
			[2, "maybe"],
			[3, "no"],
			[4, "yes"],
		],
	},
	{
		type: "training",
		title: "Novice erg session",
		description: "Technique first, splits later.",
		daysFromToday: 5,
		hours: 1,
		location: "Dummy Lake boathouse erg room",
		groups: ["Novices"],
		rsvps: [
			[7, "yes"],
			[8, "maybe"],
			[11, "yes"],
		],
	},
	{
		type: "training",
		title: "Rate ladder",
		description: "Three 2Ks, each one quicker than the last.",
		daysFromToday: 6,
		hours: 1.5,
		location: "Dummy Lake boathouse erg room",
		workout: "6000m\n2000m @ R22, 2000m @ R24, 2000m open rate",
		rsvps: [
			[1, "yes"],
			[4, "yes"],
			[5, "maybe"],
		],
	},
	{
		type: "volunteer",
		title: "Dock clean-up",
		description: "Many hands, light work, free doughnuts.",
		daysFromToday: 9,
		hours: 3,
		location: "Dummy Lake dock",
		volunteerSpots: 6,
		rsvps: [
			[0, "yes"],
			[6, "yes"],
			[9, "maybe"],
		],
	},
	{
		type: "regatta",
		title: "Prairie Pun Regatta",
		description: "A made-up regatta on a made-up lake.",
		daysFromToday: 20,
		hours: 0,
		allDay: true,
		location: "Imaginary Reservoir",
		groups: ["Competitive Crew", "Club Racers"],
		rsvps: [
			[1, "yes"],
			[5, "yes"],
			[10, "maybe"],
		],
	},
	{
		type: "training",
		title: "Sunrise row",
		description: "On the water before work.",
		daysFromToday: -9,
		startsAtHour: 6,
		hours: 1.5,
		location: "Wascana Lake",
		workout: "Steady 10 km on the water",
		rsvps: [
			[1, "yes"],
			[2, "yes"],
			[3, "yes"],
			[5, "yes"],
			[13, "yes"],
			[15, "yes"],
			[20, "yes"],
			[24, "yes"],
			[4, "yes"],
			[9, "yes"],
			[14, "yes"],
			[16, "yes"],
		],
		crews: [
			{ boat: "Eight Expectations", athletes: [1, 2, 3, 5, 13, 15, 20, 24] },
			{ boat: "Quad Erat Demonstrandum", athletes: [4, 9, 14, 16] },
		],
	},
	{
		type: "training",
		title: "Technique row",
		description: "On the water before work.",
		daysFromToday: -6,
		startsAtHour: 6,
		hours: 1.5,
		location: "Wascana Lake",
		workout: "Pause drills at the catch, 8 km",
		rsvps: [
			[1, "yes"],
			[2, "yes"],
			[3, "yes"],
			[5, "yes"],
			[13, "yes"],
			[15, "yes"],
			[19, "yes"],
			[24, "yes"],
			[14, "yes"],
			[16, "yes"],
			[4, "yes"],
		],
		crews: [
			{ boat: "Eight Expectations", athletes: [1, 2, 3, 5, 13, 15, 19, 24] },
			{ boat: "Catch Me If You Can", athletes: [14, 16] },
			{ boat: "Pun Intended", athletes: [4] },
		],
	},
	{
		type: "training",
		title: "Long row",
		description: "On the water before work.",
		daysFromToday: -2,
		startsAtHour: 6,
		hours: 1.5,
		location: "Wascana Lake",
		workout: "Steady 14 km on the water",
		rsvps: [
			[1, "yes"],
			[13, "yes"],
			[15, "yes"],
			[24, "yes"],
			[2, "yes"],
			[3, "yes"],
			[5, "yes"],
			[9, "yes"],
			[17, "yes"],
			[18, "yes"],
		],
		crews: [
			{ boat: "Quad Erat Demonstrandum", athletes: [1, 13, 15, 24] },
			{ boat: "Feathered Friends", athletes: [2, 3, 5, 9] },
			{ boat: "Catch Me If You Can", athletes: [17, 18] },
		],
	},
	{
		type: "training",
		title: "Morning row",
		description: "Crews go up the night before. Dress for the wind.",
		daysFromToday: 1,
		startsAtHour: 6,
		hours: 1.5,
		location: "Wascana Lake",
		workout: "Steady 12 km on the water",
		rsvps: [
			[0, "yes"],
			[1, "yes"],
			[2, "yes"],
			[3, "yes"],
			[4, "yes"],
			[5, "yes"],
			[9, "yes"],
			[13, "yes"],
			[14, "yes"],
			[15, "yes"],
			[16, "yes"],
			[17, "yes"],
			[18, "yes"],
			[24, "yes"],
			[19, "maybe"],
			[25, "maybe"],
			[6, "no"],
			[7, "no"],
			[20, "no"],
			[22, "no"],
		],
	},
];

const CHATS: {
	group?: string;
	messages: { author: number; minutesAgo: number; text: string }[];
}[] = [
	{
		messages: [
			{
				author: 2,
				minutesAgo: 600,
				text: "Who's bringing the coffee to Saturday's row?",
			},
			{ author: 4, minutesAgo: 590, text: "I will. Oat milk this time." },
			{
				author: 6,
				minutesAgo: 300,
				text: "Reminder: the dock clean-up sign-up is on the calendar.",
			},
			{
				author: 3,
				minutesAgo: 120,
				text: "Erg 3 is making that clicking noise again.",
			},
		],
	},
	{
		group: "Competitive Crew",
		messages: [
			{ author: 5, minutesAgo: 400, text: "Great 6K pieces last week, all." },
			{
				author: 10,
				minutesAgo: 200,
				text: "Can we move Thursday's session to 6 am?",
			},
			{ author: 2, minutesAgo: 180, text: "Works for me." },
		],
	},
];

/**
 * Empty every table of the database at `url` and fill it with the invented
 * dataset above. Refuses any database that is not on this machine, which a
 * dummy instance's Postgres container always is and production never is.
 */
export async function replaceWithDummyData(url: string) {
	const { hostname } = new URL(url);
	if (hostname !== "127.0.0.1" && hostname !== "localhost") {
		throw new Error(
			`refusing to wipe the database on ${hostname}: dummy data only goes into a local Postgres container`,
		);
	}
	const db = new PrismaClient({
		adapter: new PrismaPg({ connectionString: url }),
	});
	try {
		const tables = await db.$queryRaw<{ tablename: string }[]>`
			SELECT tablename::text FROM pg_tables
			WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
		if (tables.length > 0) {
			await db.$executeRawUnsafe(
				`TRUNCATE TABLE ${tables
					.map(
						({ tablename }) => `"public"."${tablename.replaceAll('"', '""')}"`,
					)
					.join(", ")} RESTART IDENTITY CASCADE`,
			);
		}

		const today = new Date();
		today.setUTCHours(13, 0, 0, 0);

		const programs = await Promise.all(
			PROGRAMS.map((program) =>
				db.program.create({
					data: {
						...program,
						organizationName: "Dummy Rowing Club",
						startDate: new Date(today.getTime() - 90 * DAY),
						endDate: new Date(today.getTime() + 120 * DAY),
					},
				}),
			),
		);
		const programIds: Record<string, string> = Object.fromEntries(
			programs.map((program) => [program.rcaProgramId, program.id]),
		);

		const athletes = await Promise.all(
			ATHLETES.map(
				({ program, splitSeconds, joinedDaysAgo, ...athlete }, index) =>
					db.athlete.create({
						data: {
							...athlete,
							phone: `+1 306 555 01${String(index + 1).padStart(2, "0")}`,
							role: index === 0 ? "admin" : "member",
							concept2UserId: 800_000 + index,
							dateOfBirth: new Date(athlete.dateOfBirth),
							dateJoined:
								joinedDaysAgo === null
									? undefined
									: new Date(
											today.getTime() -
												(joinedDaysAgo ?? 400 + index * 30) * DAY,
										),
						},
					}),
			),
		);
		await db.membership.createMany({
			data: ATHLETES.map((athlete, index) => ({
				athleteId: athletes[index].id,
				programId: programIds[athlete.program],
			})),
		});

		const groups = await Promise.all(
			GROUPS.map((group) =>
				db.group.create({
					data: {
						name: group.name,
						programs: {
							create: group.programs.map((program) => ({
								programId: programIds[program],
							})),
						},
					},
				}),
			),
		);
		const groupIds: Record<string, string> = Object.fromEntries(
			groups.map((group) => [group.name, group.id]),
		);

		const boats = await Promise.all(
			BOATS.map((boat) => db.boat.create({ data: boat })),
		);
		const ergs = await Promise.all(
			ERGS.map(({ name, ownership, owner }, index) =>
				db.erg.create({
					data: {
						name,
						manufacturer: "concept2",
						firmwareVersion: "1.0.0",
						hardwareVersion: "PM5",
						serialNumber: `DUMMY-${String(index + 1).padStart(4, "0")}`,
						ownership,
						ownerId: owner === undefined ? undefined : athletes[owner].id,
					},
				}),
			),
		);

		const workouts = await Promise.all(
			WORKOUTS.map(({ daysFromToday, zoneMinutes, fragments, ...workout }) =>
				db.workout.create({
					data: {
						...workout,
						startDate: new Date(today.getTime() + daysFromToday * DAY),
						zoneMinutes: { create: zoneMinutes },
						fragments: {
							create: fragments.map((fragment, position) => ({
								...fragment,
								position,
							})),
						},
					},
				}),
			),
		);
		const workoutIds: Record<string, string> = Object.fromEntries(
			workouts.map((workout) => [workout.description, workout.id]),
		);

		for (const event of EVENTS) {
			const startAt = new Date(today.getTime() + event.daysFromToday * DAY);
			if (event.startsAtHour !== undefined) {
				// Regina keeps UTC−6 all year.
				startAt.setUTCHours(event.startsAtHour + 6);
			}
			await db.event.create({
				data: {
					type: event.type,
					title: event.title,
					description: event.description,
					startAt,
					endAt: event.allDay
						? undefined
						: new Date(startAt.getTime() + event.hours * 60 * 60 * 1000),
					allDay: event.allDay ?? false,
					location: event.location,
					workoutId: event.workout && workoutIds[event.workout],
					audience: event.groups ? "groups" : "club",
					volunteerSpots: event.volunteerSpots,
					createdById: athletes[0].id,
					groups: {
						create: (event.groups ?? []).map((group) => ({
							groupId: groupIds[group],
						})),
					},
					rsvps: {
						create: event.rsvps.map(([athlete, status]) => ({
							athleteId: athletes[athlete].id,
							status,
						})),
					},
				},
			});
			await db.activity.createMany({
				data: (event.crews ?? []).flatMap((crew) =>
					crew.athletes.map(
						(athlete): Prisma.activityCreateManyInput => ({
							name: event.title,
							startDate: startAt,
							timezone: "America/Regina",
							workoutType: "distance",
							elapsedTime: (event.hours * 60 - 10) * 60 * 1000,
							distance:
								WORKOUTS.find(
									({ description }) => description === event.workout,
								)?.distance ?? 0,
							type: "water",
							athleteId: athletes[athlete].id,
							boatId: boats.find((boat) => boat.name === crew.boat)?.id,
							workoutId: event.workout && workoutIds[event.workout],
						}),
					),
				),
			});
		}

		await db.activity.createMany({
			data: trainingHistory(
				today,
				athletes.map((athlete) => athlete.id),
				boats.map((boat) => boat.id),
				ergs.map((erg) => erg.id),
				workoutIds,
			),
		});

		const strokedPieces = await db.activity.findMany({
			where: { conceptTwoData: { path: ["stroke_data"], equals: true } },
			select: { id: true, conceptTwoData: true },
		});
		await db.activity_strokes.createMany({
			data: strokedPieces.map((piece) => ({
				activityId: piece.id,
				strokes: strokesForPiece(
					concept2ActivitySchema.parse(piece.conceptTwoData),
				),
			})),
		});

		for (const chat of CHATS) {
			await db.channel.create({
				data: {
					...(chat.group
						? { kind: "group", groupId: groupIds[chat.group] }
						: { id: EVERYONE_CHANNEL_ID, kind: "everyone" }),
					messages: {
						create: chat.messages.map((message) => ({
							authorUserId: ATHLETES[message.author].userId,
							text: message.text,
							createdAt: new Date(Date.now() - message.minutesAgo * 60 * 1000),
						})),
					},
				},
			});
		}
	} finally {
		await db.$disconnect();
	}
}

/**
 * Eight weeks of sessions for every athlete: a steady erg and a row on the
 * water each week, everyone's 2K and 6K tests, and one 2000 m interval session
 * that must not count as a 2K test.
 */
function trainingHistory(
	today: Date,
	athleteIds: string[],
	boatIds: string[],
	ergIds: string[],
	workoutIds: Record<string, string>,
): Prisma.activityCreateManyInput[] {
	let concept2ResultId = 900_000;

	const ergPiece = (
		athlete: number,
		daysFromToday: number,
		name: string,
		distance: number,
		elapsedSeconds: number,
		workoutType: string,
		workoutId?: string,
	): Prisma.activityCreateManyInput => {
		const startDate = new Date(today.getTime() + daysFromToday * DAY);
		concept2ResultId += 1;
		const strokeRate = distance === 10_000 ? 20 : 30;
		const wearsHeartRateBelt = athlete % 2 === 1;
		// A 6K test has totals only, as a result typed into the Logbook website does.
		const partCount = distance === 10_000 ? 5 : distance === 2000 ? 4 : 0;
		const parts = Array.from({ length: partCount }, (_, part) => ({
			type: "distance",
			distance: distance / partCount,
			time: (elapsedSeconds * 10) / partCount + [6, 2, -2, -6, 0][part],
			calories_total: Math.round((distance / partCount) * 0.07),
			stroke_rate: strokeRate + (part === partCount - 1 ? 2 : 0),
			heart_rate: wearsHeartRateBelt
				? {
						average: 150 + 6 * part,
						min: 144 + 6 * part,
						max: 156 + 6 * part,
						ending: 155 + 6 * part,
					}
				: { average: 0, min: 0, max: 0, ending: 0 },
		}));
		return {
			name,
			startDate,
			timezone: "America/Regina",
			workoutType: "distance",
			elapsedTime: elapsedSeconds * 1000,
			distance,
			type: "erg",
			athleteId: athleteIds[athlete],
			ergId: ergIds[athlete % ergIds.length],
			workoutId,
			conceptTwoId: BigInt(concept2ResultId),
			conceptTwoData: {
				id: concept2ResultId,
				user_id: 800_000 + athlete,
				date: startDate.toISOString().replace("T", " ").slice(0, 19),
				timezone: "America/Regina",
				date_utc: startDate.toISOString().replace("T", " ").slice(0, 19),
				distance,
				type: "rower",
				time: elapsedSeconds * 10,
				time_formatted: `${Math.floor(elapsedSeconds / 60)}:${String(elapsedSeconds % 60).padStart(2, "0")}.0`,
				workout_type: workoutType,
				source: "ErgData",
				weight_class: "H",
				verified: true,
				ranked: false,
				stroke_rate: strokeRate,
				drag_factor: 120,
				...(partCount > 0 && athlete < 2 && { stroke_data: true }),
				...(partCount > 0 && {
					calories_total: Math.round(distance * 0.07),
					stroke_count: Math.round((strokeRate * elapsedSeconds) / 60),
					workout:
						workoutType === "FixedDistanceInterval"
							? {
									intervals: parts.map((part) => ({
										...part,
										rest_time: 600,
									})),
								}
							: { splits: parts },
				}),
				// ErgData mostly uploads a result-level max of 0 and the real max per part.
				...(partCount > 0 &&
					wearsHeartRateBelt && {
						heart_rate: {
							average: 150 + 3 * (partCount - 1),
							min: 144,
							max: 0,
							ending: 149 + 6 * partCount,
							recovery: 120,
						},
					}),
				...(workoutType === "FixedDistanceInterval" && {
					rest_time: 2400,
					comments: "Held the rate through the last two.",
				}),
			},
		};
	};

	return ATHLETES.flatMap(({ splitSeconds }, athlete) => [
		...[8, 7, 6, 5, 4, 3, 2, 1].flatMap((weeksAgo) => [
			ergPiece(
				athlete,
				-7 * weeksAgo + (athlete % 3),
				"10K steady",
				10_000,
				20 * (splitSeconds + 18),
				"FixedDistanceSplits",
			),
			{
				name: "Morning row",
				startDate: new Date(
					today.getTime() + (-7 * weeksAgo + 3 + (athlete % 2)) * DAY,
				),
				timezone: "America/Regina",
				workoutType: "distance" as const,
				elapsedTime: (70 + athlete) * 60 * 1000,
				distance: 12_000,
				type: "water" as const,
				athleteId: athleteIds[athlete],
				boatId: boatIds[athlete % boatIds.length],
			},
		]),
		ergPiece(
			athlete,
			-42,
			"2K test",
			2000,
			4 * splitSeconds,
			"FixedDistanceSplits",
			workoutIds["2K test"],
		),
		ergPiece(
			athlete,
			-28,
			"6K test",
			6000,
			12 * (splitSeconds + 8),
			"FixedDistanceSplits",
			workoutIds["6K test"],
		),
		ergPiece(
			athlete,
			-7,
			"2K test",
			2000,
			4 * (splitSeconds - 1),
			"FixedDistanceSplits",
		),
		...(athlete === 1
			? [
					ergPiece(
						athlete,
						-14,
						"4 x 500m",
						2000,
						4 * (splitSeconds - 3),
						"FixedDistanceInterval",
					),
					ergPiece(
						athlete,
						-1,
						"2K test",
						2000,
						4 * (splitSeconds - 2),
						"FixedDistanceSplits",
					),
				]
			: []),
	]);
}

/**
 * The strokes ErgData would upload for a piece: splits count time and distance
 * on through the piece, intervals restart them and add the strokes rowed while
 * resting.
 */
function strokesForPiece({ workout }: Concept2Activity): Concept2Strokes {
	const restarts = workout?.intervals !== undefined;
	let elapsed = 0;
	let rowed = 0;
	return (workout?.intervals ?? workout?.splits ?? []).flatMap(
		(part, partIndex) => {
			if (restarts) {
				elapsed = 0;
				rowed = 0;
			}
			const time = part.time ?? 0;
			const distance = (part.distance ?? 0) * 10;
			const strokeRate = part.stroke_rate ?? 0;
			const pace = Math.round((time * 5000) / distance);
			const minHeartRate = Number(part.heart_rate?.min ?? 0);
			const maxHeartRate = Number(part.heart_rate?.max ?? 0);
			const count = Math.round((strokeRate * time) / 600);
			const work = Array.from({ length: count }, (_, stroke) => ({
				t: Math.round(elapsed + (time * (stroke + 1)) / count),
				d: Math.round(rowed + (distance * (stroke + 1)) / count),
				// The first strokes from a standing flywheel read slow.
				p:
					Math.round(
						pace *
							(((restarts || partIndex === 0) && [1.5, 1.15, 1.05][stroke]) ||
								1),
					) + Math.round(4 * Math.sin(stroke / 8)),
				spm: partIndex === 0 && stroke === 0 ? 0 : strokeRate,
				hr:
					maxHeartRate === 0
						? 0
						: Math.round(
								minHeartRate +
									((maxHeartRate - minHeartRate) * stroke) / (count - 1),
							),
			}));
			elapsed += time;
			rowed += distance;
			if (!restarts) return work;
			const restPace = Math.round(pace * 1.5);
			return [
				...work,
				...Array.from({ length: 6 }, (_, stroke) => ({
					t: time + Math.round((600 / 18) * (stroke + 1)),
					d:
						distance +
						Math.round(((600 / 18) * (stroke + 1) * 5000) / restPace),
					p: restPace,
					spm: 18,
					hr: maxHeartRate,
				})),
			];
		},
	);
}
