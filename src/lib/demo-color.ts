// HSV preserves the chosen hue while editing black or grey in the PlanIt picker.
export type Hsv = { h: number; s: number; v: number };

export function fromHex(hex: string, previousHue = 0): Hsv {
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(hex.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const diff = v - Math.min(r, g, b);
  if (!diff) return { h: previousHue, s: 0, v };
  const sector = v === r ? (g - b) / diff : v === g ? (b - r) / diff + 2 : (r - g) / diff + 4;
  return { h: (60 * sector + 360) % 360, s: diff / v, v };
}

export function toHex({ h, s, v }: Hsv) {
  return "#" + [5, 3, 1].map(n => {
    const k = (n + h / 60) % 6;
    const channel = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(channel * 255).toString(16).padStart(2, "0");
  }).join("");
}

// Match the app's gentle attraction around quarter turns, then snap on release.
export function gradientAngle(angle: number, release: boolean) {
  const nearest = Math.min(270, Math.round(angle / 90) * 90);
  const delta = angle - nearest;
  const distance = Math.abs(delta);
  if (distance <= (release ? 6 : 2)) return nearest;
  if (release || distance >= 10) return angle;
  const t = (distance - 2) / 8;
  return Math.round(nearest + delta * t * t * (3 - 2 * t));
}
