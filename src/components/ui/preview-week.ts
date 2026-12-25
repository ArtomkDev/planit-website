// The browser preview and the download QR start with the same five days.
export const previewWeek = [
  { day: "mon", lessons: [[0, 2, "#ca2359"], [2, 2, "#2856c4"]] },
  { day: "tue", lessons: [[1, 2, "#8a3fc0"], [3, 2, "#0f7d5e"]] },
  { day: "wed", lessons: [[0, 2, "#2856c4"], [2, 1, "#c2621a"], [3, 2, "#ca2359"]] },
  { day: "thu", lessons: [[2, 2, "#8a3fc0"]] },
  { day: "fri", lessons: [[0, 1, "#c2621a"], [1, 2, "#0f7d5e"]] },
] as const;
