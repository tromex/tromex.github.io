(() => {
  const root = document.documentElement;
  const THEME_KEY = "cv-theme";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.textContent = theme === "dark" ? "Light" : "Dark";
    }
  }

  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  const printBtn = document.getElementById("print-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  const copyMdBtn = document.getElementById("copy-md-btn");
  if (copyMdBtn) {
    copyMdBtn.addEventListener("click", async () => {
      const mdUrl = copyMdBtn.getAttribute("data-md") || "cv.md";
      try {
        const res = await fetch(mdUrl);
        if (!res.ok) throw new Error("fetch failed");
        const text = await res.text();
        await navigator.clipboard.writeText(text);
        showToast(copyMdBtn.getAttribute("data-copied") || "Markdown CV copied");
      } catch {
        window.open(mdUrl, "_blank", "noopener");
      }
    });
  }
})();
