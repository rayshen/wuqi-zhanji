set -eu
source work/env.sh
export KEYSTORE="$PWD/work/longsha.p12" KS_PASS="$(cat work/keypass)"
for f in work/game/web/*.js; do node --check "$f"; done
(cd work/game; node bundle.cjs; bash build.sh)
cp work/game/build/Longsha.{html,apk} outputs/
aapt2 dump badging outputs/Longsha.apk |head -15
ls -lh outputs
