import icons from "./_icons.json" with { type: "json" };

export const email = "hello@collieonline.dev";

/** Path data from Phosphor Icons, regular weight. */
export { icons };

export const screens = [
  {
    id: "timers",
    icon: icons.timer,
    title: "Timers that keep counting",
    text: "Even after you close the app.",
    alt: "Trellis home screen with a reading timer running",
  },
  {
    id: "progress",
    icon: icons.calendar,
    title: "Progress at a glance",
    text: "By day, week, or month.",
    alt: "Trellis progress screen with a calendar of completed days",
  },
  {
    id: "dark",
    icon: icons.moon,
    title: "Light and dark",
    text: "Or matched to your phone.",
    alt: "Trellis home screen in dark mode",
  },
  {
    id: "scenes",
    icon: icons.tree,
    title: "ASCII scenes",
    text: "From the same library as this page.",
    alt: "Trellis settings with a grid of ASCII backgrounds to choose from",
  },
];

/** Everyone whose work appears on the site. Add to this whenever an asset or library is added. */
export const credits = [
  `<a href="https://ascii.rest">ascii.rest</a> by Shubham (bas3line) and contributors: ASCII scenes, MIT`,
  `<a href="https://phosphoricons.com">Phosphor Icons</a> by Helena Zhang and Tobias Fried: icons, MIT`,
  `<a href="https://roughjs.com">Rough.js</a> by Preet Shihn: hand-drawn arrow, MIT`,
  `<a href="https://github.com/undercasetype/Fraunces">Fraunces</a> by Undercase Type: typeface, OFL`,
  `<a href="https://github.com/googlefonts/spacemono">Space Mono</a> by Colophon Foundry: typeface, OFL`,
  `<a href="https://github.com/googlefonts/nunito">Nunito</a> by The Nunito Project Authors: typeface in the app screens, OFL`,
  `<a href="https://lume.land">Lume</a> by Óscar Otero, and <a href="https://deno.com">Deno</a>: site tools, MIT`,
];
