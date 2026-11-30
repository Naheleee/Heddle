<p align="center">
  <img src="Assets/Logo/Logo_3.png" alt="Heddle logo" width="400">
</p>

<p align="center">
  A browser-based design editor and learning companion for rigid-heddle weaving.
</p>

<h3 align="center"><a href="https://naheleee.github.io/Heddle/">Website&#8599;</a></h3>

## About

Heddle helps weavers move from learning the basics to planning and following a woven design. 
Use the visual editor to build a pattern on a grid, save it in your browser and follow the tutorial row by row with the loom. 
The website also includes a guided warp setup and a glossary of weaving terms.

The project is built with plain HTML, CSS, and JavaScript. It runs in a modern browser and does not require a build step, framework, or package installation.

## What you can do

- **Design on a loom grid:**<br>
Set the warp and weft dimensions, then draw, erase, fill, or select and transform cells.

<p>&emsp;&emsp;
  <img src="Assets/Icons/Grid_White.svg" alt="Grid" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Pencil_White.svg" alt="Pencil" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Erase_White.svg" alt="Erase" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Fill_White.svg" alt="Fill" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Selection_White.svg" alt="Select" width="30" height="30">
</p>

- **Explore color and motifs:**<br>
Use color palettes, create custom palettes and apply horizontal, vertical, or four-way symmetry to repeat tiles.
- **Start from an example:**<br>
Browse the built-in pattern library, organized into weaving design categories.
- **Save and revisit projects:**<br>
Save named patterns and keep editing state in the browser.

<p>&emsp;&emsp;
  <img src="Assets/Icons/Save_White.svg" alt="Save" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Folder_White.svg" alt="My patterns" width="30" height="30">
  &nbsp;
</p>

- **Export and share:**<br>
Export a pattern as `PNG`, `PDF`, or `JavaScript`.<br>Compatible `.js` and `.mjs` pattern files can be also reopened in the editor.

<p>&emsp;&emsp;
  <img src="Assets/Icons/Download_White.svg" alt="Export" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Image_file_White.svg" alt="PNG" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Document_White.svg" alt="PDF" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Code_file_White.svg" alt="JavaScript" width="30" height="30">
  &nbsp;
</p>

- **Learn the process:**<br>
Follow the illustrated, seven-step warp setup, then use the row-by-row weaving tutorial of your custom pattern. The homepage contains even a visual glossary with the must-know things for weaving.

## Getting started

### <u>Browser App</u>

You can use the app directly in your browser, without installing anything.<br>
Visit the web page of the <a href="https://naheleee.github.io/Heddle/">Heddle Web App&#8599;</a>.<br>
Your patterns are saved in this browser, so they remain available on the same device.

### <u>Run the site locally</u>

Because the pattern library loads files from the project, serve the repository over HTTP rather than opening the pages directly as `file://` URLs.

1. Clone or download this repository.
2. Open a terminal in the repository root.
3. Start a local server. With Python installed, run:

   ```bash
   py -m http.server 8000
   ```

   On systems where the `py` command is unavailable, use `python -m http.server 8000`.
4. Open [http://localhost:8000](http://localhost:8000) in your browser.
5. Go to the **Web app** to create a pattern. Set the loom dimensions, choose your colors and draw on the grid. Save the pattern, then select **Weave!** to enter the setup and row-by-row guidance.

You can also serve the repository root with a local static-server extension such as Live Server in Visual Studio Code.

### <u>Editor shortcuts</u>

| Key | Action |
| --- | --- |
| `D` | Draw |
| `E` | Erase |
| `F` | Fill |
| `S` | Select |
| `Ctrl+S` / `Cmd+S` | Save |
| `Up` / `Down` | Move between weaving rows |

## Learning path

1. **Understand the vocabulary.** Read the homepage glossary for the basic loom and fabric terms.
2. **Prepare the warp.** Work through the illustrated setup steps, from threading the heddle to preparing shuttles.
3. **Plan a pattern.** Choose dimensions and colors, then create or adapt a design in the grid editor.
4. **Read the design as cloth.** Open the weaving view and follow each row. The color-pass markers indicate the weaving order and alternate their starting side between rows.

This sequence connects weaving concepts to a visual pattern: the grid represents the design, warp ends run along the loom, and each weft row is followed in turn.

## Project structure

```text
.
├── index.html             # Homepage, quick tour, and weaving glossary
├── style.css              # Homepage styles
├── script.js              # Homepage interactions
├── App/
│   ├── app.html           # Pattern editor
│   ├── app.css            # Editor styles
│   └── app.js             # Grid, palettes, saving, and export behavior
├── Tutorial/
│   ├── tutorial.html      # Illustrated warp setup
│   ├── tutorial.css
│   └── tutorial.js
├── Weave/
│   ├── weave.html         # Row-by-row weaving guide
│   ├── weave.css
│   └── weave.js
└── Assets/
    ├── Fonts/             # ABC Areal font files
    ├── Icons/             # Interface icons
    ├── Images/            # Loom, tutorial, and weaving images
    ├── Logo/              # Logo and browser icons
    └── Patterns/          # Example pattern data and previews
```

The example patterns are grouped by design family, including linear, diagonal, chessboard, crosses, diamond, herringbone, zigzag, log cabin, pied-de-poule, circle, and geometry.

## How it works

- **Frontend:** Semantic HTML pages, CSS layouts, and vanilla JavaScript; the editor and weaving guide render patterns with the HTML canvas.
- **Pattern data:** Built-in examples live in `Assets/Patterns/` as JavaScript data files with matching image previews.
- **Persistence:** The editor stores its current work, saved patterns, and custom palettes in the browser's `localStorage`. Weaving progress for the current browser session is kept in `sessionStorage`.
- **Hosting:** The site is static and can be served by any web server that serves these files. No API server or database is required.

Browser storage is local to the browser and device where you use the app; it is not cloud sync. Export important work to keep an independent copy.

## Contributing

Contributions and suggestions are welcome

## License

No license is specified in this repository. Unless a license is added, the project should not be assumed to be available for reuse, redistribution, or modification under an open-source license.
