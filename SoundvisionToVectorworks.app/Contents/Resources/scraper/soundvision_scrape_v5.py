#!/usr/bin/env python3
"""
Soundvision → JSON Scraper (v5)
================================
Fix vs v4: expansion loop runs with proper timing (was firing keystrokes
too fast for Soundvision to process them).

Usage:
    python3 soundvision_scrape_v5.py --reset --expand-only
        # Test expansion in isolation

    python3 soundvision_scrape_v5.py --reset --dry-run
        # Expand + collect names, no point scraping

    python3 soundvision_scrape_v5.py
        # Full scrape (resumable)

Before running:
    1. Soundvision open with project loaded, 3D Room Data view visible
    2. A surface selected so points table is populated
    3. Tree can be collapsed — script will expand it
    4. DO NOT touch keyboard/mouse during run
"""

import argparse
import json
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

import atomacos

APP_NAME_FRAGMENT = "Soundvision"
OUTPUT_ROOT = Path.home() / "Downloads" / "soundvision_export"

PARENT_NAME_PATTERNS = [
    r"^ALL$", r"^FLOOR$", r"^FOH$", r"^LL$", r"^SEATING$", r"^STAGE$",
    r"^WALL$", r"^Catawalk$", r"^Screen$", r"^Clouds$",
    r"^YZ Sym of [A-Za-z]+$",
]
PARENT_REGEX = re.compile("|".join(PARENT_NAME_PATTERNS))

# Timing — conservative defaults based on what worked manually
EXPAND_KEY_DELAY = 0.25   # between Right and Down during expansion
SCROLL_KEY_DELAY = 0.20   # between PageDown scrolls
CLICK_WAIT = 0.35         # after clicking a row
ACTIVATE_WAIT = 1.0       # after bringing app to front


# -----------------------------------------------------------------------------
# Accessibility
# -----------------------------------------------------------------------------

def safe_get(element, attr_name, default=None):
    try:
        val = getattr(element, attr_name, default)
        if callable(val):
            try:
                val = val()
            except Exception:
                return default
        return val
    except Exception:
        return default


def get_children(element):
    for attr in ("AXChildren", "AXRows"):
        children = safe_get(element, attr, None)
        if children:
            try:
                return list(children)
            except Exception:
                continue
    return []


def find_by_role(element, target_roles, max_depth=30, depth=0, results=None):
    if results is None:
        results = []
    if depth > max_depth:
        return results
    role = safe_get(element, "AXRole", "")
    if role in target_roles:
        results.append(element)
        return results
    for child in get_children(element):
        find_by_role(child, target_roles, max_depth, depth + 1, results)
    return results


def find_soundvision():
    try:
        app = atomacos.getAppRefByLocalizedName(APP_NAME_FRAGMENT)
        if app:
            return app
    except Exception:
        pass
    try:
        from AppKit import NSWorkspace
        for proc in NSWorkspace.sharedWorkspace().runningApplications():
            name = proc.localizedName() or ""
            if APP_NAME_FRAGMENT.lower() in name.lower():
                return atomacos.getAppRefByPid(proc.processIdentifier())
    except Exception:
        pass
    return None


def get_window(app):
    windows = safe_get(app, "AXWindows", []) or []
    return windows[0] if windows else None


def classify_outlines(window):
    outlines = find_by_role(window, {"AXOutline"})
    object_tree = None
    points_table = None
    for o in outlines:
        cols = safe_get(o, "AXColumns", None)
        col_count = len(cols) if cols else 0
        if col_count == 4:
            points_table = o
        elif col_count == 1:
            object_tree = o
    return object_tree, points_table


