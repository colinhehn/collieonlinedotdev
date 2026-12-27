// Eased wheel and trackpad scrolling on every page. Touch screens, keyboards and the scroll bar keep
// the browser's own scrolling, and so does everyone who asks for reduced motion.

import Lenis from "./vendor/lenis.js";

new Lenis({
  autoRaf: true,
  stopInertiaOnNavigate: true,
  wheelMultiplier: 1.4, // how far one wheel movement carries the page; the browser's own is 1
});
