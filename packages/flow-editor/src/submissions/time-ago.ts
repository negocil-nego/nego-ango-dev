const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

const format = new Intl.RelativeTimeFormat("pt", { numeric: "auto", style: "short" });

/** Há quanto tempo foi, por exemplo "há 3 min". */
export function timeAgo(value: string, now = Date.now()) {
  // Nunca no futuro, mesmo que o relógio do computador esteja atrasado.
  const seconds = Math.max(0, (now - new Date(value).getTime()) / 1000);
  const [unit, size] = units.find(([, length]) => seconds >= length) ?? [];
  return unit && size ? format.format(-Math.floor(seconds / size), unit) : "agora mesmo";
}
