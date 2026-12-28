#!/bin/bash
# Builds and signs the APK. Usage: ./build.sh OUTPUT.apk [personal.js]
# Needs: apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23, a JDK and python3,
# plus release.keystore and keystore.properties (PASS=...) beside this file. Never commit those two.
# personal.js puts one person's own gym sheets into the build. Never publish an APK built that way.
set -e; OUT="$(realpath -m "${1:?output file}")"; PERS="${2:+$(realpath "$2")}"; cd "$(dirname "$0")"
J=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf build; mkdir -p build/gen build/classes; cp -r assets build/assets
if [ -n "$PERS" ]; then cp "$PERS" build/assets/personal.js; else echo '/* no sheets built in */' > build/assets/personal.js; fi
echo "const APP=$(cat version.json);" > build/assets/version.js
VC=$(python3 -c 'import json;print(json.load(open("version.json"))["code"])'); VN=$(python3 -c 'import json;print(json.load(open("version.json"))["version"])')
aapt package -f -m -J build/gen -M AndroidManifest.xml -S res -I $J
javac -nowarn -source 8 -target 8 -bootclasspath $J -d build/classes $(find src build/gen -name '*.java')
dalvik-exchange --dex --output=build/classes.dex build/classes
aapt package -f -M AndroidManifest.xml --version-code "$VC" --version-name "$VN" -S res -A build/assets -I $J -F build/u.apk
(cd build && aapt add u.apk classes.dex)
zipalign -f 4 build/u.apk build/a.apk
. ./keystore.properties
apksigner sign --ks release.keystore --ks-key-alias workout --ks-pass "pass:$PASS" --out "$OUT" build/a.apk
rm -f "$OUT.idsig"
