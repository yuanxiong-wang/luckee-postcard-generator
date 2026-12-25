import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  getCurrentOrNextHolidayOccurrence,
  getHolidayById,
  getHolidayDateString,
  getHolidayDaysOff,
  getHolidaysByRegion,
  getNextHoliday,
  getPreviousHoliday,
  holidays,
  type DateRule,
  type HolidayId,
} from "../client/src/lib/holidays.ts";
import {
  compositionFromQuery,
  parseCompositionSearch,
  serializeComposition,
} from "../client/src/lib/composition-url.ts";
import { detectRegion } from "../client/src/lib/detect-region.ts";

function dateFor(holidayId: HolidayId, year: number) {
  const holiday = getHolidayById(holidayId);
  assert(holiday, `Missing ${holidayId}`);
  return getHolidayDateString(holiday, year);
}

const expected2026: Record<HolidayId, string> = {
  "new-year": "01-01",
  "second-january": "01-02",
  "mlk-day": "01-19",
  valentines: "02-14",
  "family-day": "02-16",
  "presidents-day": "02-16",
  "st-patricks": "03-17",
  "good-friday": "04-03",
  easter: "04-05",
  "easter-monday": "04-06",
  "early-may-bank-holiday": "05-04",
  "victoria-day": "05-18",
  "memorial-day": "05-25",
  "spring-bank-holiday": "05-25",
  juneteenth: "06-19",
  "summer-solstice": "06-21",
  "canada-day": "07-01",
  "independence-day": "07-04",
  "battle-of-the-boyne": "07-12",
  "summer-bank-holiday": "08-31",
  "labor-day": "09-07",
  "labour-day": "09-07",
  "truth-and-reconciliation-day": "09-30",
  "canadian-thanksgiving": "10-12",
  "columbus-day": "10-12",
  halloween: "10-31",
  "guy-fawkes": "11-05",
  "remembrance-sunday": "11-08",
  "veterans-day": "11-11",
  "remembrance-day": "11-11",
  thanksgiving: "11-26",
  "st-andrews": "11-30",
  christmas: "12-25",
  "boxing-day": "12-26",
};

assert.equal(holidays.length, Object.keys(expected2026).length);

const seen = new Set<string>();
const artworks = new Set<string>();
for (const holiday of holidays) {
  assert.equal(
    seen.has(holiday.id),
    false,
    `Duplicate holiday id ${holiday.id}`
  );
  seen.add(holiday.id);
  assert.ok(holiday.artwork.startsWith("/holiday-backgrounds/"));
  assert.equal(
    artworks.has(holiday.artwork),
    false,
    `Shared artwork ${holiday.artwork}`
  );
  artworks.add(holiday.artwork);
  assert.ok(
    existsSync(`client/public${holiday.artwork}`),
    `Missing artwork file ${holiday.artwork}`
  );
  assert.ok(holiday.regions.length > 0, `${holiday.id} has no regions`);
  assert.ok(holiday.greetings.length > 0, `${holiday.id} has no greetings`);
  assert.equal(dateFor(holiday.id, 2026), expected2026[holiday.id]);
}

assert.equal(dateFor("easter", 2024), "03-31");
assert.equal(dateFor("easter", 2025), "04-20");
assert.equal(dateFor("easter", 2027), "03-28");
assert.equal(dateFor("good-friday", 2025), "04-18");
assert.equal(dateFor("easter-monday", 2025), "04-21");
assert.equal(dateFor("mlk-day", 2025), "01-20");
assert.equal(dateFor("victoria-day", 2025), "05-19");
assert.equal(dateFor("memorial-day", 2025), "05-26");
assert.equal(dateFor("early-may-bank-holiday", 2025), "05-05");
assert.equal(dateFor("spring-bank-holiday", 2025), "05-26");
assert.equal(dateFor("summer-bank-holiday", 2025), "08-25");
assert.equal(dateFor("remembrance-sunday", 2025), "11-09");
assert.equal(dateFor("labor-day", 2025), "09-01");
assert.equal(dateFor("labour-day", 2025), "09-01");
assert.equal(dateFor("canadian-thanksgiving", 2025), "10-13");
assert.equal(dateFor("thanksgiving", 2025), "11-27");

