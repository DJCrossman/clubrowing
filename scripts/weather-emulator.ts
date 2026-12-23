#!/usr/bin/env bun

/**
 * Stand-in for Open-Meteo on a dummy instance, so the e2e suite sees the same
 * weather every time and nothing reaches the internet. Serves /v1/forecast,
 * the only endpoint src/server/services/weather-service.ts calls, at
 * OPEN_METEO_URL. Started by docker/dev-entrypoint.sh in the app container.
 */

import { DateTime } from "luxon";

const CLUB_TIMEZONE = "America/Regina";
const FORECAST_DAYS = 9;

// e2e/recordings/weather.spec.ts creates sessions at 06:00 in 2 and 3 days, inside these mornings.
const THUNDERSTORM = {
	weatherCode: 95,
	temperature: 17,
	windSpeed: 20,
	windGusts: 41,
	windDirection: 180,
	precipitationProbability: 70,
};
const HIGH_WIND = {
	weatherCode: 2,
	temperature: 9,
	windSpeed: 38,
	windGusts: 56,
	windDirection: 315,
	precipitationProbability: 10,
};
const CLEAR = {
	weatherCode: 0,
	temperature: 12,
	windSpeed: 9,
	windGusts: 17,
	windDirection: 225,
	precipitationProbability: 0,
};

const baseUrl = process.env.OPEN_METEO_URL;
if (!baseUrl) {
	console.error("❌ OPEN_METEO_URL is not set.");
	process.exit(1);
}
const { port } = new URL(baseUrl);

Bun.serve({
	// Loopback only: the app in this container is the one caller.
	hostname: "127.0.0.1",
	port: Number(port),
	fetch: (request) => {
		const url = new URL(request.url);
		if (request.method !== "GET" || url.pathname !== "/v1/forecast") {
			return Response.json(
				{
					error: true,
					reason: "The Open-Meteo emulator only answers GET /v1/forecast.",
				},
				{ status: 404 },
			);
		}
		const today = DateTime.now().setZone(CLUB_TIMEZONE).startOf("day");
		const firstHour = DateTime.utc().startOf("day");
		const times = Array.from({ length: FORECAST_DAYS * 24 }, (_, index) =>
			firstHour.plus({ hours: index }),
		);
		const hours = times.map((time) => {
			const local = time.setZone(CLUB_TIMEZONE);
			const isEarlyMorning = local.hour >= 5 && local.hour < 9;
			if (isEarlyMorning && local.hasSame(today.plus({ days: 2 }), "day")) {
				return THUNDERSTORM;
			}
			if (isEarlyMorning && local.hasSame(today.plus({ days: 3 }), "day")) {
				return HIGH_WIND;
			}
			return CLEAR;
		});
		return Response.json({
			latitude: Number(url.searchParams.get("latitude")),
			longitude: Number(url.searchParams.get("longitude")),
			utc_offset_seconds: 0,
			timezone: "GMT",
			timezone_abbreviation: "GMT",
			hourly_units: {
				time: "unixtime",
				temperature_2m: "°C",
				weather_code: "wmo code",
				wind_speed_10m: "km/h",
				wind_gusts_10m: "km/h",
				wind_direction_10m: "°",
				precipitation_probability: "%",
			},
			hourly: {
				time: times.map((time) => time.toUnixInteger()),
				temperature_2m: hours.map(({ temperature }) => temperature),
				weather_code: hours.map(({ weatherCode }) => weatherCode),
				wind_speed_10m: hours.map(({ windSpeed }) => windSpeed),
				wind_gusts_10m: hours.map(({ windGusts }) => windGusts),
				wind_direction_10m: hours.map(({ windDirection }) => windDirection),
				precipitation_probability: hours.map(
					({ precipitationProbability }) => precipitationProbability,
				),
			},
		});
	},
});
console.log(`▶ Open-Meteo emulator on ${baseUrl}`);
