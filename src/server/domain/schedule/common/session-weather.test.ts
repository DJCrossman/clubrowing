import { describe, expect, it } from "vitest";
import type { WeatherHour } from "@/server/services/weather-service";
import { getSessionWeather } from "./session-weather";

const NOW = new Date("2026-05-20T12:00:00.000Z");

const CALM = {
	temperature: 12,
	weatherCode: 0,
	windSpeed: 9,
	windGusts: 17,
	windDirection: 225,
	precipitationProbability: 0,
};

// Hourly from 10:00 UTC on May 22 (4 AM in Regina) until 18:00 UTC.
const calmDay: WeatherHour[] = Array.from({ length: 8 }, (_, index) => ({
	...CALM,
	time: new Date(Date.UTC(2026, 4, 22, 10 + index)),
}));

describe("getSessionWeather", () => {
	it("forecasts a calm session from its first hour", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: "2026-05-22T13:30:00.000Z",
			hours: calmDay,
			now: NOW,
		});
		expect(weather).toEqual({
			status: "forecast",
			...CALM,
			isThunderstorm: false,
			isHighWind: false,
			thunderstormHours: null,
			hours: [
				{
					time: "2026-05-22T12:00:00.000Z",
					temperature: 12,
					weatherCode: 0,
					windSpeed: 9,
					windGusts: 17,
					isThunderstorm: false,
					isHighWind: false,
				},
				{
					time: "2026-05-22T13:00:00.000Z",
					temperature: 12,
					weatherCode: 0,
					windSpeed: 9,
					windGusts: 17,
					isThunderstorm: false,
					isHighWind: false,
				},
			],
		});
	});

	it("flags high wind at 35 km/h sustained", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: "2026-05-22T14:00:00.000Z",
			hours: calmDayWith({ time: "2026-05-22T13:00:00.000Z", windSpeed: 35 }),
			now: NOW,
		});
		expect(weather).toMatchObject({ status: "forecast", isHighWind: true });
	});

	it("flags high wind at 50 km/h gusts", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: "2026-05-22T14:00:00.000Z",
			hours: calmDayWith({ time: "2026-05-22T12:00:00.000Z", windGusts: 50 }),
			now: NOW,
		});
		expect(weather).toMatchObject({ status: "forecast", isHighWind: true });
	});

	it("does not flag wind just under both limits", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: "2026-05-22T14:00:00.000Z",
			hours: calmDayWith({
				time: "2026-05-22T12:00:00.000Z",
				windSpeed: 34.9,
				windGusts: 49.9,
			}),
			now: NOW,
		});
		expect(weather).toMatchObject({ status: "forecast", isHighWind: false });
	});

	it("flags thunder in the hour before the start and lists that hour", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: "2026-05-22T13:30:00.000Z",
			hours: calmDayWith({ time: "2026-05-22T11:00:00.000Z", weatherCode: 95 }),
			now: NOW,
		});
		expect(weather).toMatchObject({
			status: "forecast",
			weatherCode: 0,
			isThunderstorm: true,
			thunderstormHours: {
				start: "2026-05-22T11:00:00.000Z",
				end: "2026-05-22T12:00:00.000Z",
			},
		});
		expect(
			weather?.status === "forecast" &&
				weather.hours.map(({ time, isThunderstorm }) => [time, isThunderstorm]),
		).toEqual([
			["2026-05-22T11:00:00.000Z", true],
			["2026-05-22T12:00:00.000Z", false],
			["2026-05-22T13:00:00.000Z", false],
		]);
	});

	it("does not flag thunder after the end", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: "2026-05-22T13:30:00.000Z",
			hours: calmDayWith({ time: "2026-05-22T14:00:00.000Z", weatherCode: 99 }),
			now: NOW,
		});
		expect(weather).toMatchObject({
			status: "forecast",
			isThunderstorm: false,
			thunderstormHours: null,
		});
	});

	it("counts a session with no end as one hour long", () => {
		const weather = getSessionWeather({
			startAt: "2026-05-22T12:00:00.000Z",
			endAt: null,
			hours: calmDayWith({
				time: "2026-05-22T13:00:00.000Z",
				weatherCode: 95,
				windSpeed: 40,
			}),
			now: NOW,
		});
		expect(weather).toMatchObject({
			status: "forecast",
			isThunderstorm: false,
			isHighWind: false,
			hours: [{ time: "2026-05-22T12:00:00.000Z" }],
		});
	});

	it("says when the forecast shows up for a session more than 7 days out", () => {
		expect(
			getSessionWeather({
				startAt: "2026-05-28T12:00:00.000Z",
				endAt: "2026-05-28T13:30:00.000Z",
				hours: calmDay,
				now: NOW,
			}),
		).toEqual({ status: "later", availableFrom: "2026-05-21T12:00:00.000Z" });
	});

	it("leaves out a session that has ended", () => {
		expect(
			getSessionWeather({
				startAt: "2026-05-20T10:00:00.000Z",
				endAt: "2026-05-20T11:30:00.000Z",
				hours: calmDay,
				now: NOW,
			}),
		).toBeNull();
	});
});

function calmDayWith({
	time,
	...conditions
}: { time: string } & Partial<Omit<WeatherHour, "time">>) {
	return calmDay.map((hour) =>
		hour.time.toISOString() === time ? { ...hour, ...conditions } : hour,
	);
}