def activate_soundvision():
    script = '''
    tell application "System Events"
        set frontmost of (first process whose name contains "Soundvision") to true
    end tell
    '''
    try:
        subprocess.run(["osascript", "-e", script], check=True,
                       capture_output=True, timeout=3)
        return True
    except Exception as e:
        print(f"    [!] AppleScript activation failed: {e}")
    try:
        from AppKit import NSWorkspace, NSApplicationActivateIgnoringOtherApps
        for proc in NSWorkspace.sharedWorkspace().runningApplications():
            if APP_NAME_FRAGMENT.lower() in (proc.localizedName() or "").lower():
                proc.activateWithOptions_(NSApplicationActivateIgnoringOtherApps)
                return True
    except Exception:
        pass
    return False


# -----------------------------------------------------------------------------
# Input
# -----------------------------------------------------------------------------

def _quartz():
    from Quartz import (
        CGEventCreateKeyboardEvent, CGEventPost,
        CGEventCreateMouseEvent, kCGHIDEventTap,
        kCGEventLeftMouseDown, kCGEventLeftMouseUp, kCGMouseButtonLeft,
    )
    return {
        "CGEventCreateKeyboardEvent": CGEventCreateKeyboardEvent,
        "CGEventPost": CGEventPost,
        "CGEventCreateMouseEvent": CGEventCreateMouseEvent,
        "kCGHIDEventTap": kCGHIDEventTap,
        "kCGEventLeftMouseDown": kCGEventLeftMouseDown,
        "kCGEventLeftMouseUp": kCGEventLeftMouseUp,
        "kCGMouseButtonLeft": kCGMouseButtonLeft,
    }


def send_key(key_code):
    q = _quartz()
    down = q["CGEventCreateKeyboardEvent"](None, key_code, True)
    up = q["CGEventCreateKeyboardEvent"](None, key_code, False)
    q["CGEventPost"](q["kCGHIDEventTap"], down)
    q["CGEventPost"](q["kCGHIDEventTap"], up)


KEY_HOME = 0x73
KEY_END = 0x77
KEY_PAGE_DOWN = 0x79
KEY_DOWN = 0x7D
KEY_UP = 0x7E
KEY_RIGHT = 0x7C
KEY_LEFT = 0x7B


def click_at(x, y):
    q = _quartz()
    down = q["CGEventCreateMouseEvent"](None, q["kCGEventLeftMouseDown"], (x, y), q["kCGMouseButtonLeft"])
    up = q["CGEventCreateMouseEvent"](None, q["kCGEventLeftMouseUp"], (x, y), q["kCGMouseButtonLeft"])
    q["CGEventPost"](q["kCGHIDEventTap"], down)
    q["CGEventPost"](q["kCGHIDEventTap"], up)


def click_element_center(element):
    pos = safe_get(element, "AXPosition", None)
    size = safe_get(element, "AXSize", None)
    if not pos or not size:
        return False
    try:
        cx = pos.x + size.width / 2
        cy = pos.y + size.height / 2
        click_at(cx, cy)
        return True
    except Exception:
        return False


def click_first_row_of_tree(app):
    window = get_window(app)
    tree, _ = classify_outlines(window)
    if not tree:
        return False
    text_areas = find_by_role(tree, {"AXTextArea"})
    if not text_areas:
        return False
    first = text_areas[0]
    name = safe_get(first, "AXValue", "")
    if click_element_center(first):
        time.sleep(CLICK_WAIT)
        return str(name)
    return False


# -----------------------------------------------------------------------------
# Readers
# -----------------------------------------------------------------------------

def read_visible_points(points_table):
    all_rows = find_by_role(points_table, {"AXRow"})
    outline_rows = [r for r in all_rows if safe_get(r, "AXSubrole", "") == "AXOutlineRow"]
    points = []
    for row in outline_rows:
        children = get_children(row)
        table_row = None
        for c in children:
            if safe_get(c, "AXSubrole", "") == "AXTableRow":
                table_row = c
                break
        if not table_row and children:
            table_row = children[0]
        if not table_row:
            continue
        cells = get_children(table_row)
        if len(cells) < 4:
            continue
        name = str(safe_get(cells[0], "AXValue", "") or "")
        x = str(safe_get(cells[1], "AXValue", "") or "")
        y = str(safe_get(cells[2], "AXValue", "") or "")
        z = str(safe_get(cells[3], "AXValue", "") or "")
        if name:
            points.append({"name": name, "x": x, "y": y, "z": z})
    return points


