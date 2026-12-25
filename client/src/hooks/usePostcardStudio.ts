import { useCallback, useEffect, useState } from "react";
import { useFavorites } from "./useFavorites";
import {
  compositionFromQuery,
  parseCompositionSearch,
  resolveInitialRegion,
  writeCompositionUrl,
} from "@/lib/composition-url";
import { writeStoredRegion } from "@/lib/detect-region";
import {
  getCurrentOrNextHolidayOccurrence,
  getHolidayById,
  getRandomGreeting,
  isAppRegion,
  type AppRegion,
  type Holiday,
} from "@/lib/holidays";
import type { FavoritePostcard } from "@/lib/favorites";
import {
  getDefaultMessage,
  type PostcardLayout,
  type PostcardComposition,
} from "@/lib/postcard-composition";
import {
  DEFAULT_POSTCARD_BACKGROUND,
  DEFAULT_POSTCARD_FONT,
  type PostcardBackgroundId,
  type PostcardFontId,
} from "@/lib/postcard-styles";

export type StudioPanel =
  | "none"
  | "calendar"
  | "favorites"
  | "message"
  | "download";

function createComposition(
  holiday: Holiday,
  region: AppRegion,
  year: number,
  styles?: Pick<PostcardComposition, "backgroundStyle" | "fontStyle" | "layout">
): PostcardComposition {
  return {
    ...getDefaultMessage(holiday),
    layout: styles?.layout ?? "classic",
    region,
    holiday,
    year,
    greeting: getRandomGreeting(holiday),
    backgroundStyle: styles?.backgroundStyle ?? DEFAULT_POSTCARD_BACKGROUND,
    fontStyle: styles?.fontStyle ?? DEFAULT_POSTCARD_FONT,
  };
}

function readWindowQuery() {
  if (typeof window === "undefined") return {};
  return parseCompositionSearch(window.location.search);
}

export function usePostcardStudio() {
  const [composition, setComposition] = useState<PostcardComposition>(() => {
    const query = readWindowQuery();
    return compositionFromQuery(query, resolveInitialRegion(query));
  });
  const [panel, setPanel] = useState<StudioPanel>("none");
  const { favorites, addFavorite, getFavorite, removeFavorite } =
    useFavorites();
  const activeFavorite = getFavorite(composition);

  useEffect(() => {
    writeStoredRegion(composition.region);
    writeCompositionUrl(composition);
  }, [composition]);

  useEffect(() => {
    const onPopState = () => {
      const query = readWindowQuery();
      setComposition(compositionFromQuery(query, composition.region));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [composition.region]);

  const closePanel = useCallback(() => setPanel("none"), []);

  const togglePanel = useCallback((next: Exclude<StudioPanel, "none">) => {
    setPanel(current => (current === next ? "none" : next));
  }, []);

  const selectHoliday = useCallback((holiday: Holiday, year?: number) => {
    setComposition(current =>
      createComposition(holiday, current.region, year ?? current.year, current)
    );
  }, []);

  const setYear = useCallback((year: number) => {
    setComposition(current => ({ ...current, year }));
  }, []);

  const setRegion = useCallback((region: AppRegion) => {
    writeStoredRegion(region);
    const occurrence = getCurrentOrNextHolidayOccurrence(region);
    setComposition(current =>
      createComposition(
        occurrence.holiday,
        region,
        occurrence.year,
        current
      )
    );
  }, []);

  const handleRegionChange = useCallback(
    (value: string) => {
      if (isAppRegion(value)) setRegion(value);
    },
    [setRegion]
  );

  const saveGreeting = useCallback((greeting: string) => {
    setComposition(current => ({ ...current, greeting }));
    setPanel("none");
  }, []);

  const setLayout = useCallback((layout: PostcardLayout) => {
    setComposition(current => ({ ...current, layout }));
  }, []);

  const saveMessage = useCallback((headline: string, shortMessage: string) => {
    setComposition(current => ({ ...current, headline, shortMessage }));
    setPanel("none");
  }, []);

  const setBackgroundStyle = useCallback(
    (backgroundStyle: PostcardBackgroundId) => {
      setComposition(current => ({ ...current, backgroundStyle }));
    },
    []
  );

  const setFontStyle = useCallback((fontStyle: PostcardFontId) => {
    setComposition(current => ({ ...current, fontStyle }));
  }, []);

  const resetStyles = useCallback(() => {
    setComposition(current => ({
      ...current,
      layout: "classic",
      backgroundStyle: DEFAULT_POSTCARD_BACKGROUND,
      fontStyle: DEFAULT_POSTCARD_FONT,
    }));
  }, []);

  const refreshGreeting = useCallback(() => {
    setComposition(current => ({
      ...current,
      ...(current.layout === "photo-message"
        ? { headline: getRandomGreeting(current.holiday, current.headline) }
        : { greeting: getRandomGreeting(current.holiday, current.greeting) }),
    }));
  }, []);

  const loadFavorite = useCallback((favorite: FavoritePostcard) => {
    const holiday = getHolidayById(favorite.holidayId);
    if (!holiday) return;

    writeStoredRegion(favorite.region);
    setComposition(current => ({
      region: favorite.region,
      holiday,
      year: current.year,
      layout: favorite.layout,
      headline: favorite.headline,
      shortMessage: favorite.shortMessage,
      greeting: favorite.greeting,
      backgroundStyle: favorite.backgroundStyle,
      fontStyle: favorite.fontStyle,
    }));
    setPanel("none");
  }, []);

  return {
    composition,
    panel,
    closePanel,
    togglePanel,
    selectHoliday,
    setYear,
    handleRegionChange,
    saveGreeting,
    saveMessage,
    setLayout,
    setBackgroundStyle,
    setFontStyle,
    resetStyles,
    refreshGreeting,
    loadFavorite,
    favorites,
    addFavorite,
    removeFavorite,
    activeFavorite,
  };
}
