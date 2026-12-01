import type { WeeklyHours } from "./schema";

const day = (...ranges: [string, string][]) => ranges.map(([from, to]) => ({ from, to }));

export const HOURS_PRESETS: { id: string; label: string; hours: WeeklyHours }[] = [
  {
    id: "pranzo-cena",
    label: "Pranzo e cena, chiuso il lunedì",
    hours: {
      mon: [],
      tue: day(["12:30", "14:30"], ["19:00", "22:30"]),
      wed: day(["12:30", "14:30"], ["19:00", "22:30"]),
      thu: day(["12:30", "14:30"], ["19:00", "22:30"]),
      fri: day(["12:30", "14:30"], ["19:00", "23:00"]),
      sat: day(["12:30", "15:00"], ["19:00", "23:00"]),
      sun: day(["12:30", "15:00"]),
    },
  },
  {
    id: "sera",
    label: "Solo sera, fino a tardi",
    hours: {
      mon: [],
      tue: day(["18:00", "00:30"]),
      wed: day(["18:00", "00:30"]),
      thu: day(["18:00", "01:00"]),
      fri: day(["18:00", "02:00"]),
      sat: day(["18:00", "02:00"]),
      sun: day(["18:00", "00:00"]),
    },
  },
  {
    id: "negozio",
    label: "Negozio: mattina e pomeriggio",
    hours: {
      mon: day(["15:30", "19:30"]),
      tue: day(["09:30", "13:00"], ["15:30", "19:30"]),
      wed: day(["09:30", "13:00"], ["15:30", "19:30"]),
      thu: day(["09:30", "13:00"], ["15:30", "19:30"]),
      fri: day(["09:30", "13:00"], ["15:30", "19:30"]),
      sat: day(["09:30", "13:00"], ["15:30", "19:30"]),
      sun: [],
    },
  },
  {
    id: "continuato",
    label: "Orario continuato",
    hours: {
      mon: day(["09:00", "19:30"]),
      tue: day(["09:00", "19:30"]),
      wed: day(["09:00", "19:30"]),
      thu: day(["09:00", "19:30"]),
      fri: day(["09:00", "19:30"]),
      sat: day(["09:00", "19:30"]),
      sun: [],
    },
  },
];

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}
