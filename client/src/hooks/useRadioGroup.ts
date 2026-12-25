import { useRef, type KeyboardEvent } from "react";
import { nextRadioIndex } from "@/lib/radio-keyboard";

export function useRadioGroup<T extends string>(
  value: T,
  options: readonly T[],
  onChange: (value: T) => void
) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedIndex = options.indexOf(value);
  const tabStop = selectedIndex >= 0 ? selectedIndex : 0;

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = nextRadioIndex(event.key, index, options.length);
    if (next === null) return;
    event.preventDefault();
    const option = options[next];
    if (option === undefined) return;
    onChange(option);
    refs.current[next]?.focus();
  };

  return {
    getRadioProps(option: T, index: number) {
      return {
        role: "radio" as const,
        "aria-checked": value === option,
        tabIndex: index === tabStop ? 0 : -1,
        ref: (node: HTMLButtonElement | null) => {
          refs.current[index] = node;
        },
        onClick: () => onChange(option),
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => move(event, index),
      };
    },
  };
}