function dayOffDates(id: HolidayId, year: number, region: "US" | "UK" | "CA") {
  const holiday = getHolidayById(id);
  assert(holiday);
  return getHolidayDaysOff(holiday, year, region).map(({ date }) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
  );
}
assert.deepEqual(dayOffDates("new-year", 2022, "US"), ["2021-12-31"]);
assert.deepEqual(dayOffDates("independence-day", 2027, "US"), ["2027-07-05"]);
assert.deepEqual(dayOffDates("christmas", 2027, "UK"), ["2027-12-27"]);
assert.deepEqual(dayOffDates("boxing-day", 2027, "UK"), ["2027-12-28"]);
assert.deepEqual(dayOffDates("christmas", 2022, "UK"), ["2022-12-27"]);
assert.deepEqual(dayOffDates("boxing-day", 2022, "UK"), ["2022-12-26"]);
assert.deepEqual(dayOffDates("new-year", 2023, "UK"), ["2023-01-02", "2023-01-02"]);
assert.deepEqual(dayOffDates("second-january", 2023, "UK"), ["2023-01-03"]);
assert.deepEqual(dayOffDates("new-year", 2022, "UK"), ["2022-01-03", "2022-01-03"]);
assert.deepEqual(dayOffDates("second-january", 2022, "UK"), ["2022-01-04"]);
assert.deepEqual(dayOffDates("second-january", 2027, "UK"), ["2027-01-04"]);
assert.deepEqual(dayOffDates("new-year", 2028, "UK"), ["2028-01-03", "2028-01-03"]);
assert.deepEqual(dayOffDates("second-january", 2028, "UK"), ["2028-01-04"]);
assert.deepEqual(dayOffDates("boxing-day", 2026, "UK"), ["2026-12-28"]);
assert.deepEqual(dayOffDates("summer-bank-holiday", 2027, "UK"), ["2027-08-02", "2027-08-30"]);
assert.deepEqual(dayOffDates("christmas", 2027, "CA"), []);
assert.deepEqual(dayOffDates("valentines", 2027, "US"), []);
assert.deepEqual(dayOffDates("columbus-day", 2026, "US"), ["2026-10-12"]);
assert.deepEqual(dayOffDates("st-andrews", 2024, "UK"), ["2024-12-02"]);
assert.deepEqual(dayOffDates("st-andrews", 2025, "UK"), ["2025-12-01"]);
assert.deepEqual(dayOffDates("battle-of-the-boyne", 2025, "UK"), ["2025-07-14"]);
assert.deepEqual(dayOffDates("battle-of-the-boyne", 2026, "UK"), ["2026-07-13"]);

const kinds = new Set(holidays.map(holiday => holiday.date.kind));
const expectedKinds: DateRule["kind"][] = [
  "fixed",
  "nth-weekday",
  "last-weekday",
  "monday-on-or-before",
  "easter",
  "easter-offset",
];
for (const kind of expectedKinds) {
  assert.equal(kinds.has(kind), true, `No holiday uses DateRule ${kind}`);
}

assert.equal(
  getHolidaysByRegion("US").every(holiday =>
    (holiday.regions as readonly string[]).includes("US")
  ),
  true
);
assert.equal(
  getHolidaysByRegion("UK").some(holiday => holiday.id === "boxing-day"),
  true
);
assert.equal(
  getHolidaysByRegion("UK").some(holiday => holiday.id === "second-january"),
  true
);
assert.equal(
  getHolidaysByRegion("UK").some(holiday => holiday.id === "st-andrews"),
  true
);
assert.equal(
  getHolidaysByRegion("UK").some(holiday => holiday.id === "battle-of-the-boyne"),
  true
);
assert.equal(
  getHolidaysByRegion("US").some(holiday => holiday.id === "columbus-day"),
  true
);
assert.equal(
  getHolidaysByRegion("US").some(holiday => holiday.id === "second-january"),
  false
);
assert.equal(
  getHolidaysByRegion("UK").some(
    holiday => holiday.id === "early-may-bank-holiday"
  ),
  true
);
assert.equal(
  getHolidaysByRegion("UK").some(
    holiday => holiday.id === "remembrance-sunday"
  ),
  true
);
assert.equal(
  getHolidaysByRegion("US").some(holiday => holiday.id === "boxing-day"),
  false
);
assert.equal(
  getHolidaysByRegion("UK").some(holiday => holiday.id === "independence-day"),
  false
);

assert.equal(detectRegion("en-GB", "UTC"), "UK");
assert.equal(detectRegion("en-CA", "UTC"), "CA");
assert.equal(detectRegion("en-US", "UTC"), "US");
assert.equal(detectRegion("fr-FR", "Europe/London"), "UK");
assert.equal(detectRegion("fr-FR", "America/Toronto"), "CA");
assert.equal(detectRegion("fr-FR", "America/New_York"), "US");
assert.equal(detectRegion("pt-BR", "America/Sao_Paulo"), "all");
assert.equal(detectRegion("es-MX", "America/Mexico_City"), "all");
assert.equal(detectRegion("fr-FR", "Europe/Paris"), "all");

