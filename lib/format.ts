const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function formatDateLabel(dateISO: string | null): string {
  if (!dateISO) return "";
  const [year, month, day] = dateISO.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  const dayName = DAYS[date.getUTCDay()];
  const capitalized = dayName.charAt(0).toUpperCase() + dayName.slice(1);
  return `${capitalized} ${day} de ${MONTHS[month - 1]} de ${year}`;
}

export function formatTimeLabel(time24: string | null): string {
  if (!time24) return "";
  const [hourStr, minuteStr] = time24.split(":");
  let hour = Number(hourStr);
  const minute = Number(minuteStr ?? 0);
  const suffix = hour >= 12 ? "de la tarde" : "de la mañana";
  if (hour === 0) hour = 12;
  else if (hour > 12) hour -= 12;
  const minuteLabel = minute > 0 ? `:${minuteStr.padStart(2, "0")}` : ":00";
  return `${hour}${minuteLabel} ${suffix}`;
}
