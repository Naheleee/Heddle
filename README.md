<p align="center">
  <img src="Assets/Logo/Logo_3.png" alt="Heddle logo" width="400">
</p>

<p align="center">
  A browser-based, open-source design editor and<br>learning companion for rigid-heddle weaving.
</p>

<h3 align="center"><a href="https://naheleee.github.io/Heddle/">Website</a></h3>

## 📄 About

Heddle helps weavers learn the basics of weaving, design, and planning a woven pattern from the start, with everything in
one place. Create stunning custom patterns or use the ready-made ones from the librarythen
bring them to life with the loom setup instructions and the interactive step-by-step tutorial.

## 💻 What you can do

- **Design on a loom grid:**<br>
Set the warp and weft `dimensions`, then `draw`, `erase`, `fill`, or `select` and `transform` cells.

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
Use `color palettes`, create `custom palettes` and apply `horizontal`, `vertical`, or `four-way` symmetry to repeat tiles.
- **Start from an example:**<br>
Browse the built-in `pattern library`, organized into weaving design categories.
- **Save and revisit projects:**<br>
Save named patterns and keep editing state in the browser.

<p>&emsp;&emsp;
  <img src="Assets/Icons/Save_White.svg" alt="Save" width="30" height="30">
  &nbsp;
  <img src="Assets/Icons/Folder_White.svg" alt="My patterns" width="30" height="30">
  &nbsp;
</p>

- **Export and share:**<br>
Export a pattern as `PNG`, `PDF`, or `JavaScript` project file.<br>Compatible `.js` and `.mjs` project files can be reopened in the editor.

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
Follow the illustrated, seven-step `loom setup`, then use the `row-by-row weaving tutorial` for your custom pattern. The homepage contains a `visual glossary` with the must-know things for weaving.

## 🛠️ Getting started

- ### Browser App

You can use the app directly in your browser, without installing anything.<br>
Visit the web page of the <a href="https://naheleee.github.io/Heddle/App/app.html">Heddle Web App&#8599;</a>.<br>
Your patterns are saved in this browser, so they remain available on the same device.

- ### Run the site locally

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

### Editor shortcuts

| Key | Action |
| --- | --- |
| `D` | Draw |
| `E` | Erase |
| `F` | Fill |
| `S` | Select |
| `Ctrl+S` / `Cmd+S` | Save |
| `Up` / `Down` | Move between weaving rows |

## 🧩 Project structure

```text
.
├── index.html             # Homepage, quick tour, and weaving glossary
├── style.css              
├── script.js              
├── App/                   # Pattern editor Web app 
│   ├── app.html           
│   ├── app.css            
├── Tutorial/              # Illustrated loom setup
│   ├── tutorial.html      
│   ├── tutorial.css
│   └── tutorial.js
├── Weave/                 # Row-by-row weaving tutorial
│   ├── weave.html         
│   ├── weave.css
│   └── weave.js
└── Assets/                # Web app assets
    ├── Fonts/             
    ├── Icons/             
    ├── Images/            
    ├── Logo/              
    └── Patterns/          
```

## 🍰 Contributing

Contributions and suggestions are welcome.<br><br>
Contacts:<br>
hellonahele@gmail.com<br>
IG @nahelebelli_________studio

## ⚖️ License

Heddle is available under the custom Heddle Attribution License in [LICENSE](./LICENSE). You may use, modify, and redistribute the project, provided you clearly credit **Nahele Belli** as the original author and identify Heddle as the source, with a link to this repository. The license requires visible attribution in an About/Credits section or accompanying documentation. These custom terms are not an OSI-approved standard license.

<br><br>
<h3 align="center">❤ Thank you for using Heddle ❤</h3>

