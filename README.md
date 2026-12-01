# PRIME

Sports platform for La Chorrera, Panama: find courts, coaches and a community to play with.
Plain HTML, CSS and JavaScript (no framework, no build step).

## How to run it

Open the folder in VS Code and use **Live Server** (right click `index.html` > Open with Live Server).
Opening the files with a double click does not work: the shared nav (`nav.html`) and the map data
are loaded with `fetch`, which browsers block on `file://`.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | Home: carousel (5 s, `js/home.js`) and stats |
| `courts.html` | Courts, filters, booking window and the Leaflet map |
| `mapa.html` | 3D map of courts, coaches and community (everything in `mapa/`, see `mapa/README.md`) |
| `community.html` | Groups, find players, create a team |
| `blog.html` | Articles and the training platform |
| `scoreboard.html` | Impact stats and testimonials |
| `contact.html`, `signin.html`, `profile.html` | Contact, sign in, profile |
| `nav.html` | The ONE shared nav. Every page has `<div id="nav"></div>` and `js/nav.js` fills it |
| `css/base.css` | Shared styles (colors, buttons, footer, dialogs) |
| `css/nav.css` | Nav styles |
| `css/<page>.css` | Styles for one page |
| `js/<page>.js` | Script for one page |
| `imagenes/` | Photos and logo |

Each file starts with a comment that lists where each part is (search the name with Ctrl+F).

## Before publishing

- Court names, prices, map pins, hours and phone numbers are sample data: confirm them.
- Add the real domain to `mapa.html` (`canonical`, `og:url`) and create `robots.txt` + `sitemap.xml`.
- Sign in and booking forms are demos: they don't send data anywhere yet.

## Credits

Map data © OpenStreetMap contributors, tiles by OpenFreeMap, MapLibre GL JS.
Photo credits: `mapa/README.md`.
