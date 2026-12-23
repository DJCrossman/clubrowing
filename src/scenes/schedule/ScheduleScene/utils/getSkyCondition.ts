import {
	type Icon,
	IconCloud,
	IconCloudRain,
	IconCloudSnow,
	IconCloudStorm,
	IconMist,
	IconSun,
} from "@tabler/icons-react";

// What the sky looks like for a WMO weather code, as Open-Meteo reports it.
export function getSkyCondition(weatherCode: number): {
	label: string;
	Icon: Icon;
} {
	if (weatherCode >= 95) {
		return { label: "Thunderstorms", Icon: IconCloudStorm };
	}
	if (
		(weatherCode >= 71 && weatherCode <= 77) ||
		weatherCode === 85 ||
		weatherCode === 86
	) {
		return { label: "Snow", Icon: IconCloudSnow };
	}
	if (weatherCode >= 51) {
		return { label: "Rain", Icon: IconCloudRain };
	}
	if (weatherCode >= 45) {
		return { label: "Fog", Icon: IconMist };
	}
	if (weatherCode === 3) {
		return { label: "Cloudy", Icon: IconCloud };
	}
	if (weatherCode === 2) {
		return { label: "Partly cloudy", Icon: IconCloud };
	}
	if (weatherCode === 1) {
		return { label: "Mostly sunny", Icon: IconSun };
	}
	return { label: "Sunny", Icon: IconSun };
}
