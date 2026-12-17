const IST_TIMEZONE = "Asia/Kolkata";

export const getTodayISTDateString = (): string => {
  return new Date().toLocaleDateString("en-CA", { timeZone: IST_TIMEZONE });
};

export const getISTMidnightRemainingMs = (): number => {
  const now = new Date();
  const nowISTString = now.toLocaleString("en-US", { timeZone: IST_TIMEZONE });
  const nowIST = new Date(nowISTString);

  const nextMidnightIST = new Date(nowIST);
  nextMidnightIST.setHours(24, 0, 0, 0);

  const diffMs = nextMidnightIST.getTime() - nowIST.getTime();
  return Math.max(1000, diffMs);
};

export const formatStandardStoryDate = (dateStr?: string, timestamp?: number): string => {
  try {
    if (dateStr && dateStr.includes("-")) {
      const [year, month, day] = dateStr.split("-").map(Number);
      if (year && month && day) {
        const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
        return new Intl.DateTimeFormat("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }).format(d);
      }
    }
    const target = timestamp ? new Date(timestamp) : new Date();
    return new Intl.DateTimeFormat("en-US", {
      timeZone: IST_TIMEZONE,
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(target);
  } catch {
    return dateStr || "Today";
  }
};
