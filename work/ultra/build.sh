#!/bin/bash
set -eu
cd "$(dirname "$0")"
: "${ANDROID_JAR:?Set ANDROID_JAR to platform android.jar}"
: "${KEYSTORE:?Set KEYSTORE to a local signing key}"
mkdir -p build/classes build/dex
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$ANDROID_JAR" -d build/classes android/MainActivity.java
d8 --min-api 26 --lib "$ANDROID_JAR" --output build/dex build/classes/studio/dune/longshaultra/*.class
aapt2 compile --dir android/res -o build/resources.zip
aapt2 link build/resources.zip -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A web -o build/game.apk
(cd build/dex && zip -q ../game.apk classes.dex)
zipalign -f 4 build/game.apk build/aligned.apk
apksigner sign --ks "$KEYSTORE" --ks-pass env:KS_PASS --out build/Longsha.apk build/aligned.apk
apksigner verify --verbose build/Longsha.apk
