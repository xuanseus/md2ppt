# MD2PPT

[中文](README.md) · [Component reference](docs/components.md) · [Layout recipes](docs/layouts.md) · [Demo deck](md/components-ppt.md)

Write interactive web slides in Markdown. The development server opens a visual component studio. The production build opens your presentation. Each slide fits one screen, with a single timeline for clicks, wheel gestures, touch and keyboard input.

Try the [interactive web demo](md/workshop-ppt.md). Toggle the language on slide 2, jump to a section on slide 3, follow the highlighted code on slide 8, then run a timed exercise and download your own page on slide 10.

- **100 components in 13 categories** including charts, code, images, teaching tools, project planning and a whiteboard.
- **30 editable layouts** for visual stories, openings and closings, reports, proposals, developer talks and classes.
- **28 entrances, 4 transitions and 6 illustrated backgrounds** plus solid and automatic backgrounds. The player follows the system preference for reduced motion.
- **7 theme families with 42 palettes** shared by thumbnails, live previews and the player.

## Get started

Development uses Node.js and npm. This project has been tested with Node.js 22.17.

```sh
npm ci
npm run dev
```

Use the port printed in the terminal if 5173 is busy.

| Open | Purpose |
| --- | --- |
| [Document library](http://localhost:5173/#library) | Organize Markdown articles and slide decks in folders, edit in tabs and present from the outline |
| [Component studio](http://localhost:5173/#studio/bento) | Select a component, tune the parameters and copy the Markdown |
| [Layout studio](http://localhost:5173/#layout/field) | Start from a complete composition |
| [Project copy](http://localhost:5173/#project/1) | Insert components and layouts into an editable copy of your project |
| [Demo](http://localhost:5173/#demo/1) | Try the 15 core components across 9 slides |
| [Alpine journal](http://localhost:5173/#showcase/1) | Try linked charts, a draggable image comparison and a code walkthrough across 12 slides · [Markdown](md/追光手记-ppt.md) |
| [Component tour](http://localhost:5173/#catalog/1) | Try the 100 components one slide at a time |
| [Layout tour](http://localhost:5173/#layouts/1) | Browse all 30 compositions |
| [Project deck](http://localhost:5173/#deck/1) | Present the file selected in `.env`, with live reload |

In either tour, press `Esc` to edit the current example. Page numbers in links start at 1.

### Document library and keyboard shortcuts

Open 文稿库 next to the MD2PPT icon in the top-left corner on desktop or mobile. Search names and text, star documents, switch tabs or browse the file tree. Use `[[note]]` or `[[folder/note|title]]` to link notes. The right panel shows headings, outgoing links and backlinks. A transcript and its sibling `-ppt.md` deck link to one another. Update references after changing a file's name or directory.

- In development the local library reads and writes `md/`. Creating, importing, moving, trashing and restoring files affect that directory. Saving checks the last known contents on disk. The project entry and built-in examples have fixed paths. The trash lives in `md/.md2ppt-trash/`. Hidden folders, links, `assets` and files over 8 MB are skipped.
- In `dist/studio.html` the library uses browser storage. Download your files before clearing browser data. In both modes save drafts before closing the browser tab. A status label distinguishes local files from browser storage.
- In Source or Split view, insert a component or layout and use 匹配动效 to add missing motion settings to the draft. Choose a slide in the outline and click 放映 to present from there. Esc returns to the same page. The status bar exports a standalone HTML file.
- The keyboard icon lists commands based on [Typora shortcuts](https://support.typora.io/Shortcut-Keys/). On Windows, use Ctrl+P for quick open, Ctrl+S to save, Ctrl+/ for source mode, Ctrl+F/H to find or replace, Ctrl+1 through Ctrl+6 for headings, Ctrl+B/I/U for formatting and Ctrl+Shift+K for a code block. macOS uses its own bindings. Some browsers intercept reserved shortcuts, so the command list is also clickable.

### Compose in the studio

1. Press `/` to search by name, purpose or component ID. Browse thumbnails by category, star favorites or export the filtered originals as a single Markdown deck.
2. Click a card in the preview or use the inspector dropdown to select a nested component. Changes appear in the Markdown editor. Moving the caret to another slide switches the preview and the inspector.
3. Insert a component into the current slide, at the caret, after this slide or at the end of the deck. To nest it, place the caret on a blank line inside a container. Preview starts on the current slide.
4. Use `Ctrl / ⌘ + Z` to undo, and `Ctrl / ⌘ + Shift + Z` to redo. Each example has its own draft in session storage. **Copy or download your work before closing the tab.**

The studio leaves your project file untouched. “打开 MD” reads a local Markdown file in the browser for a temporary presentation. Relative asset URLs resolve against the current page. Use the project assets directory for decks with local images and videos.

Use the toolbar’s appearance menu (界面外观) to follow the system or choose a light or dark editor. The deck keeps its own palette. Reduce Transparency (减少透明度) applies to both the studio and the player and is also available in presentation settings. These preferences stay in your browser. On narrow screens, use the floating bottom bar to browse resources and the sliders beside the preview to adjust settings.

### Compose in a project copy

Choose “编辑文稿副本” from the presentation menu. Select a page beneath the preview. In this mode a component is added to the current slide and a layout is inserted as a new slide immediately after it. The inspector can change the title, layout, background and entrance on slides with headings.

An untouched copy follows live source updates. After you make changes, the studio keeps the draft until you reset it. Preview starts on the current page. “放映副本” presents the copy from slide one. The adjacent menu can still open the original project. Download your copy before closing the tab.

### Export one HTML file

Select “导出 HTML” in the header. In the project copy, this exports the entire edited draft. In the component or layout studio, the main button exports the original project. Use “放映选项” to export the current example or the last local Markdown file.

Open the downloaded HTML to start presenting. The player includes the selected palette, animations, interactive controls and referenced local media. It has no editor. Move the pointer to the bottom to reveal the controls, or press `F` for fullscreen. External reference links still need a connection.

## Markdown

The following deck links a counter to a progress bar, then introduces a two-step walkthrough and a final card.

```markdown
# Open day {layout: cover, scene: hills, anim: fade-up}

We have room for 20 visitors.

---

## How many seats are left?

:::counter {title: Reservations, value: 6, min: 0, max: 20, bind: people}
:::progress {title: Occupancy, type: bar, bind: people, factor: 5}
:::
:::

---

## Check in

:::grid {cols: 2, gap: 16, anim: stagger-up}
:::steps {mode: hide}
- Check | Find the reservation
- Confirm | Count the visitors
:::
:::card {title: Come in, tone: accent, trigger: step, anim: pop}
Please follow the corridor on the right.
:::
:::
```

- Outside directives and fenced code, a line containing `---` starts a new slide. Headings from `#` to `######` normally start slides. Under a heading with a `layout`, deeper headings without their own layout stay on that slide.
- Start a block with `:::name {key: value}` and close each level with `:::` on its own line. Quote values containing commas. Containers such as `grid`, `bento` and `card` support nesting. Use `####` for panels in `tabs`, `accordion` and `split`.
- Grid children accept `span` and `rows`. Use `bind` to share a value within a slide and `factor` to scale it. Give linked controls the same range and step size.
- `trigger: step` waits for an advance. Set `anim`, `ease`, `duration`, `delay` and `stagger` for entrances. Times are in milliseconds. Panels have local steps. `anim: none` disables an entrance.
- Use `advance: step` for guided charts, doughnuts and radar plots. Give `scatter`, `treemap`, `slope`, `kpi` and `table` the same `sync` group to link selections by unique label. The table uses its first column, even after sorting.
- A slide's `caption` sets the overview label. Use `title`, `label` and `frame` on grids, `treatment: print` on photo cards, and `variant: cinema` on a single hero. In `code-focus` the pipe-separated `notes` follow the line groups.
- Set `advance: step` on `tabs` or `code-tabs` to switch panels with a presentation remote. Heading options such as `{design: workshop, home: 2, transition: depth}` set a classroom layout, a link back to slide 2 and a transition. Choose from `glide`, `dissolve`, `depth` and `cut`.
- Heading metadata can include `{label: Chapter 2, scene: orbit}`. Backgrounds are `auto`, `plain`, `wave`, `orbit`, `hills`, `mesh`, `dots` and `pixels`.
- A standalone HTML `<img>` or `<video>` can create a media slide. Keep images in the text with `![Description](./assets/photo.jpg)`. Built-in [sample images](docs/asset-notes.md) are called `summit`, `lake` and `ridge`.
- Fenced code preserves literal headings and directives. JavaScript, TypeScript, HTML, CSS, JSON, Java, Python, Shell and SQL have bundled highlighting. Other languages render as plain text. Terminal blocks show simulated input and output.

Common existing tags including `{layout: cover}`, `{layout: two-column}`, `{layout: stats-grid}` and `{anim: fade-in-up}` still work in the unified renderer. Some visual details and exit effects have changed. IDs such as `field` identify recipes in the studio. Copy the recipe's Markdown into your deck.

In a client that supports project skills, provide a draft or invoke `/md2ppt`. The [generation skill](.agents/skills/md2ppt/SKILL.md) selects real component and layout examples, writes a sibling `-ppt.md`, adds motion, validates the result and opens the standalone player. The client handles the editorial work when you send a draft. A file added to the project is also available in the library.

Use `npm run md2ppt -- catalog` to list the current registry and `npm run md2ppt -- examples source-result browser` to inspect examples. For an authored deck, `npm run md2ppt -- show "md/talk-ppt.md" --motion` fills missing motion fields, exports the HTML and prints a temporary local URL. Omit `--motion` to preserve every source byte. Add `--no-serve` for export only. The project configuration and `dist/` stay untouched.

## Present

Slides scale to fit one screen. Split dense slides to keep text readable. The studio, editor and overview remain scrollable.

| Input | Action |
| --- | --- |
| Click the slide background, wheel down once, Space, `→`, `↓` or swipe left | Advance one step, then move on when the slide is complete |
| Wheel up once, `←`, `↑` or swipe right | Step back, including to the end of the previous slide |
| `PageUp` / `PageDown`, `Home` / `End` | Skip directly to the previous, next, first or last slide |
| `O`, page number and Enter | Open the overview, jump to a slide |
| `R` / `P` / `F` | Replay the slide, toggle autoplay at 3 seconds per step, toggle fullscreen |
| `K` / `T` / `A` / `S` | Cycle family, palette, transition or slide zoom |
| `Esc` | Cancel a jump, close a dialog or exit fullscreen. In a studio preview it can also return to the editor |

Move the pointer to the bottom or tap the lower edge to reveal the glass Dock. Tap the family, palette or zoom button to cycle through options. Hold for half a second, slide to an option and release to select it. Release outside to cancel. You can also right-click a button or focus it and use the up and down arrow keys, Enter and Esc.

The zoom levels are 1×, 1.25× (default) and 1.5×. The player limits magnification to the available margins to keep the whole slide visible. Changes preserve the current slide, step and quiz answers.

Click the page number in the Dock or press `O` to open the overview. Search by title or original slide number. Press Enter to open a single match. Escape clears the search first, then closes the overview.

Trackpad inertia is grouped into one gesture. Buttons, links, sliders and drawing controls handle their own input. Tab moves between interactive elements.

## Configure and distribute

The project defaults to `md/components-ppt.md`. Copy `.env.example` to `.env` to choose a different document and assets directory. Git ignores local settings, personal files and media in `md/`, `dist/`, `exports/` and review screenshots. Only the three bundled demo decks are tracked in `md/`.

```env
VITE_MD_FILE_PATH=md/components-ppt.md
VITE_ASSETS_PATH=md/assets
```

Restart the dev server after changing configuration. Saving the selected Markdown file updates the project deck live. Use `./assets/` for local images, audio and video. Export reports missing or remote media so you can put the files in the configured directory and update their paths.

```sh
npm run check:deck         # Check syntax, links between slides, answers, code ranges, demo sync and local media
npm run export             # Export the configured deck to exports/<title>.html
npm run export -- "md/workshop-ppt.md"
npm run build
npm run preview
```

- Run `npm run check:deck -- "md/my-ppt.md"` to check another deck. This read-only command counts slides, steps, component types and local media. Rehearse the result to check legibility and content.
- Run `npm run export:gallery` to create `追光手记.html`, `组件巡览.html` and `布局巡览.html` under `exports/`. Each file plays independently, with 12, 100 and 30 slides respectively. Press `O` to search the overview.
- Share `dist/index.html` on its own. It uses the same standalone player as `npm run export`.
- Open `dist/studio.html` for a copy of the deck you can edit and export again. To read updated files from disk, run the launcher and edit the copy with the original filename in `dist/`. The visible page checks for changes about every 500 ms. Close the terminal to stop the server.
- Copy any edits back to the source before rebuilding, since builds regenerate `dist/`. Opening the HTML directly always uses the embedded snapshot.

| Platform | Launcher | Runtime |
| --- | --- | --- |
| Windows | `dist/start.bat` | Windows PowerShell |
| macOS | `dist/start.command` | Bash and Perl |
| Linux | `bash dist/start.sh` | Bash and Perl |

### Typography

Latin text and numbers use the local Helvetica Neue, Helvetica or Arial. A variable subset of [Source Han Sans CN 2.005](https://github.com/adobe-fonts/source-han-sans) covers the Chinese text in the gallery, studio and bundled decks. Other characters fall back to installed CJK fonts. Code keeps a monospaced face.

To extend the offline character set, use the original `SourceHanSansCN-VF.ttf` file and FontTools with WOFF support. Run `python scripts/subset-font.py SourceHanSansCN-VF.ttf another-deck.md` and rebuild. The renamed subset, MD2PPT Han, includes [OFL 1.1](src/fonts/OFL.txt). Routine builds do not need Python.

## Extend and verify

`src/engine/` compiles Markdown into slides, component trees and steps. `src/stage/` renders all three presentation surfaces. `src/player/` handles input and transitions. `src/studio/` contains the visual editor. `src/ui/` provides shared glass materials, appearance preferences and search controls.

Register fields and examples in `src/blocks/catalog.ts`, `extensions.ts` or `families/*.ts`. Add a matching Vue view to `src/blocks/views/` and an icon in `src/studio/presets.ts`. Compose layouts in `src/studio/layouts.ts`. Update the relevant count assertions and regenerate the reference.

```sh
npm run docs       # Generate the component and layout guides
npm run check      # Check types, tests, docs, live reload, build and single-file output
```

Vue 3 · TypeScript · Vite · marked · DOMPurify · Shiki · GSAP · [MIT](LICENSE)
