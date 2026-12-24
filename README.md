<h1 align="center">Paw</h1>

<p align="center">
  <img src="docs/readme/icon.svg" alt="Paw app icon" width="200">
</p>

<p align="center">Arctic sea ice, from the 1980s to now, as a polar bear sees it.</p>

<p align="center">Move through the years and watch the ice, the seals and the bears.</p>

<p align="center">
  <a href="https://hcmtam.github.io/paw/"><b>Open the live site</b></a>
</p>

<p align="center">
  <a href="https://github.com/hcmtam/paw/actions/workflows/ci.yml"><img src="https://github.com/hcmtam/paw/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/hcmtam/paw/actions/workflows/pages.yml"><img src="https://github.com/hcmtam/paw/actions/workflows/pages.yml/badge.svg" alt="Deploy"></a>
</p>

<br>

<p align="center">
  <a href="docs/readme/paw-demo.mp4">
    <img src="docs/readme/paw-demo.webp" alt="Demo: September sea ice in the Beaufort Sea shrinking from the 1980s to 2026, then Columbia Glacier moving back from 1984 to 2026" width="900">
  </a>
</p>

<br>

<table>
  <tr>
    <th width="30%">Feature</th>
    <th width="70%"></th>
  </tr>
  <tr>
    <td width="30%">Drag the ruler to move through the years, or press Play.</td>
    <td width="70%"><img src="docs/readme/ruler.png" alt="The year ruler with the needle on 2026" width="100%"></td>
  </tr>
  <tr>
    <td width="30%">Each place has a card: how much ice is left, why it matters, and the decades side by side.</td>
    <td width="70%"><img src="docs/readme/place-card.png" alt="The Beaufort Sea card: 51% less ice than in the 1980s, and bars for the distance from shore to the ice" width="340"></td>
  </tr>
  <tr>
    <td width="30%">The animals tell their own stories. Every outside fact has a link to its source.</td>
    <td width="70%"><img src="docs/readme/story-card.png" alt="A polar bear's story: I need to swim across about 380 km of ocean to reach the ice" width="300"></td>
  </tr>
  <tr>
    <td width="30%">Press the book to open a species' own page. Scroll to play the story, scroll back to undo it, and turn the gear to change species.</td>
    <td width="70%"><img src="docs/readme/story-page.jpg" alt="The polar bear's page: one of us swam for nine days, with the path of the swim drawn across the sea" width="100%"></td>
  </tr>
  <tr>
    <td width="30%">Switch species on and off. At least one stays on.</td>
    <td width="70%"><img src="docs/readme/species.png" alt="Filter by species: Ursus maritimus, Pusa hispida and Erignathus barbatus, each with its number of records" width="300"></td>
  </tr>
  <tr>
    <td width="30%">Hide the story card, the explanation card or the year ruler to see more of the map.</td>
    <td width="70%"><img src="docs/readme/settings.png" alt="Settings: switches for the story card, the explanation card and the year ruler" width="300"></td>
  </tr>
  <tr>
    <td width="30%">Fly between four sea ice maps and a glacier.</td>
    <td width="70%"><img src="docs/readme/places.png" alt="Choose a place: Arctic, Beaufort Sea, Hudson Bay, Greenland and Glacier" width="340"></td>
  </tr>
  <tr>
    <td width="30%">See Columbia Glacier, Alaska, move back 26 km in satellite pictures.</td>
    <td width="70%"><img src="docs/readme/glacier.jpg" alt="Columbia Glacier in 2026, with lines for its front in 1984 and in 2026" width="100%"></td>
  </tr>
</table>

## Data sources

| Source | What it holds |
|---|---|
| **NSIDC Sea Ice Index, version 4** | Monthly average ice on a 25 km grid, 1979 to 2026. Used for every ice map, ice total and distance. |
| **NASA GIBS** | The satellite background. |
| **GBIF** | Records of polar bears, ringed seals and bearded seals in the three regions, 1979 to 2026 |
| **Landsat Collection 2** | One clear summer picture of Columbia Glacier for 36 of the years from 1984 to 2026, through Microsoft Planetary Computer |

Coastlines: © OpenStreetMap contributors.

## Built with

