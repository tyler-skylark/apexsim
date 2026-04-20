#!/bin/bash
# Rebuild SoundvisionToVectorworks.app from repo sources.
# Run this any time gui.py, sv_to_dxf.py, or the scraper change.
set -e

cd "$(dirname "$0")"
APP="SoundvisionToVectorworks.app"
RES="$APP/Contents/Resources"

mkdir -p "$RES/scraper"
cp app/gui.py                         "$RES/gui.py"
cp sv_to_dxf.py                       "$RES/sv_to_dxf.py"
cp scraper/soundvision_scrape_v5.py   "$RES/scraper/soundvision_scrape_v5.py"
chmod +x "$APP/Contents/MacOS/launcher"

# Clear quarantine so open doesn't prompt Gatekeeper each time
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true

# Nudge Launch Services to re-scan the bundle
/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister -f "$APP" 2>/dev/null || true

echo "Built: $APP"