def read_visible_object_names(object_tree):
    text_areas = find_by_role(object_tree, {"AXTextArea"})
    names = []
    for t in text_areas:
        v = safe_get(t, "AXValue", "")
        if v:
            names.append(str(v))
    return names


# -----------------------------------------------------------------------------
# EXPANSION — the rewritten version
# -----------------------------------------------------------------------------

def current_row_count(app):
    window = get_window(app)
    tree, _ = classify_outlines(window)
    if not tree:
        return 0
    return safe_get(tree, "AXRowCount", 0) or 0


def expand_object_tree(app, key_delay=EXPAND_KEY_DELAY, max_safety_steps=3000,
                       verbose=True):
    """
    Walk the object tree top-to-bottom, pressing Right Arrow to expand
    the current row and Down Arrow to move to the next.

    Termination: stop when we've pressed Down more times than the tree has rows
    AND the row count has been stable for a while.
    """
    start_count = current_row_count(app)
    if verbose:
        print(f"    [expand] initial row count: {start_count}")

    last_count = start_count
    steps_since_growth = 0
    total_steps = 0

    for i in range(max_safety_steps):
        send_key(KEY_RIGHT)
        time.sleep(key_delay)
        send_key(KEY_DOWN)
        time.sleep(key_delay)
        total_steps += 1

        # Check row count periodically
        if i % 10 == 9:
            cur = current_row_count(app)
            if verbose:
                print(f"    [expand] step {total_steps:4d}: {cur} rows"
                      f"  (+{cur - last_count})")
            if cur > last_count:
                steps_since_growth = 0
                last_count = cur
            else:
                steps_since_growth += 10

            # Stop condition: we've taken more steps than rows exist AND
            # no growth for 50 consecutive steps
            if total_steps >= cur and steps_since_growth >= 50:
                if verbose:
                    print(f"    [expand] walked past end + stable; done")
                break

    final = current_row_count(app)
    print(f"[+] Expansion: {start_count} → {final} rows (+{final - start_count})")
    return final


# -----------------------------------------------------------------------------
# Collection
# -----------------------------------------------------------------------------

def go_to_top_of_tree(app):
    """Click first row of tree to guarantee focus + position."""
    first = click_first_row_of_tree(app)
    return first


def scroll_and_collect_tree(app, expected_total, scroll_delay=SCROLL_KEY_DELAY,
                            max_iterations=500, verbose=True):
    seen = {}
    go_to_top_of_tree(app)
    # Pressing Home is not strictly needed after clicking row 0, but belt-and-braces
    send_key(KEY_HOME)
    time.sleep(scroll_delay)

    stagnant = 0
    prev = -1
    for i in range(max_iterations):
        window = get_window(app)
        tree, _ = classify_outlines(window)
        if not tree:
            time.sleep(0.1)
            continue
        items = read_visible_object_names(tree)
        new = 0
        for n in items:
            if n and n not in seen:
                seen[n] = n
                new += 1
        if verbose:
            print(f"    [tree] iter {i+1:3d}: visible={len(items):3d} "
                  f"new={new:3d} total={len(seen):4d}/{expected_total}")
        if expected_total and len(seen) >= expected_total:
            if verbose:
                print(f"    [tree] reached expected total")
            break
        if len(seen) == prev:
            stagnant += 1
            if stagnant >= 5:
                if verbose:
                    print(f"    [tree] stagnant, stopping")
                break
        else:
            stagnant = 0
        prev = len(seen)
        send_key(KEY_PAGE_DOWN)
        time.sleep(scroll_delay)
    return list(seen.values())


