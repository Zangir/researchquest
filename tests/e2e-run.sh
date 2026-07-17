#!/bin/bash
# ResearchQuest browser E2E — drives the real UI in headless Chrome.
#
# Chrome's headless exit flags (--timeout / --virtual-time-budget) are
# unreliable across versions, so the driver page reports its verdict by
# fetching /__e2e__/PASS_... or /__e2e__/FAIL_..., which appears in the
# static server's access log. This script polls that log, then kills Chrome.
set -u
cd "$(dirname "$0")/.."

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
if [ ! -x "$CHROME" ]; then
  echo "SKIP: Google Chrome not found — browser E2E unavailable"; exit 0
fi

PORT=8471
LOG=$(mktemp -t rq-e2e-log)
PROFILE=$(mktemp -d -t rq-e2e-profile)

python3 -m http.server $PORT --bind 127.0.0.1 >"$LOG" 2>&1 &
SERVER_PID=$!

cleanup() {
  kill "$SERVER_PID" 2>/dev/null
  [ -n "${CHROME_PID:-}" ] && kill "$CHROME_PID" 2>/dev/null
  sleep 1
  pkill -9 -f "$PROFILE" 2>/dev/null
  rm -rf "$PROFILE"
}
trap cleanup EXIT
sleep 1

"$CHROME" \
  --headless --disable-gpu --no-first-run --disable-extensions \
  --mute-audio --hide-scrollbars \
  --user-data-dir="$PROFILE" \
  "http://127.0.0.1:$PORT/tests/e2e.html" >/dev/null 2>&1 &
CHROME_PID=$!

VERDICT=""
for _ in $(seq 1 90); do
  VERDICT=$(grep -o "__e2e__/[A-Za-z0-9_.%-]*" "$LOG" | head -1)
  [ -n "$VERDICT" ] && break
  if ! kill -0 "$CHROME_PID" 2>/dev/null; then
    echo "Chrome exited before reporting a verdict"
    break
  fi
  sleep 1
done

echo "browser said: ${VERDICT:-<no verdict within 90s>}"

case "$VERDICT" in
  __e2e__/PASS_*)
    echo "E2E RESULT: OK"
    exit 0
    ;;
  *)
    echo "E2E RESULT: FAILED"
    exit 1
    ;;
esac
