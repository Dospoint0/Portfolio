# Naif Lohani · Software Engineering Portfolio

[Open the live portfolio](https://naiflohani.com/Portfolio/)

The homepage presents Naif Lohani’s full software engineering résumé: the SolarSPELL internship and writing tutoring, six engineering projects (Archivist, Spinal Board, the Real-Time Group Scheduler, the Prayer-Times Wallpaper & Studio, The Bunker 3D portfolio at naiflohani.com, and a self-hosted game and collaboration server), education and honors at ASU and YSU, club leadership, and a searchable skills index linking each skill to a project or experience that demonstrates it (skills without evidence on the page yet are placeholder links with no `href`, styled the same). Opening project evidence briefly lifts that card when motion is enabled. The homepage also includes an interactive diagram of Archivist’s sync and ask pipelines, chapter navigation, a resume download link, and a print layout for printing or saving as PDF. The core résumé is HTML and remains readable without JavaScript; without it, the pipeline diagram shows as two ordered lists with every stage described.

The resume button and footer link download `site/Naif-Lohani-Resume.pdf`, the one-page résumé; `Resume- Software Engineering.md` is its text in Markdown. Replace both together when the résumé changes. Open Graph, Twitter card, and JSON-LD `Person` metadata live in the `<head>` of `site/index.html`. The social preview image `site/og-image.png` (1200 × 630) is rendered from the site’s fonts, palette, and poster by `python3 scripts/og-image.py` (requires Pillow). The five-color background ribbon is drawn on a canvas fixed behind the page: as you scroll, more of it is laid down across the screen in horizontal and vertical runs with rounded bends, and scrolling back up retracts it. Where it crosses itself it alternately passes over and under, and the strand underneath is cut back a little past the edge of the one on top. The route depends only on the screen size. With reduced motion enabled or JavaScript off, only its opening segment is shown.

## SolarSPELL case study

The existing SolarSPELL exhibit is available at `site/solarspell.html`, linked from Work Experience. Explore search and discovery, reader experience, usage logging, and all 11 internship commits attributed to Dospoint0 on `naifs_branch` through `6d46631`. **SolarSPELL Portfolio.html** is the same case study packaged as an offline file with its fonts, JavaScript, and SQLite engine included.

1. Open **Run the simulator** and choose **Add category**. Keep the suggested Audience category and its two values.
2. Select **Students** in the new filter to see four matching fictional records. Switch to **Hard-coded** to see the missing control.
3. Rename Language to Locale. The metadata-driven form follows the new name and keeps record associations. The fixed form still offers Language. Edit the values, remove a category, or reset to repeat the experiment.

The workbench runs the discovery queries with SQLite compiled to WebAssembly. Rust discovers categories from `metadata_type` and their values from `metadata`, and Askama renders a control for each category. The historical template went from ten select declarations in `c8612a5` (including four placeholders) to one in a category loop in `2cc4de4`. Physical log-table column discovery is separate and covered in the field notes. Custom vocabulary starts unassigned; all edits are in memory for the current visit. The source application’s databases and usage logs are excluded.

## Local development

```sh
node scripts/check.mjs
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000/. Edit `site/index.html` for résumé content and `site/portfolio.css` / `site/portfolio.js` for styling and interactions. After editing the case study, regenerate its offline edition with `node scripts/standalone.mjs`.

To run browser checks locally, install `playwright-core@1.56.1` and Chrome, then start `python3 -m http.server 8000` from the repository root and run `node scripts/browser-check.cjs`. Set `CHROME_EXECUTABLE` to use a different Chromium installation or `PORTFOLIO_TEST_URL` to point the checks at a different local URL (include the trailing slash).

## GitHub Pages

The workflow runs catalog and browser checks, publishes the tested `site/` tree to the root of `gh-pages`, and verifies the public homepage against the checkout. Push to `main` or run the workflow from the Actions tab. Relative URLs work under a GitHub Pages project path.

## Assets and provenance

D3 7.9.0, Tom Select 2.5.2, sql.js distribution commit `3067bdf1a0e292d5ad2bf2835358a5379fe878b4`, Instrument Serif, and Inter (used by the case study), and Shrikhand, DM Sans, and DM Mono (used by the homepage and social preview, subset to Latin as WOFF2) are vendored in `site/vendor/` alongside their license texts. The SolarSPELL icon is from the project’s `static/assets/images/logo_full.png`. The homepage uses a crop of [Vintage Poster with Computers by vvstudio](https://www.magnific.com/free-vector/vintage-poster-with-computers_1064906.htm). The sunset is drawn in SVG, with muted gold and teal taking their cue from [SolarSPELL’s SPELLY artwork](https://solarspell.org/students-contribute-fresh-graphics-library-content-training-tools). The schematic and monogram are drawn in code.
