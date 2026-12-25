import { useMemo, useState } from "react";
import {
  getHolidayDateForYear,
  getHolidayDaysOff,
  getHolidaysByRegion,
} from "@/lib/holidays";
import type { AppRegion, Holiday } from "@/lib/holidays";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

interface HolidayCalendarProps {
  year: number;
  onYearChange: (year: number) => void;
  onHolidaySelect: (holiday: Holiday) => void;
  currentHolidayId?: string;
  region?: AppRegion;
}

export function HolidayCalendar({
  year,
  onYearChange,
  onHolidaySelect,
  currentHolidayId,
  region = "all",
}: HolidayCalendarProps) {
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);
  const holidaysByMonth = useMemo(() => {
    const grouped: Holiday[][] = Array.from({ length: 12 }, () => []);
    for (const holiday of getHolidaysByRegion(region, year)) {
      grouped[getHolidayDateForYear(holiday, year).getMonth()].push(holiday);
    }
    return grouped;
  }, [region, year]);

  return (
    <div className="w-full rounded-lg border border-border bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-foreground">Holiday Calendar</h2>
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => onYearChange(year - 1)} aria-label="Previous year" className="studio-focus rounded border px-3 py-1">&lsaquo;</button>
          <span aria-live="polite" className="font-semibold">{year}</span>
          <button type="button" onClick={() => onYearChange(year + 1)} aria-label="Next year" className="studio-focus rounded border px-3 py-1">&rsaquo;</button>
        </div>
      </div>
      <p className="mb-6 text-sm text-muted-foreground">Occasion dates guide greetings. Days off shown are typical US federal holidays, including Columbus Day, and UK bank holidays such as Scotland’s 2 January and St Andrew’s Day and Northern Ireland’s Battle of the Boyne. Local rules and exceptional holidays can differ. Canadian days off vary by province and employer.</p>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {MONTH_NAMES.map((month, monthIndex) => {
          const monthHolidays = holidaysByMonth[monthIndex];
          const isExpanded = expandedMonth === monthIndex;

          return (
            <div
              key={month}
              className="overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-md"
            >
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`holiday-month-${monthIndex}`}
                onClick={() =>
                  setExpandedMonth(isExpanded ? null : monthIndex)
                }
                className="studio-focus flex w-full items-center justify-between bg-secondary p-4 transition-colors hover:bg-secondary/80"
              >
                <span className="font-semibold text-card-foreground">
                  {month}
                </span>
                <span className="text-sm text-muted-foreground">
                  {monthHolidays.length}{" "}
                  {monthHolidays.length === 1 ? "holiday" : "holidays"}
                </span>
              </button>

              {isExpanded && monthHolidays.length > 0 && (
                <div id={`holiday-month-${monthIndex}`} className="space-y-3 bg-card p-4">
                  {monthHolidays.map(holiday => (
                    <button
                      key={holiday.id}
                      type="button"
                      aria-pressed={currentHolidayId === holiday.id}
                      onClick={() => onHolidaySelect(holiday)}
                      className={`studio-focus w-full rounded-md p-3 text-left transition-all ${
                        currentHolidayId === holiday.id
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted text-foreground hover:bg-muted/80 hover:shadow-sm"
                      }`}
                    >
                      <div className="font-medium">{holiday.name}</div>
                      <div className="text-sm opacity-75">
                        Occasion: {getHolidayDateForYear(holiday, year).toLocaleDateString(
                          "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )}
                      </div>
                      {holiday.id === "summer-bank-holiday" && <div className="text-xs opacity-75">Occasion above: England, Wales and Northern Ireland</div>}
                      {holiday.id === "second-january" && <div className="text-xs opacity-75">Scotland bank holiday</div>}
                      {holiday.id === "st-andrews" && <div className="text-xs opacity-75">Scotland bank holiday</div>}
                      {holiday.id === "battle-of-the-boyne" && <div className="text-xs opacity-75">Northern Ireland bank holiday</div>}
                      {getHolidayDaysOff(holiday, year, region).map(day => (
                        <div key={day.label} className="mt-1 text-xs opacity-75">
                          {day.label}: {day.date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                        </div>
                      ))}
                      {holiday.id === "easter-monday" && <div className="mt-1 text-xs opacity-75">Not a bank holiday in Scotland</div>}
                    </button>
                  ))}
                </div>
              )}

              {isExpanded && monthHolidays.length === 0 && (
                <div id={`holiday-month-${monthIndex}`} className="p-4 text-center text-sm text-muted-foreground">
                  No holidays this month
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
