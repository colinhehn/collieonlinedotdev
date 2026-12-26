import lume from "lume/mod.ts";

// Lume's live reload calls Uint8Array.toBase64, which older Deno lacks (2.2 does).
// Delete this block once Deno is upgraded.
if (!("toBase64" in Uint8Array.prototype)) {
  Object.defineProperty(Uint8Array.prototype, "toBase64", {
    value(this: Uint8Array) {
      return btoa(String.fromCharCode(...this));
    },
  });
}

const site = lume({
  src: "./src",
  location: new URL("https://collieonline.dev"),
});

// Lume's live reload needs a script and a socket; the published site allows neither.
site.data("dev", Deno.args.includes("--serve"));

site.add("style.css");
site.add("favicon.svg");
site.add("fonts");
site.add("img");
site.add("scripts");
site.add("scenes");

export default site;
