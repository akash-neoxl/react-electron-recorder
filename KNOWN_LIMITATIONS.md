# Known Limitations

- **FFmpeg merge blocks on save** — the final.mp4 merge runs inside the save handler. The app will appear unresponsive until the merge completes for long recordings.

- **No screen audio** — only the screen video is captured. System audio is not recorded alongside the screen stream.

- **Browser save not available** — the app is designed to run in Electron. Saving recordings (selecting a folder, writing files, FFmpeg merge) requires the Electron backend and is not supported when running in a browser.

- **Webcam recording requires an active screen recording** — webcam-only recording is not supported. Both streams are stopped and saved together when screen recording stops, which ensures screen and webcam are always saved as a pair.

- **One screen source at a time** — only a single screen or window can be selected and recorded at a time. Reselecting is disabled while a recording is in progress.

- **macOS only for OS-level permissions** — permission handling (`askForMediaAccess`, `tccutil reset`, `getMediaAccessStatus`) uses macOS APIs. Windows and Linux are not supported due to platform limitations in scope.

- **Screen recording permission requires manual setup** — macOS does not expose a programmatic API to request screen recording access the same way as camera or microphone. The permission toggle in the dialog is not able to verify OS-level access directly. To grant access: toggle the switch in the permission dialog → this opens macOS System Settings → grant Screen Recording access to the app → return to the app and the status will update to granted.