// NEXT_PUBLIC_WINTER: "auto" follows the calendar, "on" keeps winter all year, "off" removes it.
const mode = process.env.NEXT_PUBLIC_WINTER?.trim() || "auto";
if (!["auto", "on", "off"].includes(mode)) {
  throw new Error("NEXT_PUBLIC_WINTER must be auto, on or off.");
}

// December through February by the visitor's own clock, so the static export needs no seasonal release.
export const isWinter = (date: Date) =>
  mode === "auto" ? [11, 0, 1].includes(date.getMonth()) : mode === "on";

// Runs before the first paint so the wordmark does not put its hat on in front of the reader.
export const winterInitializationScript = mode === "off" ? "" :
  `if(${mode === "on" || "[11,0,1].includes(new Date().getMonth())"})document.documentElement.classList.add("winter");`;
