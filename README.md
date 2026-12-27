# collieonline.dev

The website for Collie Online LLC: a homepage and a privacy policy, built with
[Lume](https://lume.land) on Deno. The published site is static files, with a
small script for the homepage background.

```bash
deno task dev    # preview at http://localhost:3000, reloads on save
deno task build  # write the site to _site/
deno task check  # formatting, lint, and a full build
```

## Where things are

- `src/index.vto`: homepage
- `src/privacy.md`: privacy policy
- `src/_includes/`: page layouts
- `src/_data.ts`: contact email and credits
- `src/style.css`: all styling
- `src/scripts/`: the site's behavior. `scroll.js` smooths scrolling on every
  page with Lenis 1.3.32 (MIT, in `vendor/`). The rest is for the homepage:
  `background.js` draws the city, and `arrow.js` draws the hand-drawn arrow with
  the library in `vendor/`, and `main.js` runs everything else.
- `src/scenes/`: the ASCII city, copied unmodified from
  [ascii.rest](https://ascii.rest) v0.4.0 (MIT, see `LICENSE.txt`)

## The background

The city is `skyline` from ascii.rest. Add `data-clear` to any text that sits
over it, so it makes room. It stays at the bottom of the window until the footer
arrives, then stands on the footer. With reduced motion on, it holds still.

## Publishing

In the GitHub repository, open **Settings > Pages**, set the source to **GitHub
Actions**, and enter `collieonline.dev` as the custom domain. Every push to
`main` then builds and deploys the site.

## Before launch

- [ ] Set up the `hello@collieonline.dev` mailbox
- [ ] Review the privacy policy, and update it whenever the app's data handling
      changes
- [ ] Point DNS at GitHub Pages and turn on **Enforce HTTPS**

## Assets and credits

Use open source assets only, and add each one to `credits` in `src/_data.ts`,
which the homepage prints.

## Fonts

`fraunces-regular.woff` (weight 400, for body text) was derived from the Medium
and SemiBold cuts in the Trellis app, which share the same outlines. Fraunces is
under the OFL; see `src/fonts/fraunces-license.txt`.
