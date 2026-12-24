# Supertech: a block-based app builder

A small, original starter for a "build phone apps with blocks" website. Plain HTML, CSS and
JavaScript: no build step, no server code, no accounts. "Supertech" (kite) is a placeholder name.

## Run it

Open `index.html` in Chrome, Edge or Firefox. Or, for a local web address:

    python -m http.server 8000      then visit http://localhost:8000

To put it online, upload the whole folder to any static host (GitHub Pages, Netlify and so on).

## What is where

| File | Job |
|---|---|
| `index.html`, `js/home.js` | Front page with a live example |
| `lessons.html` | Five lessons that open starter projects |
| `builder.html`, `js/builder.js` | The builder: parts, inspector, play, save, export |
| `js/components.js` | List of parts, their settings, events and actions |
| `js/runtime.js` | Draws the parts and runs an app |
| `js/blocks.js` | Makes the blocks and turns them into JavaScript |
| `js/templates.js` | The five starter projects |
| `css/base.css` | Colours and fonts for the whole site |
| `vendor/` | Blockly 13.5.1 (Apache 2.0), Baloo 2 and Mukta fonts (OFL), with licences |

## Learn the code in this order

1. `css/base.css`: change the colours.
2. `js/components.js`: change a default value and see it in the builder.
3. `js/runtime.js`: see how `Button` works, then add a part of your own.
4. `js/blocks.js`: see how a block becomes a line of JavaScript.
5. `js/builder.js`: how it all joins up.

### Add your own part

1. Add an entry to `PARTS` in `js/components.js` (copy `Label` to begin).
2. Add a function with the same name to `parts` in `js/runtime.js`.

The palette button, inspector and blocks appear by themselves.

## Screens and newer parts

- A project has a list of `screens`. Every part has a `screen` id. Old projects are upgraded by `upgradeProject` in `js/components.js`.
- **Web** can only read sites that allow it (CORS). `answer part named main.temp` reads inside a JSON answer.
- **Location** asks before each run in the builder. Exported apps need an https address for it on most phones.
- **Photo** shrinks pictures to 800 pixels. Nothing is uploaded.

## What it does not do yet

- Accounts and cloud saving. Projects are kept in the visitor's browser; this needs a server and database.
- Android APK or iOS builds. Export makes a web page. A wrapper such as Capacitor is a common next step.
- Bluetooth, tilt and other phone sensors. Some can be added as new parts using browser APIs.

## Studying MIT App Inventor

MIT App Inventor is a separate project, and none of its code, text or artwork is in this folder.
Its source is public under the Apache License 2.0:

    git clone https://github.com/mit-cml/appinventor-sources.git
    cd appinventor-sources
    git submodule update --init

It needs Java 11 or 17, Ant and PostgreSQL. Follow its README for the full setup.
