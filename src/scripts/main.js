import { drawArrow } from "./arrow.js";
import { createBackground } from "./background.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
createBackground(document.querySelector(".scene"), { reducedMotion });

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
