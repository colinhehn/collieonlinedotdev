import { drawArrow } from "./arrow.js";
import { createBackground } from "./background.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const isDark = () => root.dataset.theme === "dark";

const background = createBackground(document.querySelector(".scene"), {
  reducedMotion,
});

const themeButton = document.querySelector("[data-theme-toggle]");
themeButton.setAttribute("aria-pressed", String(isDark()));
themeButton.addEventListener("click", () => {
  const theme = isDark() ? "light" : "dark";
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", String(isDark()));
  background.redraw();
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Storage can be blocked; the choice lasts until the page closes.
  }
});

themeButton.hidden = false;

drawArrow(
  document.querySelector(".arrow"),
  document.querySelector(".spotlight"),
  document.querySelector("#trellis"),
);

// Copy the email address.
const copyButton = document.querySelector("[data-copy]");
const copyStatus = document.querySelector("[data-copy-status]");
let copyTimer;
copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(copyButton.dataset.copy);
  } catch {
    copyStatus.textContent = "Couldn’t copy";
    return;
  }
  copyButton.classList.add("is-copied");
  copyStatus.textContent = "Copied";
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyButton.classList.remove("is-copied");
    copyStatus.textContent = "";
  }, 2000);
});
