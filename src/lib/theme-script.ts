export const themeInitializationScript = `
  (function () {
    var theme;
    try {
      theme = localStorage.getItem("theme");
    } catch {}
    var isDark = theme === "dark" ||
      (theme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", isDark);
  })();
`;
