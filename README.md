# RPworkoutpump

114 exercises with animated demos, a weekly and monthly schedule, a custom plan builder, ranks for each muscle area, an injury filter, and gym sheets read from a photo or PDF on the phone. Works offline. By RPautomation.

## Install

**Android:** download [release/RPworkoutpump.apk](release/RPworkoutpump.apk), open it and allow the install.

**iPhone or iPad (no Apple account needed):** open the web app in Safari, tap Share, then Add to Home Screen. The web app is the `docs` folder, served by GitHub Pages.

**iOS app file:** GitHub Actions builds an unsigned `.ipa` and posts it on the Releases page. It must be signed with an Apple ID or developer account before it will install.

## Privacy

Plans, weights and injury settings stay on the device. The daily update check reads `version.json` from this repository and sends no workout data. Nobody's gym sheets belong in this repository; they are loaded into the app from a private file.

## Release a new version

1. Raise `code` and `version` in `version.json` and write the notes.
2. Run `./make_web.sh`, then `./build.sh release/RPworkoutpump.apk` and copy it to `release/Workout.apk`, which versions up to 1.7 download. This needs the private signing key.
3. Commit and push. Installed apps see the new version within a day.

The drawings, tips and injury filter are general guidance, not medical advice.

Sheet reading uses PDF.js and Tesseract.js-core, both under the Apache License 2.0 (see `assets/lib`).

© 2026 RPautomation
