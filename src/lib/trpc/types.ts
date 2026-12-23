import type { inferRouterInputs, inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/server/infra/routes";

export type RouterInputs = inferRouterInputs<AppRouter>;
export type RouterOutputs = inferRouterOutputs<AppRouter>;

export type Athlete = NonNullable<RouterOutputs["athletes"]["getAthleteById"]>;
export type Athletes = RouterOutputs["athletes"]["getAthletes"]["data"];
export type AthletesResult = RouterOutputs["athletes"]["getAthletes"];

export type Activity = NonNullable<
	RouterOutputs["activities"]["getActivityById"]
>;
export type Activities = RouterOutputs["activities"]["getActivities"]["data"];
export type ActivitiesResult = RouterOutputs["activities"]["getActivities"];

export type Members = RouterOutputs["members"]["getMembers"]["data"];
export type Member = Members[number];
export type MembersResult = RouterOutputs["members"]["getMembers"];

export type Group = NonNullable<RouterOutputs["groups"]["getGroupById"]>;
export type Groups = RouterOutputs["groups"]["getGroups"]["data"];
export type GroupsResult = RouterOutputs["groups"]["getGroups"];
export type GroupMember = Group["members"][number];

export type Programs = RouterOutputs["programs"]["getPrograms"]["data"];

export type Boat = NonNullable<RouterOutputs["boats"]["getBoatById"]>;
export type Boats = RouterOutputs["boats"]["getBoats"]["data"];
export type BoatsResult = RouterOutputs["boats"]["getBoats"];

export type Erg = NonNullable<RouterOutputs["ergs"]["getErgById"]>;
export type Ergs = RouterOutputs["ergs"]["getErgs"]["data"];
export type ErgsResult = RouterOutputs["ergs"]["getErgs"];

export type Workout = NonNullable<RouterOutputs["workouts"]["getWorkoutById"]>;
export type Workouts = RouterOutputs["workouts"]["getWorkouts"]["data"];
export type WorkoutFragment = Workout["fragments"][number];

export type CurrentAthlete = RouterOutputs["users"]["getUserById"];

export type Analytics = RouterOutputs["analytics"]["getAnalytics"];
export type AnalyticMetrics = Analytics["analyticMetrics"];
export type MetersTimeSeries = Analytics["metersTimeSeries"];
export type Leaderboard = RouterOutputs["analytics"]["getLeaderboard"]["data"];

export type ScheduleWeek = RouterOutputs["schedule"]["getWeek"];
export type ScheduleDay = ScheduleWeek["days"][number];
export type ScheduleEvent = ScheduleDay["events"][number];
export type EventResponses = RouterOutputs["schedule"]["getResponses"];
export type EventResponsePerson = EventResponses["going"][number];
export type UpcomingSchedule = RouterOutputs["schedule"]["getUpcoming"];
export type SessionWeather =
	RouterOutputs["schedule"]["getSessionWeather"][string];

export type Crews = RouterOutputs["crews"]["getCrews"];
export type CrewBoat = Crews["boats"][number];
export type CrewSeat = CrewBoat["seats"][number];
export type CrewRower = Crews["notInBoat"][number];
export type CrewAvailableBoat = Crews["availableBoats"][number];
export type MyCrew = NonNullable<RouterOutputs["crews"]["getMyCrew"]>;
export type RowingPreferences = RouterOutputs["users"]["getRowingPreferences"];

export type ChatChannels = RouterOutputs["chat"]["getChannels"]["data"];
export type ChatChannel = ChatChannels[number];
export type ChatMessage = RouterOutputs["chat"]["getMessages"]["data"][number];
export type ChatThread = RouterOutputs["chat"]["getThread"];
export type ChatMembers = RouterOutputs["chat"]["getMembers"]["data"];
