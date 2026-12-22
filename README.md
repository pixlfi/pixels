# Username to Pixels - Pixl.fi

Turn a handle (for example `@name@pixl.fi`) into a pixel image. The same handle always gives the same pattern. Everything runs in the browser: no login, no backend, no build step.

Live address: <https://pixels.pixl.fi>

## Run locally

Serve the `public/` folder with any web server. With [Laravel Herd](https://herd.laravel.com) the site is available at `https://pixl-user-image.test` after `herd secure`.

## Deploy

Upload the contents of `public/` to the web root.

After changing `app.js` or `style.css`, bump the `?v=` number in `index.html` so browsers load the new version.

## How it works

- The handle is normalized: lowercase, without the leading `@`. Profile URLs such as `https://server/@name` work too.
- Each cell's color depends only on the handle and the cell's position, counted from the top left corner. A larger image reveals more cells of the same pattern.
- The five colors come from the Pixl.fi pixel style.

Changing the hash or the colors in `public/pixels.js` changes everyone's image.

## Link parameters

`?u=name@server&w=1080&h=1080&p=45&r=0`

| Parameter | Meaning |
|---|---|
| `u` | handle |
| `w`, `h` | image width and height in px |
| `p` | pixel size in px |
| `r` | corner rounding, 0–50 % of the shorter side |

## Fonts

[Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), both under the SIL Open Font License, served from `public/fonts/`.

## License

[MIT](LICENSE). The fonts have their own license, see above.
