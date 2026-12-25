/** Next radio index for the ARIA radio-group keys, or null when the key is unused. */
export function nextRadioIndex(
  key: string,
  index: number,
  count: number
): number | null {
  if (count <= 0 || index < 0 || index >= count) return null;
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}
