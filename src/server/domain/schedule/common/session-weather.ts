import type { WeatherHour } from "@/server/services/weather-service";

const HOUR_MS = 60 * 60 * 1000;
// Club rule: off the water from 35 km/h sustained wind or 50 km/h gusts.
const HIGH_WIND_KMH = 35;
const HIGH_GUSTS_KMH = 50;
// WMO weather codes 95–99 are thunderstorms.
const THUNDERSTORM_CODE = 95;
const THUNDER_BEFORE_START_MS = HOUR_MS;
const SESSION_LENGTH_WITHOUT_END_MS = HOUR_MS;
const FORECAST_LEAD_MS = 7 * 24 * HOUR_MS;

export type SessionWeatherHour = {
	time: string;
	temperature: number;
	weatherCode: number;
	windSpeed: number;
	windGusts: number;
	isThunderstorm: boolean;
	isHighWind: boolean;
};

export type SessionWeather =
	| { status: "later"; availableFrom: string }
	| {
			status: "forecast";
			temperature: number;
			weatherCode: number;
			windSpeed: number;
			windGusts: number;
			windDirection: number;
			precipitationProbability: number;
			isThunderstorm: boolean;
			isHighWind: boolean;
			thunderstormHours: { start: string; end: string } | null;
			hours: SessionWeatherHour[];
	  };

export function getSessionWeather({
	startAt,
	endAt,
	hours,
	now,
}: {
	startAt: string;
	endAt: string | null;
	hours: WeatherHour[];
	now: Date;
}): SessionWeather | null {
	const start = new Date(startAt).getTime();
	const end = new Date(
		endAt ?? start + SESSION_LENGTH_WITHOUT_END_MS,
	).getTime();
	if (end <= now.getTime()) {
		return null;
	}
	if (now.getTime() < start - FORECAST_LEAD_MS) {
		return {
			status: "later",
			availableFrom: new Date(start - FORECAST_LEAD_MS).toISOString(),
		};
	}
	const firstHour = Math.floor(start / HOUR_MS) * HOUR_MS;
	const sessionHours = hours.filter(
		({ time }) => time.getTime() >= firstHour && time.getTime() < end,
	);
	const [first] = sessionHours;
	if (!first) {
		return null;
	}
	const thunderWatch = hours.filter(
		({ time }) =>
			time.getTime() >= firstHour - THUNDER_BEFORE_START_MS &&
			time.getTime() < end,
	);
	const thunderstormHours = thunderWatch.filter(isThunderstormHour);
	const isThunderstorm = thunderstormHours.length > 0;
	return {
		status: "forecast",
		temperature: first.temperature,
		weatherCode: first.weatherCode,
		windSpeed: first.windSpeed,
		windGusts: first.windGusts,
		windDirection: first.windDirection,
		precipitationProbability: first.precipitationProbability,
		isThunderstorm,
		isHighWind: sessionHours.some(isHighWindHour),
		thunderstormHours: findThunderstormSpan(thunderstormHours),
		hours: (isThunderstorm ? thunderWatch : sessionHours).map((hour) => ({
			time: hour.time.toISOString(),
			temperature: hour.temperature,
			weatherCode: hour.weatherCode,
			windSpeed: hour.windSpeed,
			windGusts: hour.windGusts,
			isThunderstorm: isThunderstormHour(hour),
			isHighWind: isHighWindHour(hour),
		})),
	};
}

function isThunderstormHour({ weatherCode }: WeatherHour) {
	return weatherCode >= THUNDERSTORM_CODE;
}

function isHighWindHour({ windSpeed, windGusts }: WeatherHour) {
	return windSpeed >= HIGH_WIND_KMH || windGusts >= HIGH_GUSTS_KMH;
}

function findThunderstormSpan(thunderstormHours: WeatherHour[]) {
	const first = thunderstormHours.at(0);
	const last = thunderstormHours.at(-1);
	if (!first || !last) {
		return null;
	}
	return {
		start: first.time.toISOString(),
		end: new Date(last.time.getTime() + HOUR_MS).toISOString(),
	};
}
