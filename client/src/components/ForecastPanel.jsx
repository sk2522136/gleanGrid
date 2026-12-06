// client/src/components/ForecastPanel.jsx
import { Sun, CloudRain, Umbrella, CloudOff } from 'lucide-react';

export default function ForecastPanel({ weather, area }) {
  if (!weather?.available) {
    return (
      <aside className="rounded-[2rem] bg-[#0b2a3d] p-6 text-white plate">
        <p className="font-data text-xs uppercase tracking-[0.25em] text-[#0EA5E9]">
          7-day atmospheric forecast
        </p>
        <h3 className="mt-2 text-2xl font-semibold">{area}</h3>
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-white/5 p-4 text-sm text-white/75">
          <CloudOff className="h-5 w-5 text-[#0EA5E9]" />
          Forecast unavailable
        </div>
      </aside>
    );
  }

  return (
    <aside className="rounded-[2rem] bg-[#0b2a3d] p-6 text-white plate">
      <p className="font-data text-xs uppercase tracking-[0.25em] text-[#0EA5E9]">
        7-day atmospheric forecast
      </p>
      <h3 className="mt-2 text-2xl font-semibold">{weather.area || area}</h3>

      <ul className="mt-5 divide-y divide-white/10">
        {weather.days.map((d) => {
          const dayLabel = new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' });
          const Icon = d.rainChance >= 40 ? CloudRain : Sun;
          return (
            <li
              key={d.date}
              className="group grid grid-cols-[3rem_1.5rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-white/5"
            >
              <span className="font-data text-sm text-white/70">{dayLabel}</span>
              <Icon className="h-5 w-5 text-[#0EA5E9]" />
              <div className="flex items-center gap-2 font-data text-xs text-white/60">
                <Umbrella className="h-3 w-3" /> {d.rainChance ?? 0}% rain
              </div>
              <span className="font-data text-sm">
                {Math.round(d.tempMax)}° <span className="text-white/40">{Math.round(d.tempMin)}°</span>
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-5 border-t border-white/10 pt-4 font-data text-[11px] leading-relaxed text-white/50">
        Updated: {new Date(weather.fetchedAt).toLocaleString()}. {weather.limitations}
      </p>
    </aside>
  );
}