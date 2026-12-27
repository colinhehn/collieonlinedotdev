import icons from "./_icons.json" with { type: "json" };

export const email = "hello@collieonline.dev";

/** Path data from Phosphor Icons, regular weight. */
export { icons };

/** The dog in the top left: path data from Pixelarticons. */
export const dog =
  "M14 22h-4v-2h4zm2-2h-2v-2h-4v2H8v-2H5v-2h6v-2h2v2h6v2h-3zM3 10h2v6H3v-4H1V6h2zm20 2h-2v4h-2v-6h2V6h2zm-12 0H9V8h2zm4 0h-2V8h2zm-8-2H5V6h2zm12 0h-2V6h2zM5 6H3V4h2zm14-2h-2v2h-2V4H9v2H7V4H5V2h14zm2 2h-2V4h2z";

/** Everyone whose work appears on the site. Add to this whenever an asset or library is added. */
export const credits: {
  work: string;
  url?: string;
  by: string;
  use: string;
}[] = [
  {
    work: "ascii.rest",
    url: "https://ascii.rest",
    by: "Shubham (bas3line) and contributors",
    use: "ASCII city, MIT",
  },
  {
    work: "Phosphor Icons",
    url: "https://phosphoricons.com",
    by: "Helena Zhang and Tobias Fried",
    use: "Icons, MIT",
  },
  {
    work: "Pixelarticons",
    url: "https://github.com/halfmage/pixelarticons",
    by: "Gerrit Halfmann",
    use: "Dog icon, MIT",
  },
  {
    work: "CodePup room",
    by: "Rocco Carone",
    use: "Pixel art",
  },
  {
    work: "Rough.js",
    url: "https://roughjs.com",
    by: "Preet Shihn",
    use: "Hand-drawn arrow, MIT",
  },
  {
    work: "Lenis",
    url: "https://lenis.dev",
    by: "darkroom.engineering",
    use: "Smooth scrolling, MIT",
  },
  {
    work: "Fraunces",
    url: "https://github.com/undercasetype/Fraunces",
    by: "Undercase Type",
    use: "Typeface, OFL",
  },
  {
    work: "Nunito",
    url: "https://github.com/googlefonts/nunito",
    by: "The Nunito Project Authors",
    use: "Typeface in the Trellis screenshot, OFL",
  },
  {
    work: "Lume",
    url: "https://lume.land",
    by: "Óscar Otero",
    use: "Site generator, MIT",
  },
  {
    work: "Deno",
    url: "https://deno.com",
    by: "The Deno authors",
    use: "Build tool, MIT",
  },
];
