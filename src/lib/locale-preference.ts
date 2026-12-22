// A shared link or a redirect to a particular document is not a language choice.
export function saveLocalePreference(locale: "uk" | "en") {
  try {
    window.localStorage.setItem("planit:locale", locale);
  } catch {
    // Cookies may still work when storage is unavailable.
  }
  try {
    document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // The selected language is also in the URL.
  }
}
