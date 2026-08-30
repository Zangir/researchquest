#!/bin/bash
# ResearchQuest visual QA — captures phone- and desktop-size screenshots of
# every screen into $OUT (default: ./tests/shots). Also proves offline mode.
set -u
cd "$(dirname "$0")/.."

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
[ -x "$CHROME" ] || { echo "SKIP: Chrome not found"; exit 0; }

OUT="${1:-tests/shots}"
mkdir -p "$OUT"
PORT=8493
BASE="http://127.0.0.1:$PORT"
PROFILE=$(mktemp -d -t rq-shots)

python3 -m http.server $PORT --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER_PID=$!
cleanup() { kill $SERVER_PID 2>/dev/null; pkill -9 -f "$PROFILE" 2>/dev/null; rm -rf "$PROFILE"; }
trap cleanup EXIT
sleep 1

shot() { # shot <name> <WxH> <url>  (each capture hard-bounded to 20s)
  local name="$1" size="$2" url="$3"
  rm -f "$OUT/$name.png"
  "$CHROME" --headless --disable-gpu --no-first-run --disable-extensions \
    --mute-audio --hide-scrollbars --user-data-dir="$PROFILE" \
    --window-size="${size/x/,}" \
    --screenshot="$OUT/$name.png" "$url" >/dev/null 2>&1 &
  local cpid=$!
  local i=0
  while [ $i -lt 20 ]; do
    if ! kill -0 $cpid 2>/dev/null; then break; fi
    sleep 1
    i=$((i+1))
  done
  kill $cpid 2>/dev/null
  wait $cpid 2>/dev/null
  [ -s "$OUT/$name.png" ] && echo "ok  $name" || echo "FAIL $name"
}

# Seed the state once (demo class + fresh student Nova).
shot 00-seed "390x844" "$BASE/tests/seed-shots.html"

# Headless Chrome enforces a ~500px minimum window width (verified: at
# --window-size=390 the viewport is still 500 and the PNG gets cropped), so
# "phone" shots are captured at the true minimum — still under the app's
# 560px mobile breakpoint.
M="500x1000"   # phone (headless minimum width)
D="1280x900"   # desktop

shot 01-welcome        $M "$BASE/tests/goto.html?u=none&go=%23/"
shot 02-courses        $M "$BASE/tests/goto.html?u=Nova&go=%23/courses"
shot 03-placement-intro $M "$BASE/tests/goto.html?u=Nova&go=%23/placement-intro"
shot 04-placement-q    $M "$BASE/tests/goto.html?u=Nova&go=%23/placement"
shot 05-home-path      $M "$BASE/tests/goto.html?u=Sana&go=%23/home"
shot 06-review         $M "$BASE/tests/goto.html?u=Sana&go=%23/review"
shot 07-lesson-info    $M "$BASE/tests/goto.html?u=Aliya&go=%23/lesson/l1"
shot 08-quest          $M "$BASE/tests/goto.html?u=Aliya&go=%23/quest"
shot 09-artifact       $M "$BASE/tests/goto.html?u=Aliya&go=%23/wizard/project1"
shot 10-contests       $M "$BASE/tests/goto.html?u=Aliya&go=%23/contests"
shot 11-profile        $M "$BASE/tests/goto.html?u=Aliya&go=%23/profile"
shot 12-mentor         $M "$BASE/tests/goto.html?u=Sana&go=%23/mentor"

shot 13-ex-mcq         $M "$BASE/tests/gallery.html?ex=mcq"
shot 14-ex-mcq-bad     $M "$BASE/tests/gallery.html?ex=mcq&bad=1"
shot 15-ex-fillblank   $M "$BASE/tests/gallery.html?ex=fillblank"
shot 16-ex-match       $M "$BASE/tests/gallery.html?ex=match"
shot 17-ex-order       $M "$BASE/tests/gallery.html?ex=order"
shot 18-ex-typein-open $M "$BASE/tests/gallery.html?ex=typeinopen"

shot 19-teacher-dash   $D "$BASE/tests/goto.html?u=Ms.%20Rivera&go=%23/teacher"
shot 20-teacher-student $D "$BASE/tests/goto.html?u=Ms.%20Rivera&go=student:Aliya"
shot 21-teacher-inbox  $D "$BASE/tests/goto.html?u=Ms.%20Rivera&go=%23/teacher-inbox"
shot 22-admin-content  $M "$BASE/tests/goto.html?u=Root&go=%23/admin"
shot 23-admin-node     $M "$BASE/tests/goto.html?u=Root&go=%23/admin-node/l1"
shot 24-admin-exercise $M "$BASE/tests/goto.html?u=Root&go=%23/admin-ex/l1/l1e1"
shot 25-admin-users    $D "$BASE/tests/goto.html?u=Root&go=%23/admin-users"
shot 26-admin-data     $M "$BASE/tests/goto.html?u=Root&go=%23/admin-data"

# Offline PWA proof: prime the service worker online, kill the server,
# then load the app again — it must render from the SW cache.
shot 27-prime-sw       $M "$BASE/index.html"
sleep 2
kill $SERVER_PID 2>/dev/null
sleep 1
shot 28-OFFLINE        $M "$BASE/index.html"

echo "done → $OUT"
