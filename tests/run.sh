#!/bin/bash
# ResearchQuest test runner — uses macOS JavaScriptCore (jsc), no Node needed.
set -u
cd "$(dirname "$0")/.."

JSC="/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
if [ ! -x "$JSC" ]; then
  JSC="$(xcrun --find jsc 2>/dev/null || true)"
fi
if [ -z "${JSC:-}" ] || [ ! -x "$JSC" ]; then
  echo "ERROR: jsc (JavaScriptCore) not found"; exit 2
fi

BUNDLE="$(mktemp -t rq-tests).js"

# Order matters: core → data → UI (syntax/load check only) → test lib → tests.
cat \
  js/core/util.js \
  js/core/srs.js \
  js/core/engine.js \
  js/core/store.js \
  js/core/teacher.js \
  js/core/validate.js \
  js/data/concepts.js \
  js/data/lessons.js \
  js/data/chapter.js \
  js/data/writing.js \
  js/data/startup.js \
  js/data/quests.js \
  js/data/courses.js \
  js/core/demo.js \
  js/ui/player.js \
  js/ui/views-auth.js \
  js/ui/views-student.js \
  js/ui/views-quest.js \
  js/ui/views-teacher.js \
  js/ui/views-admin.js \
  js/app.js \
  tests/lib.js \
  tests/test-core.js \
  tests/test-store.js \
  tests/test-content.js \
  tests/test-teacher-demo.js \
  tests/test-flows.js \
  tests/test-admin.js \
  > "$BUNDLE"

echo "testSummary();" >> "$BUNDLE"

OUTPUT="$("$JSC" "$BUNDLE" 2>&1)"
STATUS=$?
echo "$OUTPUT"

# index.html asset reference check (all referenced files must exist).
python3 - <<'PY'
import re, sys, os
html = open("index.html").read()
refs = re.findall(r'(?:src|href)="([^"]+)"', html)
missing = [r for r in refs if not r.startswith(("http", "data:")) and not os.path.exists(r)]
if missing:
    print("MISSING ASSETS:", missing)
    sys.exit(1)
print(f"index.html: all {len([r for r in refs if not r.startswith(('http','data:'))])} local asset references resolve")
PY
PYSTATUS=$?

rm -f "$BUNDLE"

if [ $STATUS -ne 0 ] || [ $PYSTATUS -ne 0 ] || ! echo "$OUTPUT" | grep -q "ALL TESTS PASSED"; then
  echo "RESULT: FAILED"
  exit 1
fi
echo "RESULT: OK"
