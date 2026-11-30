# SPA test site

A small single-page app (plain HTML/CSS/JS, no build step) for testing A/B tests and heatmaps on a site that changes screens with the History API instead of page loads.

Live URL: https://lamduthach.github.io/spa/

A Next.js (React) version with the same screens, events and flags is at https://lamduthach.github.io/spa-next/ (source in `../_spa-next-src/`).

A hash router version with the same screens, events and flags is at https://lamduthach.github.io/spa-hash/ (`../spa-hash/`: `index.html` and `app.js`, styles shared from `assets/style.css`).

A state version where the URL never changes (tabs, modal, wizard) is at https://lamduthach.github.io/spa-state/ (`../spa-state/`: `index.html`, `app.js`, `README.md`; styles shared from `assets/style.css`).

## Test sites matrix

Four sample sites, differing on two axes: how the URL changes on a screen change (router) and how the screen is drawn (rendering).

| Site | Router | Rendering | Mieruca tags | What it stands for |
|---|---|---|---|---|
| 1. https://lamduthach.github.io/spa-hash/ | Hash (`#/products`) | Plain JavaScript | Dev | SPA with a hash router |
| 2. https://lamduthach.github.io/spa/ (this site) | History API (`/spa/products/`) | Plain JavaScript | Dev | SPA with the History API |
| 3. https://lamduthach.github.io/spa-next/ | History API | React (Next.js Pages Router) | Dev | Closest to a Next.js Pages Router site |
| 4. https://lamduthach.github.io/spa-state/ | None (the URL never changes) | Plain JavaScript | Dev | SPA whose content changes from state: tabs, modal, wizard |

All four push the GTM custom event `screen_change` on the first load and on every screen change (site 4 also on every wizard step, not on modal or re-render).

| Compare | Only difference | If it works on the first site but not on the second, the cause is |
|---|---|---|
| Site 2 vs Site 1 | Router | Hash routing |
| Site 2 vs Site 3 | Rendering | React re-rendering overwrites the A/B test change |
| Site 2 vs Site 4 | The URL does not change on a screen change | The tool depends on a URL change to detect a new screen |

## Structure

```
spa/
├── index.html               # SPA entry (the only one you edit)
├── products/index.html      # copies of index.html (generated)
├── products/1..3/index.html
├── feed/index.html
├── contact/index.html
├── assets/app.js            # router, rendering, dataLayer pushes
├── assets/feed.js           # Feed screen (shared by spa, spa-hash, spa-state)
├── assets/style.css
├── sync-routes.sh           # regenerates the copies
└── README.md
```

Screens: `/spa/` (Home), `/spa/products/`, `/spa/products/1/` to `/spa/products/3/` (product detail), `/spa/feed/` (Feed), `/spa/contact/`. Each route folder holds a copy of `index.html` so a deep link or reload returns HTTP 200 on GitHub Pages; the router picks the screen from `location.pathname`. Product IDs are listed in `PRODUCTS` in `assets/app.js` and `ROUTES` in `sync-routes.sh`; keep them in sync.

## Test flags

- `?delay=500` renders the screen content 500 ms late (any number of ms).
- `?debug=1` shows the last dataLayer push in a panel at the bottom.

Flags are kept when you navigate with the links. Every push is also logged to the console with the prefix `[SPA-TEST]`.

dataLayer event pushed on the first load and every screen change:

```js
{ event: 'screen_change', screen_name: 'home|products|product_detail|feed|contact',
  page_path: location.pathname, page_title: document.title,
  navigation_type: 'initial' | 'spa' }
```

## Feed screen

A long page for testing heatmaps and A/B tests on content that is rendered after the page has loaded. It exists on all four sites: `/spa/feed/`, `/spa-hash/#/feed`, the **Feed** tab on `/spa-state/`, and `/spa-next/feed/`.

- The hero has `#feed-title` ("Customer reviews") and `#feed-cta` ("Write a review").
- 10 comments are shown first. More are added 10 at a time, up to 100, when the end of the list scrolls into view or when "Load more" (`#feed-load-more`) is clicked. At 100 the list shows "End of feed".
- The comments are generated from their number, so every run shows the same content in the same place. Each has a "Like (n)" button that only changes its own text.
- `?delay=<ms>` also delays every batch ("Loading…" is shown in the meantime). Leaving the screen cancels a pending batch.
- Adding comments is not a screen change, so no `screen_change` is pushed. It pushes its own event, also logged as `[SPA-TEST]` and shown by `?debug=1`:

```js
{ event: 'content_append', screen_name: 'feed', batch: 2, total: 20 }
```

`batch` is the 1-based batch number; batch 1 is the first render, which is covered by `screen_change` and not pushed here.

The plain JavaScript sites share `assets/feed.js` (loaded from `/spa/assets/feed.js`). The Next.js site has a React version in `_spa-next-src/components/Feed.js`; keep the comments and sizes in sync.

## GTM setup

GTM is temporarily disabled. All four sites currently load the Mieruca tags directly with `{% include mieruca-heatmap-dev-tag.html %}` and `{% include mieruca-optimize-dev.html %}` (same as `shop/`); the Next.js site gets them from `_spa-next-src/build.sh`. The steps below apply when GTM is turned back on, where the tags are loaded **only through GTM**, the same way a client using GTM loads them. Remove the includes then. Both sites use container `GTM-P8BL6SNQ`, the same container as the other pages of lamduthach.github.io. The Mieruca tags fire only on the `screen_change` event, which only these two sites push, so the other pages are not affected.

1. To change the container ID:
   - this site: `index.html`, in the `<head>` snippet and the `<noscript>` block, then run `bash spa/sync-routes.sh`;
   - the Next.js site: `_spa-next-src/pages/_document.js` (`GTM_ID`), then run `bash _spa-next-src/build.sh`.
2. In the container, add one Custom HTML tag per Mieruca tag (dev environment). Paste the content of:
   - `_includes/mieruca-optimize-dev.html` (Optimize dev, ID `1404818873`);
   - `_includes/mieruca-heatmap-dev-tag.html` (Heatmap dev, ID `596826084`).
3. Add a Data Layer Variable `navigation_type`, and the trigger for the scenario under test:

| Scenario | Trigger | Question it answers |
|---|---|---|
| A. Load once | Custom Event `screen_change`, fires when `navigation_type` equals `initial` | Do the tags keep working after screen changes without firing again? |
| B. Fire on every screen change | Custom Event `screen_change`, all custom events (on the Feed screen this also matches `content_append`) | Does firing the tags again on each screen change (controlled by GTM) make the A/B test and heatmap work per screen? |
| C. Fire when content is added | Custom Event `content_append` | Do the A/B test and heatmap pick up comments added after the screen was drawn? |

Use one scenario at a time (publish or preview the container with only that trigger), and record which one each result belongs to.

## Run locally

Serve the **repo root** so the path is really `/spa/`:

```sh
cd <repo root>
python3 -m http.server 8000
# open http://localhost:8000/spa/
```

## After editing index.html

```sh
bash spa/sync-routes.sh   # works from any directory
```

## Publish

Commit the `spa/` folder and push it to `lamduthach.github.io` (GitHub Pages is already enabled for this repo).

## Remove

Delete the `spa/` folder and push.
