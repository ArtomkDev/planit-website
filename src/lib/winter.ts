import { useSyncExternalStore } from "react";
import { isWinter } from "./winter-script";

const winterEvent = "planit:winter-change";
// The choice lasts until the page reloads. The cookie policy lists every stored key.
let switchedOff = false;

function subscribe(update: () => void) {
  window.addEventListener(winterEvent, update);
  return () => window.removeEventListener(winterEvent, update);
}

export function setWinter(on: boolean) {
  switchedOff = !on;
  document.documentElement.classList.toggle("winter", on);
  window.dispatchEvent(new Event(winterEvent));
}

export const useWinterSeason = () => useSyncExternalStore(subscribe, () => isWinter(new Date()), () => false);
export const useWinter = () => useSyncExternalStore(subscribe, () => !switchedOff && isWinter(new Date()), () => false);
