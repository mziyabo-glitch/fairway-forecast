import { formatCourseTime, parseZonedTimestamp } from "../daylight/eveningPractice.js?v=20261231-analytics-2";

export function roundClock(round) {
  return formatCourseTime(round.teeTime, {
    timeZone: round.timeZone, tzOffset: round.timezoneOffset ?? 0,
  });
}

export function applyRoundEdit(round, { date, tee, holes } = {}) {
  const day = date || round.date;
  const clock = tee || roundClock(round);
  let teeTime = round.teeTime;
  if (day !== round.date || clock !== roundClock(round)) {
    const local = day + "T" + clock;
    const zoned = parseZonedTimestamp(local, round.timeZone);
    teeTime = zoned ?? Date.parse(local + ":00Z") / 1000 - (round.timezoneOffset ?? 0);
  }
  return { date: day, teeTime, holes: holes === 9 ? 9 : 18 };
}
