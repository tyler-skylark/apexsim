#!/usr/bin/env python3
"""
sv_to_dxf.py — Soundvision JSON → DXF for Vectorworks
=======================================================
Reads a Soundvision scraper export (combined.json or a raw/ directory)
and writes a DXF file with one 3D polyline per acoustic surface.

Each surface category (FLOOR, WALL, STAGE, SEATING, …) becomes its own
DXF layer so you can toggle visibility in Vectorworks.

Usage:
    # From a completed combined.json
    python3 sv_to_dxf.py combined.json room.dxf

    # From a raw/ directory (scrape may be partial)
    python3 sv_to_dxf.py ~/Downloads/soundvision_export/MyProject/raw/ room.dxf

    # Auto-detect: pass the project folder
    python3 sv_to_dxf.py ~/Downloads/soundvision_export/MyProject/ room.dxf

Notes:
    - Coordinates are passed through as-is (units match your Soundvision project)
    - Points are sorted by their Soundvision point number for correct winding
    - Surfaces with fewer than 3 points are skipped (can't form a polygon)
    - The DXF origin matches Soundvision's origin (typically center of stage)
"""

import argparse
import json
import re
import sys
from pathlib import Path

import ezdxf
from ezdxf import units as dxf_units

# ---------------------------------------------------------------------------
# Layer → color mapping (standard AutoCAD color index)
# ---------------------------------------------------------------------------
LAYER_COLORS = {
    "FLOOR":   3,   # green
    "WALL":    1,   # red
    "SEATING": 4,   # cyan
    "STAGE":   5,   # blue
    "FOH":     6,   # magenta
    "LL":      2,   # yellow
    "CLOUDS":  30,  # orange
    "SCREEN":  40,
    "CATWALK": 51,
    "LAYER0":  7,   # Soundvision default layer name
}
DEFAULT_COLOR = 7  # white


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def surface_layer(name: str) -> str:
    """'YZ Sym of WALL 042' → 'WALL', 'SEATING 01' → 'SEATING'."""
    clean = re.sub(r'^YZ\s+Sym\s+of\s+', '', name, flags=re.IGNORECASE)
    m = re.match(r'^([A-Za-z][A-Za-z0-9]*)', clean)
    return m.group(1).upper() if m else "MISC"


def point_number(point_name: str) -> int:
    """'Point 42' → 42.  Returns 0 if no integer found."""
    m = re.search(r'(\d+)', point_name)
    return int(m.group(1)) if m else 0


def to_float(val) -> float:
    try:
        return float(val)
    except (TypeError, ValueError):
        return 0.0


# ---------------------------------------------------------------------------
# Data loading
# ---------------------------------------------------------------------------

def load_surfaces(source: Path) -> list[dict]:
    """
    Accept:
      - a combined.json file
      - a raw/ directory of per-surface .json files
      - a project directory (auto-finds combined.json or raw/)
    """
    source = source.expanduser().resolve()

    if source.is_file() and source.suffix == ".json":
        data = json.loads(source.read_text())
        return data.get("surfaces", [])

    if source.is_dir():
        combined = source / "combined.json"
        if combined.exists():
            data = json.loads(combined.read_text())
            surfaces = data.get("surfaces", [])
            if surfaces:
                return surfaces

        raw_dir = source / "raw"
        if not raw_dir.exists():
            raw_dir = source  # maybe we were already given raw/

        surfaces = []
        for f in sorted(raw_dir.glob("*.json")):
            try:
                surfaces.append(json.loads(f.read_text()))
            except Exception as e:
                print(f"  [!] Skipping {f.name}: {e}", file=sys.stderr)
        return surfaces

    raise ValueError(f"Cannot read source: {source}")


# ---------------------------------------------------------------------------
# Conversion
# ---------------------------------------------------------------------------

def convert(source: Path, output: Path, verbose: bool = True):
    surfaces = load_surfaces(source)
    if not surfaces:
        print("[!] No surfaces found in source.", file=sys.stderr)
        sys.exit(1)

    print(f"[+] Loaded {len(surfaces)} surface(s)")

    doc = ezdxf.new("R2010")
    msp = doc.modelspace()

    # Create layers up front
    seen_layers: set[str] = set()
    for s in surfaces:
        layer = surface_layer(s.get("name", ""))
        if layer not in seen_layers:
            color = LAYER_COLORS.get(layer, DEFAULT_COLOR)
            doc.layers.add(name=layer, color=color)
            seen_layers.add(layer)

    drawn = skipped_no_pts = skipped_few_pts = 0

    for surface in surfaces:
        name = surface.get("name", "unnamed")
        points = surface.get("points", [])

        if not points:
            skipped_no_pts += 1
            if verbose:
                print(f"  [skip] '{name}' — no points")
            continue

        # Sort by Soundvision point number for correct winding order
        pts_sorted = sorted(points, key=lambda p: point_number(p.get("name", "")))

        if len(pts_sorted) < 3:
            skipped_few_pts += 1
            if verbose:
                print(f"  [skip] '{name}' — only {len(pts_sorted)} point(s)")
            continue

        coords = [
            (to_float(p["x"]), to_float(p["y"]), to_float(p["z"]))
            for p in pts_sorted
        ]
        # Close the polygon
        coords.append(coords[0])

        layer = surface_layer(name)
        msp.add_polyline3d(coords, dxfattribs={"layer": layer})
        drawn += 1
        if verbose:
            print(f"  [draw] '{name}' → layer {layer}  ({len(coords)-1} pts)")

    doc.saveas(str(output))

    print(f"\n[+] Done: {drawn} surfaces drawn")
    if skipped_no_pts:
        print(f"    {skipped_no_pts} skipped (no points — rerun scraper to fill these)")
    if skipped_few_pts:
        print(f"    {skipped_few_pts} skipped (< 3 points)")
    print(f"[+] Output: {output}")
    print(f"\n    In Vectorworks: File > Import > Import DXF/DWG")
    print(f"    Set units to match your Soundvision project (meters or feet).")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="Convert Soundvision JSON export to DXF for Vectorworks"
    )
    parser.add_argument(
        "source",
        help="combined.json file, raw/ directory, or project folder",
    )
    parser.add_argument(
        "output",
        nargs="?",
        help="Output .dxf path (default: <source_dir>/room.dxf)",
    )
    parser.add_argument(
        "--quiet", "-q",
        action="store_true",
        help="Suppress per-surface output",
    )
    args = parser.parse_args()

    source = Path(args.source)

    if args.output:
        output = Path(args.output)
    else:
        base = source if source.is_dir() else source.parent
        output = base / "room.dxf"

    convert(source, output, verbose=not args.quiet)


if __name__ == "__main__":
    main()
