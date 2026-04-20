#!/usr/bin/env python3
"""
Soundvision → Vectorworks — GUI app
====================================
Wraps the scraper + DXF converter into a single double-clickable tool.

Run directly:
    python3 app/gui.py

Or launch via the SoundvisionToVectorworks.app bundle.
"""

import io
import os
import queue
import re
import subprocess
import sys
import threading
import tkinter as tk
from pathlib import Path
from tkinter import messagebox, scrolledtext, ttk

# -----------------------------------------------------------------------------
# Paths
# -----------------------------------------------------------------------------
# Works in two layouts:
#   • bundled:  Contents/Resources/{gui.py, sv_to_dxf.py, scraper/...}
#   • repo:     app/gui.py + ../sv_to_dxf.py + ../scraper/...

HERE = Path(__file__).resolve().parent
if (HERE / "scraper" / "soundvision_scrape_v5.py").exists():
    SCRAPER = HERE / "scraper" / "soundvision_scrape_v5.py"
    CONVERTER_MODULE_DIR = HERE
else:
    REPO_ROOT = HERE.parent
    SCRAPER = REPO_ROOT / "scraper" / "soundvision_scrape_v5.py"
    CONVERTER_MODULE_DIR = REPO_ROOT

DEFAULT_EXPORT = Path.home() / "Downloads" / "soundvision_export"

# Make converter importable
if str(CONVERTER_MODULE_DIR) not in sys.path:
    sys.path.insert(0, str(CONVERTER_MODULE_DIR))


# -----------------------------------------------------------------------------
# App
# -----------------------------------------------------------------------------

