# In an app

How to install Helium and load its styles is in the [README](../README.md#use-it).

## With React

- **`link`** of `Helium` is the link of your router, when it has one: `<Helium link={RouterLink}>`. It gets `href`. For React Router: `({ href, ...rest }) => <Link to={href} {...rest} />`. Define it outside your components, so that it stays the same one.
- **`creatures`** of `Helium` is the set that faces are from: `animals`, when it is not given, or `monsters`, `plants` or `robots`, as in `<Helium creatures={robots}>`. `<Cast names={names} set={plants}>` takes another for a part of a page. Where a server renders the page, the faces of such a `Cast` are empty until React has started in the browser.
- **`scenes`** and **`patterns`** are pictures for people, without files to serve. `choicesOf(scenes)` are the choices for `AvatarChoices`, which can show several sets as groups. Keep the name that was chosen, such as `moon`, and look it up: `<Avatar name={name} src={pictures[chosen]} />` with `const pictures = { ...scenes, ...patterns }`. No name is in two sets, and one that is in none gives the letter.
- **`look.js`** applies the chosen theme before the page is painted. Copy it from `@wk-j/helium/look.js` to where the app serves its files, and load it in `<head>`, without `async` or `defer`: `<script src="/look.js" data-key="my-app"></script>`. The key keeps the choice apart from that of other apps at the same address. `LookMenu` lets people choose.
- **Your own styles win** over those of Helium without `!important`, because all of Helium lies in cascade layers.
- **`id` and `data-*`** can be given to every component that draws something, for tests or your own styles: `<Row data-testid="run-77" … />`. They go to its outermost element; of a `Row`, a `SummaryCard` and a `Menu` to what one presses. What is given as data, such as an `Option` of a `Picker`, can have them, too. Buttons and fields also take a `ref` and all other attributes of theirs.
- **A strict Content-Security-Policy works** for the styles: nothing is inline, and nothing is a `data:` address. A few components set sizes with the `style` property, which React does by script, and that is allowed.
- **`Code`** gives each kind of word its colour, in `css`, `html`, `js`, `json`, `sh`, `toml`, `ts`, `tsx` and `yaml`, without another package. `Command` takes the same `language`, and `FileView` knows it by the end of the name. Text over 50,000 characters stays as it is.
- **`FileView`** shows files that others made, so a page (HTML) is shown without its scripts and apart from the app. A PDF cannot be shown that way: have the server send it as `application/pdf`, with `X-Content-Type-Options: nosniff`. The Content-Security-Policy has to allow where the files come from, in `img-src`, `media-src` and `frame-src`.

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

`creatures.svg` has the animals. The other sets are in `monsters.svg`, `plants.svg` and `robots.svg`, such as `robots.svg#he-android-upset`.

Take the rest of the markup from the [gallery](https://wk-j.github.io/helium/), with the inspector of the browser. `fonts.css` expects the folder `fonts` beside it.

## Browsers

Made for current Chrome, Edge and Safari, and looked at in Chrome 159 and Safari 27. Colours use `light-dark()`, and menus use popovers. Where a browser cannot anchor a menu to its button, the menu opens in the middle of the window.
