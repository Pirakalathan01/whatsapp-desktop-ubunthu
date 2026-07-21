# WhatsApp Desktop (unofficial Linux wrapper)

A minimal, **safe** Electron wrapper around WhatsApp Web. Not affiliated with
Meta / WhatsApp. It only loads `https://web.whatsapp.com` in a Chromium window —
it does **not** inject any script into the page, so your chats stay exactly as
end-to-end encrypted as they are in a normal browser.

## Why this is safe
- `nodeIntegration: false`, `contextIsolation: true`, `sandbox: true` — the
  loaded page has no access to Node or Electron internals.
- No preload script and no code injected into the WhatsApp page.
- External links open in your system browser, not inside the app.
- The full source is `main.js` (a single file you can read top to bottom).

## Run from source (dev)
```bash
npm install
npm start
```

## Build installers
```bash
npm run dist          # AppImage + deb
npm run dist:appimage # AppImage only
npm run dist:deb      # deb only
```
Output lands in `dist/`.

## Install on Ubuntu

### AppImage (portable, no install)
```bash
chmod +x WhatsApp-1.0.0.AppImage
./WhatsApp-1.0.0.AppImage
```
If it complains about FUSE on newer Ubuntu:
```bash
sudo apt install libfuse2
```
(You've hit the FUSE2 issue before — same fix.)

### .deb (system install)
```bash
sudo dpkg -i whatsapp-desktop_1.0.0_amd64.deb
sudo apt -f install   # pull any missing deps
```
Then launch "WhatsApp" from your app menu.

## Usage
On first launch, scan the QR code with your phone
(WhatsApp → Linked devices → Link a device). Business accounts work too —
they show up on WhatsApp Web like any linked device.

## Notes
- Closing the window minimizes to the tray; use the tray menu → Quit to exit.
- The icon is a generic speech bubble, not the WhatsApp trademark.