| Area | Choice | Why |
|---|---|---|
| App | Next.js 15 (static export), React 19, TypeScript | The live site is plain files. There is no server or database. |
| Map | Canvas 2D, in a polar projection (EPSG:3413) | Web maps stretch the Arctic badly. This view has the pole in it, and matches the ice data. |
| Animation | [GSAP](https://gsap.com/) 3 | Play, the ruler, the flights between places and the scroll stories (ScrollTrigger). |
| Charts | HTML bars and one hand-written SVG line | No chart library. |
| Data | Bun scripts, checked by [Zod](https://zod.dev/) schemas | A script stops if the data has the wrong shape, instead of writing it. |
| Tests | Vitest, Testing Library, Playwright, axe | See [Tests](#tests). |

## How it's built

Three scripts fetch the data and write small files to `public/data`, which are part of the repo.
The site build only reads those files, so it does not depend on NSIDC, NASA or GBIF being up.

```mermaid
flowchart LR
  A[NSIDC monthly ice] --> B[scripts/ice.ts]
  C[GBIF API] --> D[scripts/animals.ts]
  E[NASA GIBS<br>OpenStreetMap<br>Landsat] --> F[scripts/basemap.ts]
  D --> B
  B --> G[Ice pictures<br>and stats.json]
  D --> H[animals.json]
  F --> I[Backgrounds and<br>glacier pictures]
  G --> J[Next.js build]
  H --> J
  I --> J
  J --> K[Static page]
```

| Folder | What is in it |
|---|---|
| `app/`, `components/` | The page, cards, pickers and ruler |
| `lib/` | The map, timeline, ice maths and shared types, with their tests |
| `scripts/` | The three data scripts |
| `content/` | Glacier dates and front lines |
| `e2e/` | Browser tests |

## Why it's interesting

**One year can mislead, so each step covers ten.**
Sea ice goes up and down from year to year.
Each year on the ruler looks at the ten years that end in it: white had ice in that month in at least five of them.
Red had ice that often in 1979 to 1988, but not now.

**The numbers and the map come from the same grid.**
The ice left, the distance from shore, and the share of seal waters with ice are all measured on the cells the map draws.
The September trend the scripts work out matches the one NSIDC publishes, a loss of about 74,100 km² a year. A unit test checks this.

**The year lives outside React.**
During Play the year changes on every frame.
The map and the ruler follow it directly, and React only hears when the whole year changes.
The map draws only when something moved.

## Run locally

Needs [Bun](https://bun.sh/).

```bash
bun install
bun run dev
```

Open http://localhost:3200.
`bun run build` writes the static site to `out`.

To fetch all the data again:

```bash
bun run data
```

`bun install` also turns on a pre-commit hook (`.githooks/pre-commit`).
It runs `bun run check`: format, lint and types.

## Data caveats

- **Records are not a count of animals.** They show where someone looked and reported one. Fewer dots can mean fewer surveys.
- **Seal areas join all records from 1979 to 2026.** They do not show that seals are still there.
- **Distances are approximate.** The ice grid is 25 km wide. The white line runs straight from Kaktovik, Alaska, to the nearest large area of ice. It is not a route a bear took. The 1980s distance is only about three cells, so the change is rounded to the nearest 100%.
- **The whole-Arctic total stays on the Arctic map.** It is not used to explain the Beaufort Sea or any other single place.
- **The September average has been mostly flat since 2007.** That is in the data, not an error.
- **Months differ by place.** The Arctic and the Beaufort Sea use September, Hudson Bay July and Greenland May. By September, the ice in the last two is almost always gone.
- **Glacier fronts were drawn by eye** from the pictures.

## Accessibility

- **Keyboard.** The year ruler is a `role="slider"`: arrow keys step a year, Page Up and Page Down ten, Home and End go to the ends. Pickers and dialogs are real buttons and dialogs, and close on Escape.
- **Reduced motion.** `prefers-reduced-motion` turns off the flights, fades and gliding. Play only runs when the reader presses it.
- **Stories.** Every word is in the page as text, and can be read without JavaScript. Arrow keys and buttons move one step.
- **Screen readers.** The map is one picture, labelled with its place and year. The bear dots are not read out one by one. The cards hold the numbers.
- **Checked by.** axe finds no problems in the browser tests. Lighthouse Accessibility is 100.

## Performance

Lighthouse 12 on the production build, served locally. "Mobile" is Lighthouse's emulated mid-range phone, with the CPU slowed 4×. Scores move a few points between runs.

| Device | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Desktop | 100 | 100 | 100 | 100 | 0.5 s | 20 ms | 0 |
| Mobile | 95 | 100 | 100 | 100 | 2.5 s | 190 ms | 0 |

First-load JavaScript is 168 kB for the map and 172 kB for a story. The static site is 22 MB, most of it glacier and ice pictures. A visitor loads only the places they open.

Dragging the map used to take about 50 ms a frame. It now takes about 10 ms, because the backgrounds stay on the graphics card and are drawn at a lower quality while the map moves.

<p>
  <a href="docs/readme/mobile-demo.mp4">
    <img src="docs/readme/mobile-demo.webp" alt="Demo on a phone: the ice in the Beaufort Sea from the 1980s to 2026" width="260">
  </a>
</p>

## Tests

- **Unit tests (Vitest):** the ice maths, projection, timeline, camera, stories and components, and a check that every data file is present and has the right shape.
- **End to end (Playwright):** every feature in real Chrome, on desktop and phone sizes, with keyboard, touch and reduced motion. `e2e/bugs.spec.ts` has the tests written during review, most of them for a bug that was found and fixed.

```bash
bun run test
bun run e2e
```

`bun run e2e` uses the Chrome on your computer.
[CI](.github/workflows/ci.yml) runs both on every push and pull request.
[Another workflow](.github/workflows/pages.yml) publishes the site to GitHub Pages on every push to `main`.

## Licence

- **Code:** MIT. See [LICENSE](LICENSE).
- **Animal records:** GBIF records keep the licence of their source datasets, not the code's licence.
- **Sea ice:** NSIDC Sea Ice Index, version 4 ([G02135](https://nsidc.org/data/g02135)).
- **Pictures:** NASA GIBS, and Landsat from USGS and NASA.
- **Coastlines:** © OpenStreetMap contributors, ODbL.