def scroll_and_collect_points(app, expected_total, scroll_delay=SCROLL_KEY_DELAY,
                              max_iterations=200, verbose=False):
    seen = {}
    window = get_window(app)
    _, table = classify_outlines(window)
    if not table:
        return []
    click_element_center(table)
    time.sleep(CLICK_WAIT)
    send_key(KEY_HOME)
    time.sleep(scroll_delay)

    stagnant = 0
    prev = -1
    for i in range(max_iterations):
        window = get_window(app)
        _, table = classify_outlines(window)
        if not table:
            time.sleep(0.1)
            continue
        items = read_visible_points(table)
        new = 0
        for p in items:
            k = p.get("name", "")
            if k and k not in seen:
                seen[k] = p
                new += 1
        if verbose:
            print(f"    [points] {i+1}: visible={len(items)} new={new} "
                  f"total={len(seen)}/{expected_total}")
        if expected_total and len(seen) >= expected_total:
            break
        if len(seen) == prev:
            stagnant += 1
            if stagnant >= 5:
                break
        else:
            stagnant = 0
        prev = len(seen)
        send_key(KEY_PAGE_DOWN)
        time.sleep(scroll_delay)
    return list(seen.values())


def click_object_by_name(app, target, max_iterations=500, scroll_delay=SCROLL_KEY_DELAY):
    go_to_top_of_tree(app)
    send_key(KEY_HOME)
    time.sleep(scroll_delay)

    for _ in range(max_iterations):
        window = get_window(app)
        tree, _ = classify_outlines(window)
        if not tree:
            time.sleep(0.1)
            continue
        for ta in find_by_role(tree, {"AXTextArea"}):
            v = safe_get(ta, "AXValue", "")
            if str(v) == target:
                if click_element_center(ta):
                    time.sleep(CLICK_WAIT)
                    return True
        send_key(KEY_PAGE_DOWN)
        time.sleep(scroll_delay)
    return False


# -----------------------------------------------------------------------------
# Main
# -----------------------------------------------------------------------------

def sanitize_filename(name):
    return re.sub(r"[^A-Za-z0-9_-]", "_", name)[:100]