class App:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("Soundvision → Vectorworks")
        self.root.geometry("780x620")
        self.root.minsize(640, 480)

        # State
        self.scrape_proc: subprocess.Popen | None = None
        self.log_queue: queue.Queue[str] = queue.Queue()
        self.project_name: str | None = None
        self.export_dir: Path | None = None
        self.dxf_path: Path | None = None
        self.is_running = False

        self._build_ui()
        self._poll_log()
        self._check_soundvision()

        # Clean shutdown
        self.root.protocol("WM_DELETE_WINDOW", self._on_close)

    # ------------------------------------------------------------------ UI

    def _build_ui(self):
        # Header
        header = ttk.Frame(self.root, padding=(16, 14, 16, 6))
        header.pack(fill="x")

        ttk.Label(
            header,
            text="Soundvision → Vectorworks",
            font=("Helvetica", 20, "bold"),
        ).pack(anchor="w")

        ttk.Label(
            header,
            text="Scrape room geometry from Soundvision and export a DXF for Vectorworks.",
            foreground="#555",
        ).pack(anchor="w", pady=(2, 0))

        # Status bar
        status_frame = ttk.Frame(self.root, padding=(16, 6))
        status_frame.pack(fill="x")

        self.status_dot = tk.Canvas(status_frame, width=14, height=14,
                                    highlightthickness=0)
        self.status_dot.pack(side="left")
        self._draw_dot("gray")

        self.status_lbl = ttk.Label(status_frame, text="Checking Soundvision…",
                                    foreground="#555")
        self.status_lbl.pack(side="left", padx=(8, 0))

        # Action buttons
        actions = ttk.Frame(self.root, padding=(16, 8))
        actions.pack(fill="x")

        self.scrape_btn = ttk.Button(
            actions,
            text="  Scrape & Export DXF  ",
            command=self.start_scrape,
            state="disabled",
        )
        self.scrape_btn.pack(side="left")

        self.convert_only_btn = ttk.Button(
            actions,
            text="Convert Existing Scrape…",
            command=self.convert_existing,
        )
        self.convert_only_btn.pack(side="left", padx=(8, 0))

        self.open_btn = ttk.Button(
            actions,
            text="Open Output Folder",
            command=self.open_output,
            state="disabled",
        )
        self.open_btn.pack(side="left", padx=(8, 0))

        self.cancel_btn = ttk.Button(
            actions,
            text="Cancel",
            command=self.cancel_scrape,
            state="disabled",
        )
        self.cancel_btn.pack(side="right")

        # Warning banner
        warn = ttk.Frame(self.root, padding=(16, 2))
        warn.pack(fill="x")
        ttk.Label(
            warn,
            text=("⚠︎  During scraping, the app drives Soundvision via keyboard + mouse. "
                  "Do not touch the computer until it finishes."),
            foreground="#b85000",
            wraplength=720,
            justify="left",
        ).pack(anchor="w")

        # Log area
        log_frame = ttk.Frame(self.root, padding=(16, 8, 16, 8))
        log_frame.pack(fill="both", expand=True)

        self.log = scrolledtext.ScrolledText(
            log_frame,
            wrap="word",
            height=18,
            font=("Menlo", 11),
            background="#1e1e1e",
            foreground="#e0e0e0",
            insertbackground="#e0e0e0",
            relief="flat",
            borderwidth=0,
        )
        self.log.pack(fill="both", expand=True)
        self.log.tag_config("ok", foreground="#7bd88f")
        self.log.tag_config("warn", foreground="#ffb86c")
        self.log.tag_config("err", foreground="#ff6e6e")
        self.log.tag_config("hdr", foreground="#8fd3ff")

        self._log_line(
            "Ready. Launch Soundvision, load a project, open the 3D Room Data view,\n"
            "and select any surface so the points table is populated.",
            "hdr",
        )

        # Progress bar (hidden until running)
        self.progress = ttk.Progressbar(self.root, mode="indeterminate")

    def _draw_dot(self, color: str):
        self.status_dot.delete("all")
        self.status_dot.create_oval(2, 2, 12, 12, fill=color, outline=color)

    # ------------------------------------------------------------ Logging

    def _log(self, msg: str, tag: str = ""):
        """Enqueue a log message (thread-safe)."""
        self.log_queue.put((msg, tag))

    def _log_line(self, msg: str, tag: str = ""):
        """Direct-write (main thread only)."""
        if tag:
            self.log.insert("end", msg + "\n", tag)
        else:
            self.log.insert("end", msg + "\n")
        self.log.see("end")

    def _poll_log(self):
        try:
            while True:
                msg, tag = self.log_queue.get_nowait()
                self._log_line(msg, tag)
        except queue.Empty:
            pass
        self.root.after(80, self._poll_log)

    # ------------------------------------------------------ Soundvision check

    def _check_soundvision(self):
        """Poll whether Soundvision is running; update status indicator."""
        if self.is_running:
            # Don't interfere while scraping
            self.root.after(2000, self._check_soundvision)
            return

        try:
            script = (
                'tell application "System Events" to '
                'return (exists (first process whose name contains "Soundvision"))'
            )
            result = subprocess.run(
                ["osascript", "-e", script],
                capture_output=True, text=True, timeout=3,
            )
            is_running = result.stdout.strip() == "true"
        except Exception:
            is_running = False

        if is_running:
            self._draw_dot("#2ecc71")
            self.status_lbl.config(text="Soundvision is running",
                                   foreground="#2ecc71")
            self.scrape_btn.config(state="normal")
        else:
            self._draw_dot("#e74c3c")
            self.status_lbl.config(
                text="Soundvision not running — launch it and load a project",
                foreground="#e74c3c",
            )
            self.scrape_btn.config(state="disabled")

        self.root.after(2500, self._check_soundvision)

    # --------------------------------------------------------------- Scrape

    def start_scrape(self):
        msg = (
            "Ready to scrape Soundvision.\n\n"
            "Checklist:\n"
            "  • Soundvision is frontmost with a project loaded\n"
            "  • The 3D Room Data view is visible\n"
            "  • A surface is selected (points table is populated)\n\n"
            "DO NOT touch the keyboard or mouse while scraping.\n"
            "Large projects may take many minutes.\n\n"
            "Continue?"
        )
        if not messagebox.askyesno("Start Scrape", msg, parent=self.root):
            return

        self.is_running = True
        self.scrape_btn.config(state="disabled")
        self.convert_only_btn.config(state="disabled")
        self.cancel_btn.config(state="normal")
        self.open_btn.config(state="disabled")
        self.progress.pack(fill="x", padx=16, pady=(0, 12))
        self.progress.start(10)

        self.log.delete("1.0", "end")
        self._log_line("═" * 70, "hdr")
        self._log_line("Starting scrape", "hdr")
        self._log_line("═" * 70, "hdr")

        t = threading.Thread(target=self._run_scrape, daemon=True)
        t.start()

    def _run_scrape(self):
        try:
            # Launch scraper as subprocess so existing logic is untouched.
            # -u = unbuffered output, required for live log streaming.
            self.scrape_proc = subprocess.Popen(
                [sys.executable, "-u", str(SCRAPER)],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1,
            )

            for line in self.scrape_proc.stdout:  # type: ignore[union-attr]
                line = line.rstrip()
                tag = self._classify_line(line)
                self._log(line, tag)
                # Extract project name from "[+] Connected: [Foo.xmls]"
                if self.project_name is None and "Connected:" in line:
                    m = re.search(r"\[(.+?)\]", line)
                    if m:
                        raw = m.group(1)
                        self.project_name = re.sub(r"\.(xmlp|xmls)$", "", raw)
                        self.project_name = re.sub(
                            r"[^A-Za-z0-9_-]", "_", self.project_name)[:100]

            self.scrape_proc.wait()
            code = self.scrape_proc.returncode

            if code == 0:
                self._log("", "")
                self._log("═" * 70, "hdr")
                self._log("Scrape finished — converting to DXF…", "hdr")
                self._log("═" * 70, "hdr")
                self._run_convert_for_project()
            elif code == 130:
                self._log("\n[!] Scrape cancelled.", "warn")
            else:
                self._log(f"\n[!] Scraper exited with code {code}", "err")
        except FileNotFoundError:
            self._log(f"[!] Scraper not found at {SCRAPER}", "err")
        except Exception as e:
            self._log(f"\n[!] Error: {e}", "err")
        finally:
            self.scrape_proc = None
            self.root.after(0, self._scrape_done)

    def _classify_line(self, line: str) -> str:
        if "[!]" in line:
            return "err"
        if "PARTIAL" in line or "skipping" in line.lower():
            return "warn"
        if line.startswith("[+]") or "OK:" in line:
            return "ok"
        return ""

    def _scrape_done(self):
        self.is_running = False
        self.scrape_btn.config(state="normal")
        self.convert_only_btn.config(state="normal")
        self.cancel_btn.config(state="disabled")
        self.progress.stop()
        self.progress.pack_forget()

    def cancel_scrape(self):
        if self.scrape_proc and self.scrape_proc.poll() is None:
            self._log("\n[!] Cancel requested — terminating scraper…", "warn")
            try:
                self.scrape_proc.terminate()
            except Exception as e:
                self._log(f"[!] Could not terminate: {e}", "err")

    # -------------------------------------------------------------- Convert

    def _run_convert_for_project(self):
        """Convert the just-scraped project to DXF."""
        if not self.project_name:
            self._log("[!] Could not determine project name from scraper output.",
                      "err")
            return

        source = DEFAULT_EXPORT / self.project_name
        if not source.exists():
            self._log(f"[!] Export folder not found: {source}", "err")
            return

        self._convert_from_source(source)

    def convert_existing(self):
        """User-triggered conversion of a previously scraped project."""
        from tkinter import filedialog
        initial = str(DEFAULT_EXPORT if DEFAULT_EXPORT.exists() else Path.home())
        folder = filedialog.askdirectory(
            title="Select a Soundvision export folder",
            initialdir=initial,
            parent=self.root,
        )
        if not folder:
            return

        source = Path(folder)
        self.log.delete("1.0", "end")
        self._log_line("═" * 70, "hdr")
        self._log_line(f"Converting: {source}", "hdr")
        self._log_line("═" * 70, "hdr")
        self.project_name = source.name
        self._convert_from_source(source)

    def _convert_from_source(self, source: Path):
        output = source / f"{source.name}.dxf"

        # Import converter; capture its stdout to stream into the log
        try:
            from sv_to_dxf import convert  # type: ignore
        except Exception as e:
            self._log(f"[!] Cannot import converter: {e}", "err")
            return

        buf = io.StringIO()
        old_stdout = sys.stdout
        sys.stdout = buf
        try:
            try:
                convert(source, output, verbose=True)
                ok = True
            except SystemExit:
                # convert() may call sys.exit() if nothing to draw
                ok = False
            except Exception as e:
                sys.stdout = old_stdout
                self._log(f"[!] Conversion failed: {e}", "err")
                return
        finally:
            sys.stdout = old_stdout

        for line in buf.getvalue().splitlines():
            self._log(line, "ok" if line.startswith("[+]") else "")

        if ok and output.exists():
            self.dxf_path = output
            self.export_dir = source
            self.open_btn.config(state="normal")
            self._log("", "")
            self._log(f"✓ DXF saved to:\n  {output}", "ok")
            self._log(
                "\nImport in Vectorworks: File > Import > Import DXF/DWG\n"
                "Set units to match your Soundvision project (feet or meters).",
                "hdr",
            )

    # ------------------------------------------------------------ Open/close

    def open_output(self):
        if self.export_dir and self.export_dir.exists():
            subprocess.run(["open", str(self.export_dir)])

    def _on_close(self):
        if self.is_running and self.scrape_proc:
            if not messagebox.askyesno(
                "Quit",
                "A scrape is still running. Quit anyway?",
                parent=self.root,
            ):
                return
            try:
                self.scrape_proc.terminate()
            except Exception:
                pass
        self.root.destroy()


# -----------------------------------------------------------------------------
# Entry
# -----------------------------------------------------------------------------

def main():
    # Bring window to front on macOS when launched from Finder
    if sys.platform == "darwin":
        try:
            subprocess.run(
                ["osascript", "-e",
                 f'tell application "System Events" to set frontmost of '
                 f'(first process whose unix id is {os.getpid()}) to true'],
                capture_output=True, timeout=2,
            )
        except Exception:
            pass

    root = tk.Tk()
    try:
        # Slightly nicer ttk look on macOS
        style = ttk.Style(root)
        if "aqua" in style.theme_names():
            style.theme_use("aqua")
    except Exception:
        pass

    App(root)
    root.mainloop()


if __name__ == "__main__":
    main()
