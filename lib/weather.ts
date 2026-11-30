export interface WeatherEstimate {
  source: "forecast" | "historico";
  summary: string;
  tempMinC: number;
  tempMaxC: number;
  chanceOfRain: number;
  icon?: string;
}

// Monterrey en enero: templado de día, fresco por la noche, pocas lluvias.
const HISTORICAL_FALLBACK: WeatherEstimate = {
  source: "historico",
  summary: "Templado y seco (promedio histórico de enero en Monterrey)",
  tempMinC: 10,
  tempMaxC: 22,
  chanceOfRain: 15,
};

export async function getWeatherEstimate(city: string, dateISO: string): Promise<WeatherEstimate> {
  const apiKey = process.env.WEATHERAPI_KEY;
  if (!apiKey) return HISTORICAL_FALLBACK;

  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(city)}&dt=${dateISO}`,
      { next: { revalidate: 3600 } }
    );
    if (res.ok) {
      const data = await res.json();
      const day = data?.forecast?.forecastday?.[0]?.day;
      if (day) {
        return {
          source: "forecast",
          summary: day.condition?.text ?? "Clima estimado",
          tempMinC: Math.round(day.mintemp_c),
          tempMaxC: Math.round(day.maxtemp_c),
          chanceOfRain: day.daily_chance_of_rain ?? 0,
          icon: day.condition?.icon,
        };
      }
    }
  } catch {
    // La API solo cubre un rango de días hacia adelante; fuera de ese rango caemos al estimado histórico.
  }

  return HISTORICAL_FALLBACK;
}
