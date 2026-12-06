// Mirrors PlanIt/src/utils/gradientAngles.js so the website demo's angle slider
// behaves like the app: 0–359°, with a soft pull towards 0/90/180/270 while
// dragging and a snap to them on release.
export const CARDINAL_GRADIENT_ANGLES = [0, 90, 180, 270] as const;
export const GRADIENT_ANGLE_MAX = 359;

const MAGNET_RADIUS = 10;
const LOCK_RADIUS = 2;
const RELEASE_RADIUS = 6;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export function clampGradientAngle(angle: number) {
  const safe = Number.isFinite(angle) ? angle : 90;
  return clamp(((safe % 360) + 360) % 360, 0, GRADIENT_ANGLE_MAX);
}

function nearestCardinal(angle: number) {
  // Represent 0° as 360° on this side of the circle so the pull stays local.
  return CARDINAL_GRADIENT_ANGLES.reduce<number>(
    (nearest, candidate) =>
      Math.abs(candidate - angle) < Math.abs(nearest - angle)
        ? candidate
        : nearest,
    angle > 180 ? 360 : 0,
  );
}

/** Pulls the angle towards the nearest cardinal angle while dragging. */
export function applySoftCardinalMagnet(angle: number) {
  const value = clampGradientAngle(angle);
  const target = nearestCardinal(value);
  const signed = value - target;
  const distance = Math.abs(signed);
  // Keep the range thumb on the right edge near 359° while dragging; wrap to 0° only on release.
  const locked = target === 360 ? GRADIENT_ANGLE_MAX : clampGradientAngle(target);
  if (distance <= LOCK_RADIUS) return locked;
  if (distance >= MAGNET_RADIUS) return value;
  const progress = clamp(
    (distance - LOCK_RADIUS) / (MAGNET_RADIUS - LOCK_RADIUS),
    0,
    1,
  );
  const eased = progress * progress * (3 - 2 * progress);
  const pulled = target + signed * eased;
  return target === 360 ? clamp(pulled, 0, GRADIENT_ANGLE_MAX) : clampGradientAngle(pulled);
}

/** Snaps to a cardinal angle when the drag ends close to one. */
export function snapGradientAngleOnRelease(angle: number) {
  const value = clampGradientAngle(angle);
  const target = nearestCardinal(value);
  return Math.abs(target - value) <= RELEASE_RADIUS
    ? clampGradientAngle(target)
    : value;
}
