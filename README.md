# helium

React components in the style of argon and attest: pages that say what was found, what is still open, and since when.

It has the colours (six themes, each light and dark), the fonts, and 83 components in TypeScript. The styles are one plain CSS file, so a page without React can use them too. It has no dependencies but React 19.

## Look at it

The gallery is at **https://wk-j.github.io/helium/**. It shows every component with its code, and an example app made only of them.

To run it here, at the address it prints:

```sh
bun install
bun run dev
```

## Use it

helium is not on npm. Make a package of it, and install that in the app:

```sh
npm pack                                     # in this folder; builds first
bun add ../helium/wk-j-helium-0.1.0.tgz      # in the app
```

Load the styles once, and put `Helium` around the app:

```tsx
import { Helium } from "@wk-j/helium";
import "@wk-j/helium/fonts.css";
import "@wk-j/helium/styles.css";

createRoot(document.getElementById("root")!).render(
  <Helium link={RouterLink}>
    <App />
  </Helium>,
);
```

- **`link`** is the link of your router, when it has one. It gets `href`. For React Router: `({ href, ...rest }) => <Link to={href} {...rest} />`. Define it outside your components, so that it stays the same one.
- **`look.js`** applies the chosen theme before the page is painted. Copy it from `@wk-j/helium/look.js` to where the app serves its files, and load it in `<head>`, without `async` or `defer`: `<script src="/look.js" data-key="my-app"></script>`. The key keeps the choice apart from that of other apps at the same address. `LookMenu` lets people choose.
- **Your own styles win** over those of helium without `!important`, because all of helium lies in cascade layers.
- **A strict Content-Security-Policy works** for the styles: nothing is inline, and nothing is a `data:` address. A few components set sizes with the `style` property, which React does by script, and that is allowed.

## The rules of the style

| Rule | In the code |
|---|---|
| Three surfaces, each lighter than the one below. Nothing needs a border. | `Shell`, `ListAndPage`, `Card`. A surface sets `--he-ground`, and what lies on it takes that up. |
| A chosen row runs into what it opened. | `Row current` in a `List` or `Sidebar` |
| A colour is an outcome: `pass`, `fail`, `blocked`, `quiet`, `running`, or `soft` for none yet. A word or an icon always says the same. | `tone`, in the page `data-tone` |
| Lines mean something. How long one is says how long it took, and a dotted one says that nothing holds. | `Clock`, `Steps`, `Track`, `Change`, `Threads` |
| What comes up again has a creature, so one is found without reading. Its face says how it is. | `Face`, and `Cast` around a page, so that no two look alike |
| One large button is the main thing to do. What is open leads to it. | `Press`, `HandOver` |
| A page begins with what was found, as a sentence. | `Lead` |
| What failed is told in full, what passed is counted. | `Checks` |

## Without React

`styles.css` and `fonts.css` are all a page needs. The classes begin with `he-`, and states are attributes:

```html
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="styles.css">
<script src="look.js" data-key="my-app"></script>

<span class="he-pill" data-tone="fail">failed</span>
<button class="he-button" data-kind="main">Save</button>
<svg class="he-face" data-coat="2" width="28" height="28" viewBox="0 0 40 40" aria-hidden="true">
  <use href="creatures.svg#he-owl-upset"/>
</svg>
```

Take the rest of the markup from the gallery, with the inspector of the browser. `fonts.css` expects the folder `fonts` beside it.

## Browsers

Made for current Chrome, Edge and Safari, and looked at in Chrome 159 and Safari 27. Colours use `light-dark()`, and menus use popovers. Where a browser cannot anchor a menu to its button, the menu opens in the middle of the window.

## Work on it

```sh
bun run check      # types
bun test           # contrast of every theme, keyboard, creatures, the clock
bun run build      # dist, as it is packed
bun run gallery    # the gallery as files, in gallery/dist
```

A push to `main` publishes the gallery.

To add a component:

1. Write it in the file in `src` it belongs to, with its styles in the `.css` of the same name, and export it from `src/index.ts`. A file with hooks begins with `"use client"`. Components never import CSS.
2. Take colours only from the `--color-*` tokens of `src/themes.css`, or from `--he-text`, `--he-bg` and `--he-line`, which `data-tone` sets.
3. Add a demo in `gallery/demos`. It exports `about` and a default component; its file is the code the gallery shows.
4. Look at it in light and dark, and at 390 px.

## Licences

helium is under the MIT licence. The fonts are under the SIL Open Font License, see `src/fonts/LICENSE.txt`.
