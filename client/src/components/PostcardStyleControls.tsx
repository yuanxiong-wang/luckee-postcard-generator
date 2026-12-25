import { Check, Palette, RotateCcw, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useRadioGroup } from "@/hooks/useRadioGroup";
import {
  getPostcardBackgroundPresentation,
  postcardBackgroundOptions,
  postcardFontOptions,
} from "@/lib/postcard-styles";
import type { Holiday } from "@/lib/holidays";
import type {
  PostcardBackgroundId,
  PostcardFontId,
} from "@/lib/postcard-styles";

import type { PostcardLayout } from "@/lib/postcard-composition";

interface PostcardStyleControlsProps {
  layout: PostcardLayout;
  onLayoutChange: (layout: PostcardLayout) => void;
  holiday: Holiday;
  background: PostcardBackgroundId;
  font: PostcardFontId;
  onBackgroundChange: (background: PostcardBackgroundId) => void;
  onFontChange: (font: PostcardFontId) => void;
  onReset: () => void;
}

const LAYOUT_OPTIONS = ["classic", "photo-message"] as const;
const LAYOUT_LABELS: Record<PostcardLayout, string> = {
  classic: "Classic",
  "photo-message": "Photo & message",
};
const BACKGROUND_IDS = postcardBackgroundOptions.map(option => option.id);
const FONT_IDS = postcardFontOptions.map(option => option.id);

export function PostcardStyleControls({
  holiday,
  layout,
  onLayoutChange,
  background,
  font,
  onBackgroundChange,
  onFontChange,
  onReset,
}: PostcardStyleControlsProps) {
  const artworkUrl = holiday.artwork;
  const layoutGroup = useRadioGroup(layout, LAYOUT_OPTIONS, onLayoutChange);
  const backgroundGroup = useRadioGroup(
    background,
    BACKGROUND_IDS,
    onBackgroundChange
  );
  const fontGroup = useRadioGroup(font, FONT_IDS, onFontChange);

  return (
    <div className="studio-panel p-5">
      <div className="mb-5 flex items-center justify-between">
        <div className="studio-field-label flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Art direction
        </div>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onReset}
              aria-label="Reset postcard style"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Reset style</TooltipContent>
        </Tooltip>
      </div>

      <fieldset className="mb-5">
        <legend className="mb-3 text-xs font-bold text-[#526569]">
          Layout
        </legend>
        <div
          className="grid grid-cols-2 gap-2"
          role="radiogroup"
          aria-label="Postcard layout"
        >
          {LAYOUT_OPTIONS.map((id, index) => (
            <button
              key={id}
              type="button"
              {...layoutGroup.getRadioProps(id, index)}
              className={`studio-focus rounded-md border px-2 py-3 text-sm ${layout === id ? "border-[#1d4f4a] bg-[#e7eee9] text-[#142f34]" : "border-[rgba(20,47,52,0.12)] bg-white/60 text-[#526569]"}`}
            >
              {LAYOUT_LABELS[id]}
            </button>
          ))}
        </div>
      </fieldset>

      {layout === "classic" && (
        <fieldset>
          <legend className="mb-3 text-xs font-bold text-[#526569]">
            Background
          </legend>
          <div
            className="grid grid-cols-5 gap-2"
            role="radiogroup"
            aria-label="Postcard background"
          >
            {postcardBackgroundOptions.map((option, index) => {
              const presentation = getPostcardBackgroundPresentation(
                option.id,
                holiday,
                artworkUrl
              );
              const isSelected = background === option.id;
              const radioProps = backgroundGroup.getRadioProps(option.id, index);

              return (
                <Tooltip key={option.id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      {...radioProps}
                      aria-label={option.label}
                      className={`studio-focus relative aspect-square w-full overflow-hidden rounded-md border-2 transition-all ${
                        isSelected
                          ? "border-[#1d4f4a] shadow-[0_0_0_2px_rgba(29,79,74,0.14)]"
                          : "border-white/80 hover:border-[#8ca39d]"
                      }`}
                      style={presentation.surface}
                    >
                      <span
                        className="absolute inset-0"
                        style={presentation.overlay}
                      />
                      {isSelected && (
                        <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1d4f4a] text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{option.label}</TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="my-5 h-px bg-[rgba(20,47,52,0.1)]" />

      <fieldset>
        <legend className="mb-3 flex items-center gap-2 text-xs font-bold text-[#526569]">
          <Type className="h-4 w-4" />
          Typeface
        </legend>
        <div
          className="grid grid-cols-2 gap-2"
          role="radiogroup"
          aria-label="Postcard typeface"
        >
          {postcardFontOptions.map((option, index) => {
            const isSelected = font === option.id;

            return (
              <button
                key={option.id}
                type="button"
                {...fontGroup.getRadioProps(option.id, index)}
                className={`studio-focus h-12 min-w-0 rounded-md border px-2 text-center text-sm transition-all ${
                  isSelected
                    ? "border-[#1d4f4a] bg-[#e7eee9] text-[#142f34]"
                    : "border-[rgba(20,47,52,0.12)] bg-white/60 text-[#526569] hover:border-[#8ca39d]"
                }`}
                style={{
                  fontFamily: option.family,
                  fontStyle: option.style,
                  fontWeight: option.weight,
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
