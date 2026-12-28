<!-- workline
sources: [android/app/build.gradle, android/gradle.properties, .gitignore]
checked: 04fcb2e
verified: agent:documentalist
-->
# 🔐 Signing Release APK - ReverseSing

This guide helps you build and sign a release APK for uploading to GitHub Releases or sharing with testers.

## 1) Create a keystore (one-time)

Create it outside the clone, in a folder of your own, where no git command can reach it:

```bash
mkdir -p ~/keystores
keytool -genkeypair -v -keystore ~/keystores/reversesing-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias reversesing
```

- Keep this file private, and keep a backup: losing it means you can no longer publish updates signed with the same key.
- Never copy it into the repository.

## 2) Add signing properties (outside the repository)

Put the four properties in `~/.gradle/gradle.properties`, Gradle's own file for your user, outside every repository (create it if it does not exist). Do not put them in `android/gradle.properties`: that file is tracked by git.

`REVERSESING_STORE_FILE` must be the full path to the keystore: Gradle does not expand `~` there. For example:

```
REVERSESING_STORE_FILE=/home/you/keystores/reversesing-release.jks
REVERSESING_STORE_PASSWORD=your_store_password
REVERSESING_KEY_ALIAS=reversesing
REVERSESING_KEY_PASSWORD=your_key_password
```

### On CI, without a file

Give the same four values as environment variables (as secrets of your CI); Gradle reads each `ORG_GRADLE_PROJECT_<name>` variable as the project property `<name>`:

- `ORG_GRADLE_PROJECT_REVERSESING_STORE_FILE`
- `ORG_GRADLE_PROJECT_REVERSESING_STORE_PASSWORD`
- `ORG_GRADLE_PROJECT_REVERSESING_KEY_ALIAS`
- `ORG_GRADLE_PROJECT_REVERSESING_KEY_PASSWORD`

## 3) Configure signing in build.gradle

Edit `android/app/build.gradle` inside `android {}` and add:

```
signingConfigs {
    release {
        if (project.hasProperty('REVERSESING_STORE_FILE')) {
            storeFile file(REVERSESING_STORE_FILE)
            storePassword REVERSESING_STORE_PASSWORD
            keyAlias REVERSESING_KEY_ALIAS
            keyPassword REVERSESING_KEY_PASSWORD
        }
    }
}
```

Then, in the existing `buildTypes { release { … } }`, beside `minifyEnabled false`, add:

```
if (project.hasProperty('REVERSESING_STORE_FILE')) {
    signingConfig signingConfigs.release
}
```

This block holds no secret: it only reads the four properties. On a machine without them (a contributor's, CI without the variables, F-Droid), every build still works, and the release build gives an unsigned `app-release-unsigned.apk`.

## 4) Build release APK

```bash
cd android
./gradlew clean assembleRelease
```

Output file:
```
android/app/build/outputs/apk/release/app-release.apk
```

## 5) Verify signature (optional)

```bash
$ANDROID_HOME/build-tools/<version>/apksigner verify --print-certs android/app/build/outputs/apk/release/app-release.apk
```

## 6) Upload to GitHub Releases

1. Go to your repository → Releases → "Draft a new release"
2. Choose tag `v1.0.0` (or latest)
3. Title and describe the release (copy from CHANGELOG)
4. Attach `app-release.apk`
5. Publish release

## Notes

- `android/gradle.properties` is tracked by git and holds the build's own settings, never a secret or password.
- Our `.gitignore` ignores `android/app/*.jks` only; keep the keystore in `~/keystores/` all the same.
- F-Droid builds from source and does not use your uploaded APK, but GitHub releases help reviewers and users test quickly.

## If you followed the old guide

An older version of this guide had the four lines in `android/gradle.properties`, a file git tracks. If you followed it:

1. Move the four `REVERSESING_…` lines to `~/.gradle/gradle.properties` (with the full path of the keystore, see step 2), and the keystore to `~/keystores/`.
2. Restore the tracked file:
   ```bash
   git checkout android/gradle.properties
   ```
3. If those lines were ever pushed, change the keystore's password:
   ```bash
   keytool -storepasswd -keystore ~/keystores/reversesing-release.jks
   ```
   With the PKCS12 keystore that JDK 17 creates, this one command changes the key's password too (`keytool -keypasswd` is refused there). Then update both password lines in `~/.gradle/gradle.properties`.
