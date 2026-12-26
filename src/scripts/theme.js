// Runs before the page paints, so a saved dark choice never flashes cream first.
try {
  if (localStorage.getItem("theme") === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
} catch {
  // Storage can be blocked; the page stays cream.
}
