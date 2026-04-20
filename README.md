# Soundvision → Vectorworks

Extract room geometry from L-Acoustics Soundvision and import it into Vectorworks as a 3D DXF — through a single double-clickable app.

## Quick start

1. **Install dependencies** (one time):

   ```bash
   pip3 install atomacos ezdxf pyobjc
   ```

2. **Grant Accessibility permission** to the app (one time):

   `System Settings > Privacy & Security > Accessibility` → add `SoundvisionToVectorworks.app`.
   Without this, the app can't read Soundvision's data or send it keystrokes.

3. **Launch Soundvision**, open your project, switch to the **3D Room Data** view, and select any surface so the points table is populated.

4. **Double-click `SoundvisionToVectorworks.app`.**

   - If Soundvision is detected, the **Scrape & Export DXF** button enables.
   - Click it, confirm the warning, and leave the computer alone.
   - When the scrape finishes, the app auto-converts the result to `~/Downloads/soundvision_export/<project>/<project>.dxf`.
   - Click **Open Output Folder** to reveal it in Finder.

5. **Import into Vectorworks:** `File > Import > Import DXF/DWG`. Set units to match your Soundvision project (feet for US, meters for EU).

## What the app does

```
Soundvision  →  Scraper (AX API)  →  JSON  →  Converter (ezdxf)  →  room.dxf  →  Vectorworks
```

- Walks Soundvision's object tree via macOS Accessibility APIs and keystroke automation.
- Saves each surface's points to `~/Downloads/soundvision_export/<project>/raw/*.json`.
- Converts each surface into a closed 3D polyline in a DXF file.
- Surface categories become DXF layers (FLOOR, WALL, STAGE, SEATING, etc.).

## DXF layers

| Layer | Color | Contents |
|-------|-------|----------|
| FLOOR | Green | Floor surfaces |
| WALL | Red | Wall surfaces |
| SEATING | Cyan | Audience seating surfaces |
| STAGE | Blue | Stage surfaces |
| FOH | Magenta | Front-of-house area |
| LL | Yellow | Lower level |
| CLOUDS | Orange | Ceiling clouds |
| SCREEN | — | Projection screens |

## Repo layout

```
SoundvisionToVectorworks.app/    # the double-clickable app
├── Contents/
│   ├── Info.plist
│   ├── MacOS/launcher           # shell launcher
│   └── Resources/               # python scripts, bundled
│       ├── gui.py
│       ├── sv_to_dxf.py
│       └── scraper/soundvision_scrape_v5.py
app/gui.py                       # GUI source (Tkinter)
sv_to_dxf.py                     # DXF converter (importable + CLI)
scraper/soundvision_scrape_v5.py # Soundvision scraper (CLI)
build_app.sh                     # copies sources into the .app
requirements.txt
```

After editing any of the Python sources, run `./build_app.sh` to refresh the bundle.

## Command-line use (optional)

Each piece also runs standalone:

```bash
# Scraper only
python3 scraper/soundvision_scrape_v5.py

# Converter only
python3 sv_to_dxf.py ~/Downloads/soundvision_export/MyProject/ room.dxf

# GUI directly (skips .app bundle)
python3 app/gui.py
```

## Notes

- **Do not touch the keyboard or mouse while the scraper runs.** It drives Soundvision via synthetic keystrokes; any input collides with it.
- The scraper is **resumable** — if it gets interrupted, rerunning continues where it left off.
- Surfaces with fewer than 3 points are skipped (can't form a polygon).
- `YZ Sym of *` mirror surfaces go on the same layer as their originals.
- Coordinate origin and point winding match Soundvision (points sorted by Soundvision point number).

## Troubleshooting

- **"Missing Python dependencies" dialog** — run `pip3 install atomacos ezdxf pyobjc` with the same `python3` that's on your `PATH`.
- **"Operation not permitted" when reading a file** — macOS TCC is blocking access. Grant the app Full Disk Access or move the export folder out of `~/Documents/~/Desktop`.
- **Scraper says "Soundvision not running"** — launch Soundvision with a project loaded before clicking the scrape button.
- **DXF imports at wrong scale in Vectorworks** — set import units to match your Soundvision project (feet for US, meters for EU).
