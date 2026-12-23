import { z } from "zod";
import { envVars } from "@/lib/env";
import { createLogger } from "@/lib/logger";

const WASCANA_LAKE = { latitude: "50.432", longitude: "-104.590" };

const logger = createLogger("weather.service");

// Open-Meteo leaves an hour's value null when a model has none; such an hour is dropped.
const forecastSchema = z
	.object({
		hourly: z.object({
			time: z.array(z.number()),
			temperature_2m: z.array(z.number().nullable()),
			weather_code: z.array(z.number().nullable()),
			wind_speed_10m: z.array(z.number().nullable()),
			wind_gusts_10m: z.array(z.number().nullable()),
			wind_direction_10m: z.array(z.number().nullable()),
			precipitation_probability: z.array(z.number().nullable()),
		}),
	})
	.transform(({ hourly }) =>
		hourly.time.flatMap((time, index) => {
			const temperature = hourly.temperature_2m[index];
			const weatherCode = hourly.weather_code[index];
			const windSpeed = hourly.wind_speed_10m[index];
			const windGusts = hourly.wind_gusts_10m[index];
			const windDirection = hourly.wind_direction_10m[index];
			const precipitationProbability = hourly.precipitation_probability[index];
			if (
				temperature == null ||
				weatherCode == null ||
				windSpeed == null ||
				windGusts == null ||
				windDirection == null ||
				precipitationProbability == null
			) {
				return [];
			}
			return [
				{
					time: new Date(time * 1000),
					temperature,
					weatherCode,
					windSpeed,
					windGusts,
					windDirection,
					precipitationProbability,
				},
			];
		}),
	);

export type WeatherHour = z.infer<typeof forecastSchema>[number];

export type WeatherService = {
	getForecast: () => Promise<WeatherHour[] | null>;
};

export function createWeatherService(): WeatherService {
	return {
		getForecast: async () => {
			try {
				const response = await fetch(
					`${envVars.OPEN_METEO_URL}/v1/forecast?${new URLSearchParams({
						...WASCANA_LAKE,
						hourly:
							"temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation_probability",
						wind_speed_unit: "kmh",
						timezone: "UTC",
						timeformat: "unixtime",
						forecast_days: "9",
					})}`,
					{ next: { revalidate: 1800 } },
				);
				if (!response.ok) {
					logger.error("Failed to fetch the forecast", {
						status: response.status,
						body: await response.text(),
					});
					return null;
				}
				const parsed = forecastSchema.safeParse(await response.json());
				if (!parsed.success) {
					logger.error("Unexpected forecast", { error: parsed.error.message });
					return null;
				}
				return parsed.data;
			} catch (error) {
				logger.error("Failed to fetch the forecast", {
					error: error instanceof Error ? error.message : String(error),
				});
				return null;
			}
		},
	};
}
