# PublicPulse

**Tagline:** *"Your Voice. Your City. Your Change."*

A clean, responsive, beginner-friendly civic-issue web application created with pure HTML, CSS, and JavaScript (no build tools required to run locally).

## Features Included
- **Home Page** with live complaint stats (`Total`, `Pending / In Progress`, `Resolved`).
- **AI Complaint Generator** (local template mode) with Generate, Regenerate, Edit, Copy, and "Use in Submission Form".
- **Create & Submit Complaint** with categories, location, date, department, and optional image evidence preview.
- **Track Complaint** by unique ID (`PP-1001`, etc.) with full status history.
- **Complaint History** listing all complaints stored in `localStorage`.
- **Admin Dashboard** to filter by status, update statuses, and add remarks.
- **About Us** and **Contact** pages.

## How to Run
Open `index.html` directly in any web browser (Chrome, Edge, Firefox).

> Note: This initial version stores data in the browser's `localStorage` so it runs immediately without installing Node.js or a database server.

## Android and Google Play release

The Android app wraps the same offline-first web app in a native WebView. Complaints
and demo account data remain on the device in the WebView's local storage. No server
or internet connection is required by the app.

Google Play requires new phone and tablet apps to target Android 16 (API 36) or higher
for submissions from August 31, 2026 ([target API policy](https://support.google.com/googleplay/android-developer/answer/11926878)).
This project targets API 36 and uses the `com.publicpulse.app` application ID. Confirm
that ID is available and final before creating the app in Play Console; it cannot be
changed after publication.

On Windows, install a JDK 17+ and Android SDK with API 36, then run these commands
from the `android` directory:

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\generate-play-upload-key.ps1
powershell.exe -ExecutionPolicy Bypass -File .\build-play-release.ps1
```

The key-generation script prompts for a password and stores the upload keystore in
`%LOCALAPPDATA%\PublicPulse\signing\publicpulse-upload.p12`, outside the repository.
The release script prompts for that password without writing it into project files or
the shell command line, builds a signed Android App Bundle, and verifies its signature.
Upload `apk\PublicPulse-1.0.0.aab` to Play Console. Keep secure backups of both the
keystore and its password; the same upload key is required for future releases.

The existing `apk\PublicPulse-1.0.0.apk` is debug-signed for testing and must not be
uploaded to Play Console. The bundle is signed with an upload key; enroll in Play App
Signing when setting up the app in Play Console
([signing guide](https://developer.android.com/studio/publish/app-signing)).

Building a bundle is not by itself sufficient to publish. Play Console still requires
the store listing, app icon and screenshots, privacy policy and Data safety answers,
content rating, and developer account setup. Review all declarations against the
app's actual behavior before submitting for review. Increment `versionCode` in
`android\app\build.gradle` for each subsequent release.