const holiday = getHolidayById("christmas");
assert(holiday);
const encoded = serializeComposition({
  layout: "classic",
  headline: "Grateful for Your Partnership",
  shortMessage: "Warm wishes from Luckee.",
  region: "UK",
  holiday,
  year: 2026,
  greeting: "Season's Brightest Wishes",
  backgroundStyle: "linen",
  fontStyle: "handwritten",
});
const parsed = parseCompositionSearch(encoded);
assert.equal(parsed.region, "UK");
assert.equal(parsed.holidayId, "christmas");
assert.equal(parsed.year, 2026);
assert.equal(parsed.greeting, "Season's Brightest Wishes");
assert.equal(parsed.backgroundStyle, "linen");
assert.equal(parsed.fontStyle, "handwritten");

const restored = compositionFromQuery(parsed, "all");
assert.equal(restored.holiday.id, "christmas");
assert.equal(restored.region, "UK");
assert.equal(restored.year, 2026);
assert.equal(restored.greeting, "Season's Brightest Wishes");

console.log(`Checked ${holidays.length} holidays across every DateRule.`);

const thanksgivingPhoto = compositionFromQuery(
  parseCompositionSearch("?h=thanksgiving&l=photo-message"),
  "US"
);
assert.equal(thanksgivingPhoto.headline, "Grateful for Your Partnership");
assert.equal(
  thanksgivingPhoto.shortMessage,
  "Thank you for trusting Luckee to be part of your team. Wishing you and yours a warm and joyful Thanksgiving."
);
const photoRoundTrip = compositionFromQuery(
  parseCompositionSearch(
    serializeComposition({
      ...thanksgivingPhoto,
      headline: "Thank you, A & B",
      shortMessage: "Your trust means so much.\nWarm wishes!",
    })
  ),
  "all"
);
assert.equal(photoRoundTrip.layout, "photo-message");
assert.equal(photoRoundTrip.headline, "Thank you, A & B");
assert.equal(
  photoRoundTrip.shortMessage,
  "Your trust means so much.\nWarm wishes!"
);
assert.equal(
  compositionFromQuery(parseCompositionSearch("?h=thanksgiving"), "US").layout,
  "classic"
);
assert.equal(
  parseCompositionSearch("?l=invalid&title=" + "x".repeat(100)).headline
    ?.length,
  70
);
assert.equal(
  parseCompositionSearch("?message=" + "x".repeat(300)).shortMessage?.length,
  220
);

const christmasPhoto = compositionFromQuery(
  parseCompositionSearch("?h=christmas&l=photo-message"),
  "US"
);
assert.equal(christmasPhoto.headline, "Warm Wishes This Christmas");
assert.equal(
  christmasPhoto.shortMessage,
  "Thank you for your trust and partnership this year. Wishing you and yours a joyful Christmas and a bright year ahead."
);
assert(existsSync("client/public/holiday-photos/christmas.webp"));
assert.deepEqual(
  compositionFromQuery(
    parseCompositionSearch(serializeComposition(christmasPhoto)),
    "US"
  ),
  christmasPhoto
);

const RealDate = Date;
function withDay(year: number, monthIndex: number, day: number, run: () => void) {
  class FakeDate extends RealDate {
    constructor(...args: ConstructorParameters<typeof Date>) {
      if (args.length === 0) super(year, monthIndex, day, 12, 0, 0);
      else super(...args);
    }
    static now() {
      return new FakeDate().getTime();
    }
  }
  globalThis.Date = FakeDate as DateConstructor;
  try {
    run();
  } finally {
    globalThis.Date = RealDate;
  }
}

withDay(2026, 11, 26, () => {
  assert.deepEqual(getCurrentOrNextHolidayOccurrence("US"), {
    holiday: getHolidayById("new-year"),
    year: 2027,
  });
  assert.equal(getCurrentOrNextHolidayOccurrence("UK").holiday.id, "boxing-day");
  assert.equal(getCurrentOrNextHolidayOccurrence("UK").year, 2026);
});
withDay(2026, 11, 27, () => {
  for (const region of ["US", "UK", "CA", "all"] as const) {
    const occurrence = getCurrentOrNextHolidayOccurrence(region);
    assert.equal(occurrence.holiday.id, "new-year");
    assert.equal(occurrence.year, 2027);
  }
});

const boxingDay = getHolidayById("boxing-day");
assert(boxingDay);
assert.deepEqual(getNextHoliday(boxingDay, "US", 2026), {
  holiday: getHolidayById("new-year"),
  year: 2027,
});
assert.equal(getPreviousHoliday(boxingDay, "US", 2026).holiday.id, "christmas");
assert.equal(getPreviousHoliday(boxingDay, "US", 2026).year, 2026);
const lastUsHoliday = getHolidaysByRegion("US", 2026).at(-1);
assert(lastUsHoliday);
assert.deepEqual(getNextHoliday(lastUsHoliday, "US", 2026), {
  holiday: getHolidayById("new-year"),
  year: 2027,
});
assert.equal(
  parseCompositionSearch("?g=" + "x".repeat(150)).greeting?.length,
  100
);
