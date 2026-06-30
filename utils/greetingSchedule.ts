// utils/greetingSchedule.ts
export type GreetingDef = {
  id: string;
  startDate: string; // inclusive, "YYYY-MM-DD"
  endDate: string;   // inclusive, "YYYY-MM-DD"
  asset: any;        // require(...) of the image
  durationSeconds?: number; // how long to show; default 3
};

const greetings: GreetingDef[] = [
  {
    id: "new-year-2026",
    startDate: "2025-12-31",
    endDate: "2026-01-01",
    asset: require("../assets/greetings/new-year.jpg"),
    durationSeconds: 5,
  },
  {
    id: "diwali-2025",
    startDate: "2025-10-20",
    endDate: "2025-10-21",
    asset: require("../assets/greetings/diwali.jpg"),
    durationSeconds: 5,
  },
];

const toYMD = (d: Date) => {
  const y = d.getFullYear();
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const getGreetingForToday = (): GreetingDef | null => {
  const today = toYMD(new Date()); // local date in device timezone (Asia/Kolkata for you)
  for (const g of greetings) {
    if (today >= g.startDate && today <= g.endDate) return g;
  }
  return null;
};
