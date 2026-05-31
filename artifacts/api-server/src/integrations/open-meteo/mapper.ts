import type { OpenMeteoResponse } from "./types.js";

export function mapToContextSignal(data: OpenMeteoResponse, region: string) {
  const temp = data.current.temperature_2m;
  const humidity = data.current.relative_humidity_2m;
  const precip = data.current.precipitation;

  const season = getSeason(new Date());
  const heatIndex = temp > 28 ? (temp - 28) * 2 : 0;
  const coldIndex = temp < 18 ? (18 - temp) * 2 : 0;

  return [
    {
      source: "open-meteo",
      contextType: "climate_temperature",
      region,
      label: `Temperatura atual — ${region}`,
      value: temp,
      unit: "celsius",
    },
    {
      source: "open-meteo",
      contextType: "climate_humidity",
      region,
      label: `Umidade relativa — ${region}`,
      value: humidity,
      unit: "percent",
    },
    {
      source: "open-meteo",
      contextType: "climate_precipitation",
      region,
      label: `Precipitação — ${region}`,
      value: precip,
      unit: "mm",
    },
    {
      source: "open-meteo",
      contextType: "season_heat_index",
      region,
      label: `Índice de calor — ${season}`,
      value: heatIndex,
      unit: "score",
    },
    {
      source: "open-meteo",
      contextType: "season_cold_index",
      region,
      label: `Índice de frio — ${season}`,
      value: coldIndex,
      unit: "score",
    },
  ];
}

function getSeason(date: Date): string {
  const month = date.getMonth() + 1;
  if (month >= 12 || month <= 2) return "verao";
  if (month >= 3 && month <= 5) return "outono";
  if (month >= 6 && month <= 8) return "inverno";
  return "primavera";
}
