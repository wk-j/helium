# Work on it

```sh
bun install
bun run dev        # the gallery, at the address it prints
bun run check      # types
bun test           # contrast of every theme, keyboard, creatures, the clock
bun run build      # dist, as it is packed
bun run gallery    # the gallery as files, in gallery/dist
```

A push to `main` publishes the gallery.

`scripts/fonts.py` makes the files in `src/fonts` from the fonts installed on this machine.

## Add a component

1. Write it in the file in `src` it belongs to, with its styles in the `.css` of the same name, and export it from `src/index.ts`. A file with hooks begins with `"use client"`. Components never import CSS.
2. Take colours only from the `--color-*` tokens of `src/themes.css`, or from `--he-text`, `--he-bg` and `--he-line`, which `data-tone` sets.
3. Add a demo in `gallery/demos`. It exports `about` and a default component; its file is the code the gallery shows.
4. Look at it in light and dark, and at 390 px.
