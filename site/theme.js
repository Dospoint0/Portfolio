// Apply the saved preference before the stylesheet paints the page.
(() => {
  const key = "solarspell-portfolio-theme";
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const chromeColor = document.querySelector('meta[name="theme-color"]');
  let preference = "system";

  function apply(value) {
    preference = ["dark", "light"].includes(value) ? value : "system";
    const dark =
      preference === "dark" || (preference === "system" && systemDark.matches);
    root.style.colorScheme = dark ? "dark" : "light";
    chromeColor.content = dark ? "#271e23" : "#f6ead1";
    const picker = document.getElementById("theme");
    if (picker) picker.value = preference;
  }

  try {
    preference = localStorage.getItem(key);
  } catch {
    /* Storage is optional. */
  }
  apply(preference);
  systemDark.addEventListener("change", () => apply(preference));
  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  document.addEventListener("DOMContentLoaded", () => {
    const picker = document.getElementById("theme");
    picker.value = preference;
    picker.addEventListener("change", () => {
      apply(picker.value);
      try {
        localStorage.setItem(key, preference);
      } catch {
        /* Keep the choice for this visit. */
      }
    });
  });
})();
