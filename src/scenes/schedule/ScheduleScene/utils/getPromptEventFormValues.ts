import type { ParsedPromptEvent } from "@/app/api/v1/events/parse-prompt/route";
import type { ParseDescriptionResult } from "@/app/api/v1/workouts/parse-description/route";
import type { EventFormInput } from "@/schemas";
import { getNewEventFormValues } from "./getEventFormValues";

export function getPromptEventFormValues({
	event,
	parsedWorkout,
	emptySessionStartTimes = [],
}: {
	event: ParsedPromptEvent;
	parsedWorkout?: ParseDescriptionResult;
	emptySessionStartTimes?: string[];
}): EventFormInput {
	const defaults = getNewEventFormValues(event.date);
	const sessionStartTime = findSessionStartTime({
		event,
		emptySessionStartTimes,
	});
	const allDay = event.allDay && !event.startTime && !sessionStartTime;
	const startTime = allDay
		? ""
		: (event.startTime ?? sessionStartTime ?? defaults.startTime);
	const endTime =
		allDay || !event.endTime || event.endTime <= startTime ? "" : event.endTime;
	return {
		...defaults,
		type: event.type,
		title: event.title,
		allDay,
		startTime,
		endTime,
		location: event.location ?? "",
		volunteerSpots:
			event.type === "volunteer" ? (event.volunteerSpots ?? 1) : null,
		hasWorkout: event.type === "training" && !!event.workout,
		workout: event.workout
			? {
					...defaults.workout,
					...event.workout,
					workoutType: parsedWorkout ? getWorkoutType(parsedWorkout) : "other",
					elapsedTime: parsedWorkout?.elapsedTime ?? null,
					distance: parsedWorkout?.distance ?? null,
					intervalCount: parsedWorkout?.intervalCount ?? 1,
					fragments: parsedWorkout?.fragments ?? [],
				}
			: defaults.workout,
	};
}

// A time or distance workout the model couldn't measure would fail the form's
// validation, so it falls back to "other" rather than dropping the event.
function getWorkoutType({
	workoutType,
	elapsedTime,
	distance,
}: ParseDescriptionResult): EventFormInput["workout"]["workoutType"] {
	if (workoutType === "time" && !elapsedTime) return "other";
	if (workoutType === "distance" && !distance) return "other";
	return workoutType;
}

// A session written without a time fills the day's one empty training session.
function findSessionStartTime({
	event,
	emptySessionStartTimes,
}: {
	event: ParsedPromptEvent;
	emptySessionStartTimes: string[];
}): string | undefined {
	if (event.type !== "training" || emptySessionStartTimes.length !== 1) {
		return undefined;
	}
	return emptySessionStartTimes[0];
}
