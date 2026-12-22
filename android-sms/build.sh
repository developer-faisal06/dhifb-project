#!/usr/bin/env bash
# Build DHIFB SMS OTP APK manually (no Gradle) with the local JDK + Android SDK.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
TOOLS="$HOME/workspace/android-tools"
export JAVA_HOME="$TOOLS/jdk-17.0.21.1+2"
export PATH="$JAVA_HOME/bin:$PATH"
BT="$TOOLS/sdk/build-tools/34.0.0"
AJAR="$TOOLS/sdk/platforms/android-34/android.jar"
SRC="$ROOT/app/src/main"
WORK="${TMPDIR:-/tmp}/dhifb-sms-build"
VERSION_CODE="${VERSION_CODE:-1}"
VERSION_NAME="${VERSION_NAME:-1.0}"
rm -rf "$WORK"; mkdir -p "$WORK/gen" "$WORK/classes" "$WORK/dex"
"$BT/aapt2" compile --dir "$SRC/res" -o "$WORK/compiled.zip"
sed 's|<manifest |<manifest package="com.dhifb.smsotp" |' "$SRC/AndroidManifest.xml" > "$WORK/AndroidManifest.xml"
"$BT/aapt2" link -o "$WORK/unsigned.apk" -I "$AJAR" --manifest "$WORK/AndroidManifest.xml" \
  --min-sdk-version 24 --target-sdk-version 34 \
  --version-code "$VERSION_CODE" --version-name "$VERSION_NAME" \
  --java "$WORK/gen" "$WORK/compiled.zip"
find "$SRC/java" "$WORK/gen" -name "*.java" > "$WORK/sources.txt"
javac -encoding UTF-8 -source 17 -target 17 -cp "$AJAR" -d "$WORK/classes" @"$WORK/sources.txt"
"$BT/d8" --lib "$AJAR" --min-api 24 --output "$WORK/dex" $(find "$WORK/classes" -name "*.class")
(cd "$WORK/dex" && zip -q "$WORK/unsigned.apk" classes.dex)
"$BT/zipalign" -f -p 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
SECRETS="$HOME/workspace/dhifb-project/.secrets"
KS="$SECRETS/dhifb-sms-otp.keystore"
PWFILE="$SECRETS/dhifb-sms-otp-keystore.pass"
mkdir -p "$SECRETS"
if [ ! -f "$KS" ]; then
  python3 -c "import secrets;open('$PWFILE','w').write(secrets.token_urlsafe(24))"
  chmod 600 "$PWFILE"
  keytool -genkeypair -keystore "$KS" -alias dhifbsms -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$(cat "$PWFILE")" -keypass "$(cat "$PWFILE")" \
    -dname "CN=DHIFB SMS OTP, O=Darul Hadeeth Islamic Foundation Bangladesh, C=BD" >/dev/null 2>&1
  chmod 600 "$KS"
fi
mkdir -p "$HOME/workspace/your_files/dhifb-sms-otp" "$HOME/workspace/dhifb-project/public/app"
"$BT/apksigner" sign --ks "$KS" --ks-key-alias dhifbsms \
  --ks-pass "pass:$(cat "$PWFILE")" --key-pass "pass:$(cat "$PWFILE")" \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true --v4-signing-enabled false \
  --out "$HOME/workspace/your_files/dhifb-sms-otp/DHIFB-SMS-OTP.apk" "$WORK/aligned.apk"
cp "$HOME/workspace/your_files/dhifb-sms-otp/DHIFB-SMS-OTP.apk" \
   "$HOME/workspace/dhifb-project/public/app/dhifb-sms-otp.apk"
"$BT/apksigner" verify --verbose --print-certs "$HOME/workspace/your_files/dhifb-sms-otp/DHIFB-SMS-OTP.apk" | head -6 || true
"$BT/aapt2" dump badging "$HOME/workspace/your_files/dhifb-sms-otp/DHIFB-SMS-OTP.apk" | head -8 || true
ls -la "$HOME/workspace/your_files/dhifb-sms-otp/DHIFB-SMS-OTP.apk"
