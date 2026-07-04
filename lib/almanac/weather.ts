// Garden weather via Open-Meteo (https://open-meteo.com) — open-source,
// keyless, free for non-commercial use. Server-only; results are cached for
// 30 minutes through Next's fetch cache.

export interface DayOutlook {
  date: string;
  minF: number;
  maxF: number;
  precipProbPct: number;
  precipSumIn: number;
}

export interface GardenWeather {
  current: {
    tempF: number;
    humidityPct: number;
    windMph: number;
    conditionLabel: string;
  };
  today: {
    minF: number;
    maxF: number;
    precipProbPct: number;
    precipSumIn: number;
    sunrise: string;
    sunset: string;
    et0: number;
  };
  soil: {
    tempF: number | null;
    moisture: number | null;
  };
  outlook: DayOutlook[];
  advice: {
    frostRisk: boolean;
    wateringHint: string;
  };
}

// Default garden location — Great Lakes (Cleveland area). Override via env.
const LAT = process.env.GARDEN_LAT ?? '41.50';
const LON = process.env.GARDEN_LON ?? '-81.70';
const TZ = process.env.GARDEN_TZ ?? 'America/New_York';

/** WMO weather interpretation codes → calm human labels. */
export function wmoLabel(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Gentle clouds';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Morning fog';
  if (code <= 57) return 'Light drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorm';
}

/**
 * Calm watering guidance from rain probability, expected rain, and reference
 * evapotranspiration (ET₀, mm — how much water the garden is losing to sun
 * and air). Pure so it's unit-testable.
 */
export function wateringHint(
  precipProbPct: number,
  precipSumIn: number,
  et0: number
): string {
  if (precipProbPct >= 60 || precipSumIn >= 0.3) {
    return 'The sky plans to do the watering today — let the rain tend the beds.';
  }
  if (et0 >= 5) {
    return 'A thirsty sun today — give the beds a slow, deep drink this evening.';
  }
  if (et0 >= 3) {
    return 'Moderate thirst — check the top two inches of soil before watering.';
  }
  return 'The garden is losing little water today — water only what feels dry.';
}

/** Frost risk when the overnight low approaches freezing. */
export function frostRisk(minF: number): boolean {
  return minF <= 36;
}

export async function getGardenWeather(): Promise<GardenWeather | null> {
  const params = new URLSearchParams({
    latitude: LAT,
    longitude: LON,
    current:
      'temperature_2m,precipitation,weather_code,wind_speed_10m,relative_humidity_2m',
    daily:
      'temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset,et0_fao_evapotranspiration',
    hourly: 'soil_temperature_6cm,soil_moisture_3_to_9cm',
    temperature_unit: 'fahrenheit',
    wind_speed_unit: 'mph',
    precipitation_unit: 'inch',
    timezone: TZ,
    forecast_days: '3',
  });

  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`,
      { next: { revalidate: 1800 } }
    );
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    const data = await res.json();

    const hourIdx = Math.min(
      new Date().getHours(),
      (data.hourly?.soil_temperature_6cm?.length ?? 1) - 1
    );

    const daily = data.daily;
    const outlook: DayOutlook[] = (daily?.time ?? []).map(
      (date: string, i: number) => ({
        date,
        minF: Math.round(daily.temperature_2m_min[i]),
        maxF: Math.round(daily.temperature_2m_max[i]),
        precipProbPct: daily.precipitation_probability_max[i] ?? 0,
        precipSumIn: daily.precipitation_sum[i] ?? 0,
      })
    );

    const today = outlook[0];
    // precipitation_unit=inch makes Open-Meteo report ET₀ in inches as well;
    // convert to mm since the watering thresholds are calibrated in mm.
    const et0 = (daily?.et0_fao_evapotranspiration?.[0] ?? 0) * 25.4;

    return {
      current: {
        tempF: Math.round(data.current.temperature_2m),
        humidityPct: data.current.relative_humidity_2m,
        windMph: Math.round(data.current.wind_speed_10m),
        conditionLabel: wmoLabel(data.current.weather_code),
      },
      today: {
        minF: today?.minF ?? 0,
        maxF: today?.maxF ?? 0,
        precipProbPct: today?.precipProbPct ?? 0,
        precipSumIn: today?.precipSumIn ?? 0,
        sunrise: daily?.sunrise?.[0] ?? '',
        sunset: daily?.sunset?.[0] ?? '',
        et0,
      },
      soil: {
        tempF:
          data.hourly?.soil_temperature_6cm?.[hourIdx] != null
            ? Math.round(data.hourly.soil_temperature_6cm[hourIdx])
            : null,
        moisture: data.hourly?.soil_moisture_3_to_9cm?.[hourIdx] ?? null,
      },
      outlook,
      advice: {
        frostRisk: frostRisk(today?.minF ?? 99),
        wateringHint: wateringHint(
          today?.precipProbPct ?? 0,
          today?.precipSumIn ?? 0,
          et0
        ),
      },
    };
  } catch (error) {
    console.error('Garden weather unavailable:', error);
    return null;
  }
}

/** Compact weather block for grounding the AI coach. */
export function formatWeatherContext(w: GardenWeather): string {
  const lines = [
    `Now: ${w.current.tempF}°F, ${w.current.conditionLabel.toLowerCase()}, ${w.current.humidityPct}% humidity, wind ${w.current.windMph} mph.`,
    `Today: ${w.today.minF}–${w.today.maxF}°F, rain chance ${w.today.precipProbPct}%, expected rain ${w.today.precipSumIn}", ET₀ ${w.today.et0.toFixed(1)} mm.`,
  ];
  if (w.soil.tempF != null) {
    lines.push(
      `Soil: ${w.soil.tempF}°F at 6 cm${w.soil.moisture != null ? `, moisture ${(w.soil.moisture * 100).toFixed(0)}%` : ''}.`
    );
  }
  const later = w.outlook.slice(1);
  if (later.length) {
    lines.push(
      'Outlook: ' +
        later
          .map(
            (d) =>
              `${d.date.slice(5)}: ${d.minF}–${d.maxF}°F, rain ${d.precipProbPct}%`
          )
          .join(' · ')
    );
  }
  if (w.advice.frostRisk) lines.push('FROST RISK tonight — advise covering tender plants.');
  return lines.join('\n');
}