def is_parent(name):
    return bool(PARENT_REGEX.match(name))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--expand-only", action="store_true")
    parser.add_argument("--skip-expand", action="store_true")
    parser.add_argument("--reset", action="store_true")
    parser.add_argument("--limit", type=int, default=None)
    args = parser.parse_args()

    print("=" * 70)
    print("Soundvision → JSON Scraper v5")
    print("=" * 70)

    app = find_soundvision()
    if not app:
        print("[!] Soundvision not running.")
        sys.exit(1)
    window = get_window(app)
    if not window:
        print("[!] No window.")
        sys.exit(1)
    window_title = str(safe_get(window, "AXTitle", ""))
    print(f"[+] Connected: {window_title}")

    print("\n[+] Activating Soundvision...")
    if not activate_soundvision():
        print("[!] Activation failed. Keystrokes may go to wrong app.")
        sys.exit(1)
    time.sleep(ACTIVATE_WAIT)

    print("[+] Clicking first row of object tree...")
    first = click_first_row_of_tree(app)
    if not first:
        print("[!] Could not click first row.")
        sys.exit(1)
    print(f"    Selected: '{first}'")

    tree, points_tab = classify_outlines(window)
    if not tree:
        print("[!] Object tree not found.")
        sys.exit(1)
    start_rows = safe_get(tree, "AXRowCount", 0) or 0
    pt_rows = safe_get(points_tab, "AXRowCount", 0) if points_tab else "n/a"
    print(f"[+] Object tree: {start_rows} rows (before expansion)")
    print(f"[+] Points table: {pt_rows} rows")

    m = re.search(r"\[(.+?)\]", window_title)
    project_file = m.group(1) if m else "soundvision_project"
    project_name = sanitize_filename(re.sub(r"\.(xmlp|xmls)$", "", project_file))
    out_dir = OUTPUT_ROOT / project_name
    if args.reset and out_dir.exists():
        print(f"[+] Removing: {out_dir}")
        shutil.rmtree(out_dir)
    raw_dir = out_dir / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    progress_path = out_dir / "progress.json"
    combined_path = out_dir / "combined.json"

    progress = {"completed": [], "object_names": []}
    if progress_path.exists() and not args.reset:
        existing = json.loads(progress_path.read_text())
        if len(existing.get("object_names", [])) >= 50:
            progress = existing
            print(f"[+] Resuming: {len(progress['object_names'])} cached names, "
                  f"{len(progress['completed'])} done")

    def save_progress():
        progress_path.write_text(json.dumps(progress, indent=2))

    # ---- expand ----
    if not progress["object_names"]:
        if not args.skip_expand:
            print("\n[+] Step 0: Expanding object tree...")
            print("    DO NOT touch keyboard/mouse.")
            expand_object_tree(app)

        time.sleep(0.5)
        click_first_row_of_tree(app)
        time.sleep(0.5)

        window = get_window(app)
        tree, _ = classify_outlines(window)
        expected = safe_get(tree, "AXRowCount", 0) or 0
        print(f"\n[+] Step 1: Collecting names (expect {expected})...")
        names = scroll_and_collect_tree(app, expected_total=expected)
        progress["object_names"] = names
        save_progress()
        print(f"[+] Collected {len(names)} names")
        if names:
            print(f"    First 5: {names[:5]}")
            print(f"    Last 5:  {names[-5:]}")
    else:
        names = progress["object_names"]

    if args.expand_only:
        print("\n[+] --expand-only: stopping")
        return

    leaves = [n for n in names if not is_parent(n)]
    print(f"\n[+] {len(leaves)} leaves ({len(names) - len(leaves)} parents skipped)")

    if args.dry_run:
        print("[+] Dry run complete.")
        return

    if args.limit:
        leaves = leaves[: args.limit]
        print(f"[+] --limit: first {len(leaves)}")

    print("\n[+] Step 2: Scraping points...")
    completed_set = set(progress["completed"])
    total = len(leaves)
    t_start = time.time()

    for idx, leaf_name in enumerate(leaves, 1):
        if leaf_name in completed_set:
            continue
        print(f"\n[{idx}/{total}] '{leaf_name}'")
        if not click_object_by_name(app, leaf_name):
            print(f"  [!] Not found, skipping")
            continue
        time.sleep(CLICK_WAIT)

        window = get_window(app)
        _, pt = classify_outlines(window)
        if not pt:
            print("  [.] No points table")
            continue
        expected_pts = safe_get(pt, "AXRowCount", 0) or 0
        if expected_pts == 0:
            print("  [.] 0 points")
            progress["completed"].append(leaf_name)
            save_progress()
            continue

        points = scroll_and_collect_points(app, expected_total=expected_pts)
        surface_data = {
            "name": leaf_name,
            "point_count_claimed": expected_pts,
            "point_count_read": len(points),
            "points": points,
        }
        (raw_dir / f"{sanitize_filename(leaf_name)}.json").write_text(
            json.dumps(surface_data, indent=2))
        progress["completed"].append(leaf_name)
        save_progress()

        elapsed = time.time() - t_start
        done = len(progress["completed"])
        rate = done / elapsed if elapsed else 0
        eta = (total - done) / rate if rate else 0
        status = "OK" if len(points) == expected_pts else "PARTIAL"
        print(f"  {status}: {len(points)}/{expected_pts} pts | "
              f"elapsed {elapsed:.0f}s | eta {eta:.0f}s")

    print("\n[+] Step 3: Merging...")
    combined = {"project": project_name, "window_title": window_title, "surfaces": []}
    for leaf_name in leaves:
        f = raw_dir / f"{sanitize_filename(leaf_name)}.json"
        if f.exists():
            combined["surfaces"].append(json.loads(f.read_text()))
    combined_path.write_text(json.dumps(combined, indent=2))
    total_pts = sum(len(s["points"]) for s in combined["surfaces"])
    print(f"[+] {combined_path}")
    print(f"[+] {len(combined['surfaces'])} surfaces, {total_pts} total points")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n[!] Interrupted. Progress saved.")
        sys.exit(130)
