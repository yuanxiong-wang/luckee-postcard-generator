import { useRef, useState } from "react";
import { CalendarDays, Check, Heart, RefreshCw } from "lucide-react";
import { DownloadDialog } from "@/components/DownloadDialog";
import { FavoritesPanel } from "@/components/FavoritesPanel";
import { HolidayCalendar } from "@/components/HolidayCalendar";
import { HolidayNavigation } from "@/components/HolidayNavigation";
import { MessageEditor } from "@/components/MessageEditor";
import { Postcard } from "@/components/Postcard";
import { PostcardStyleControls } from "@/components/PostcardStyleControls";
import { PostcardToolbar } from "@/components/PostcardToolbar";
import { SaveFavoriteButton } from "@/components/SaveFavoriteButton";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePostcardStudio } from "@/hooks/usePostcardStudio";
import {
  getHolidayDaysOff,
  getHolidayDateForYear,
  getNextHoliday,
  getPreviousHoliday,
} from "@/lib/holidays";
import { useActionPhase } from "@/hooks/useActionPhase";

export default function Home() {
  const postcardRef = useRef<HTMLDivElement>(null);
  const studio = usePostcardStudio();
  const { composition, panel } = studio;
  const refresh = useActionPhase();
  const [announcement, setAnnouncement] = useState("");

  const announce = (message: string) => {
    setAnnouncement("");
    window.setTimeout(() => setAnnouncement(message), 0);
  };

  return (
    <div className="studio-shell py-8 md:py-14">
      <main className="container mx-auto max-w-6xl px-4">
        <div className="studio-masthead mb-8 flex flex-wrap items-end justify-between gap-4 pb-6">
          <div>
            <p className="studio-kicker mb-3">
              Luckee / The greeting collection
            </p>
            <h1 className="studio-title">Luckee Seasonal Greetings</h1>
          </div>
          <p className="studio-edition">
            US &nbsp; / &nbsp; UK &nbsp; / &nbsp; Canada
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="catalog-heading">
              <div>
                <p className="studio-kicker mb-2">From the collection</p>
                <h2 aria-live="polite">{composition.holiday.name}</h2>
              </div>
              <div className="catalog-meta">
                <span>
                  {composition.holiday.id === "summer-bank-holiday" && "England, Wales & Northern Ireland: "}
                  {getHolidayDateForYear(
                    composition.holiday,
                    composition.year
                  ).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                {composition.holiday.id === "summer-bank-holiday" && (
                  <span>
                    Scotland: {getHolidayDaysOff(composition.holiday, composition.year, "UK").find(day => day.label.startsWith("Scotland"))?.date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                  </span>
                )}
                <span>{composition.holiday.regions.join(" / ")}</span>
              </div>
            </div>
            <div className="studio-stage">
              <Postcard
                ref={postcardRef}
                holiday={composition.holiday}
                layout={composition.layout}
                headline={composition.headline}
                shortMessage={composition.shortMessage}
                greeting={composition.greeting}
                backgroundStyle={composition.backgroundStyle}
                fontStyle={composition.fontStyle}
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="studio-panel p-5">
              <label className="studio-field-label mb-3 block">Region</label>
              <Select
                value={composition.region}
                onValueChange={studio.handleRegionChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">US, UK & Canada</SelectItem>
                  <SelectItem value="US">US Only</SelectItem>
                  <SelectItem value="UK">UK Only</SelectItem>
                  <SelectItem value="CA">Canada Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <HolidayNavigation
              currentHoliday={composition.holiday}
              onNext={() => {
                const next = getNextHoliday(
                  composition.holiday,
                  composition.region,
                  composition.year
                );
                studio.selectHoliday(next.holiday, next.year);
              }}
              onPrevious={() => {
                const previous = getPreviousHoliday(
                  composition.holiday,
                  composition.region,
                  composition.year
                );
                studio.selectHoliday(previous.holiday, previous.year);
              }}
            />

            <PostcardStyleControls
              holiday={composition.holiday}
              layout={composition.layout}
              onLayoutChange={studio.setLayout}
              background={composition.backgroundStyle}
              font={composition.fontStyle}
              onBackgroundChange={studio.setBackgroundStyle}
              onFontChange={studio.setFontStyle}
              onReset={studio.resetStyles}
            />

            <Button
              onClick={() => {
                studio.refreshGreeting();
                refresh.finish("done");
                announce("Postcard greeting updated");
              }}
              className="w-full py-6 text-base font-bold transition-all duration-200 hover:shadow-lg active:scale-95"
              style={{ backgroundColor: "#783e49", color: "#ffffff" }}
            >
              {refresh.phase === "done" ? (
                <Check className="mr-2 h-5 w-5" />
              ) : (
                <RefreshCw className="mr-2 h-5 w-5" />
              )}
              {refresh.phase === "done" ? "Updated" : "Refresh postcard"}
            </Button>
            <p className="sr-only" aria-live="polite">
              {announcement}
            </p>

            <SaveFavoriteButton
              isFavorite={Boolean(studio.activeFavorite)}
              onSave={() => studio.addFavorite(composition)}
              onRemove={() => {
                if (studio.activeFavorite) {
                  studio.removeFavorite(studio.activeFavorite.id);
                }
              }}
            />

            <PostcardToolbar
              onDownload={() => studio.togglePanel("download")}
              onEditMessage={() => studio.togglePanel("message")}
              getExportElement={() => postcardRef.current}
            />

            <Button
              onClick={() => studio.togglePanel("calendar")}
              variant={panel === "calendar" ? "default" : "outline"}
              className="w-full"
              aria-expanded={panel === "calendar"}
              aria-controls="holiday-calendar"
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              Calendar
            </Button>
          </div>
        </div>

        {studio.favorites.length > 0 && (
          <div className="mt-6 lg:col-span-2">
            <Button
              onClick={() => studio.togglePanel("favorites")}
              variant="outline"
              className="mb-6 w-full"
              aria-expanded={panel === "favorites"}
              aria-controls="favorites-panel"
            >
              <Heart className="mr-2 h-4 w-4 fill-orange-500 text-orange-500" />
              {panel === "favorites"
                ? "Hide Favorites"
                : `View Favorites (${studio.favorites.length})`}
            </Button>
            {panel === "favorites" && (
              <div id="favorites-panel">
                <FavoritesPanel
                  favorites={studio.favorites}
                  onSelectFavorite={favorite => {
                    studio.loadFavorite(favorite);
                    announce("Favorite postcard loaded");
                  }}
                  onRemoveFavorite={favoriteId => {
                    studio.removeFavorite(favoriteId);
                    announce("Removed from favorites");
                  }}
                  onClose={studio.closePanel}
                />
              </div>
            )}
          </div>
        )}

        {panel === "calendar" && (
          <div className="mt-12" id="holiday-calendar">
            <HolidayCalendar
              year={composition.year}
              onYearChange={studio.setYear}
              onHolidaySelect={holiday => {
                studio.selectHoliday(holiday, composition.year);
                studio.closePanel();
                announce(`${holiday.name} selected`);
              }}
              currentHolidayId={composition.holiday.id}
              region={composition.region}
            />
          </div>
        )}

        <div className="mt-16 text-center">
          <p className="studio-copy mx-auto max-w-2xl text-sm">
            Seasonal greetings shaped for the moments your clients and teams
            actually observe.
          </p>
        </div>
      </main>

      <MessageEditor
        open={panel === "message"}
        layout={composition.layout}
        headline={composition.headline}
        shortMessage={composition.shortMessage}
        onSaveMessage={studio.saveMessage}
        currentMessage={composition.greeting}
        onSave={studio.saveGreeting}
        onCancel={studio.closePanel}
      />

      <DownloadDialog
        open={panel === "download"}
        holiday={composition.holiday}
        getExportElement={() => postcardRef.current}
        onClose={studio.closePanel}
      />
    </div>
  );
}
