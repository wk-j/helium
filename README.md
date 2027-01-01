# helium

React components in the style of argon and attest: pages that say what was found, what is still open, and since when.

It has the colours (six themes, each light and dark), the fonts, and 106 components in TypeScript. The styles are one plain CSS file, so a page without React can use them too. It has no dependencies but React 19.

The gallery is at **https://wk-j.github.io/helium/**. It shows every component with its code, and an example app made only of them.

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
  <Helium>
    <App />
  </Helium>,
);
```

## More

| | |
|---|---|
| [In an app](docs/use.md) | The link of your router, the theme before the first paint, your own styles, Content-Security-Policy, pages without React, browsers |
| [The rules of the style](docs/style.md) | What surfaces, colours, lines and creatures mean, and which component says it |
| [Work on it](docs/development.md) | Running the gallery, checks, and adding a component |

## Licences

helium is under the MIT licence. The fonts are under the SIL Open Font License, see `src/fonts/LICENSE.txt`.
