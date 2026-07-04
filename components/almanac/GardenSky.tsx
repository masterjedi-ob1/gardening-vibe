import {
  Sunrise,
  Sunset,
  Droplets,
  Wind,
  Thermometer,
  CloudRain,
  Moon,
  Snowflake,
} from 'lucide-react';
import { getGardenWeather } from '@/lib/almanac/weather';
import { moonPhase } from '@/lib/almanac/moon';

function fmtTime(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** Server component — today's sky, soil, and moon in one glass card. */
export async function GardenSky() {
  const weather = await getGardenWeather();
  const moon = moonPhase();

  if (!weather) {
    return (
      <section aria-label="Garden sky" className="glass rounded-2xl shadow-ambient p-6">
        <p className="text-sm text-ink/50">
          The sky is quiet — weather readings will return shortly.
        </p>
      </section>
    );
  }

  const stats = [
    {
      icon: Thermometer,
      label: 'Soil 6 cm',
      value: weather.soil.tempF != null ? `${weather.soil.tempF}°F` : '—',
    },
    {
      icon: CloudRain,
      label: 'Rain chance',
      value: `${weather.today.precipProbPct}%`,
    },
    { icon: Droplets, label: 'Humidity', value: `${weather.current.humidityPct}%` },
    { icon: Wind, label: 'Wind', value: `${weather.current.windMph} mph` },
    { icon: Sunrise, label: 'Sunrise', value: fmtTime(weather.today.sunrise) },
    { icon: Sunset, label: 'Sunset', value: fmtTime(weather.today.sunset) },
  ];

  return (
    <section aria-label="Garden sky" className="glass rounded-2xl shadow-ambient p-6 md:p-8 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest">Garden sky</p>
          <p className="font-serif text-3xl text-forest-deep mt-1">
            {weather.current.tempF}°F
            <span className="text-lg text-ink/55 ml-2">
              {weather.current.conditionLabel}
            </span>
          </p>
          <p className="text-xs text-ink/50 mt-1">
            Today {weather.today.minF}–{weather.today.maxF}°F · Open-Meteo
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-zen-800 bg-zen-50/80 rounded-full px-3.5 py-2">
          <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          {moon.name}
        </div>
      </div>

      {weather.advice.frostRisk && (
        <p
          role="alert"
          className="flex items-center gap-2 text-sm font-semibold text-soil-800 bg-peach/60 rounded-xl px-4 py-3"
        >
          <Snowflake className="h-4 w-4 shrink-0" aria-hidden="true" />
          Frost risk tonight — tuck in the tender plants before dark.
        </p>
      )}

      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {stats.map(({ icon: Icon, label, value }) => (
          <div key={label} className="text-center">
            <Icon className="h-4 w-4 mx-auto text-zen-600" aria-hidden="true" />
            <p className="font-semibold text-sm text-ink mt-1.5">{value}</p>
            <p className="text-[11px] text-ink/45 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="divider-fade" />
      <p className="text-sm text-ink/65 leading-relaxed">
        <span className="font-serif italic text-zen-700">
          {weather.advice.wateringHint}
        </span>{' '}
        <span className="text-ink/45">· {moon.gardenNote}</span>
      </p>
    </section>
  );
}
