# Vidyard Downloader

A Chromium Manifest V3 extension (`v4.0.8`) that detects Vidyard videos—whether on `share.vidyard.com` share pages or embedded inside third-party websites, docs, and courses—and downloads them locally as MP4 files.

## Install

- **Chrome Web Store:** [Downloader for Vidyard](https://chromewebstore.google.com/detail/fndkmahlkfljihdgbdcphgbcpifiliod)
- **Firefox Add-ons (AMO):** [Vidyard Downloader](https://addons.mozilla.org/en-US/firefox/addon/vidyard-downloader/)
- **Product Page & Docs:** [apps.serp.co/vidyard-downloader](https://apps.serp.co/vidyard-downloader)
- **Unpacked Chromium Release:** Download `vidyard-downloader-v4.0.8.zip` from [GitHub Releases](https://github.com/GanjaFarmer/vidyard-downloader/releases).

## How Vidyard Playback Is Captured

Vidyard videos are delivered across `play.vidyard.com`, `cdn.vidyard.com`, and embedded player frames on external sites. `site-adapter.js` and `provider-vidyard-v1.js` identify the Vidyard player UUID and media streams directly from the page, `inject.js` observes playback manifest requests in page context, and the MV3 offscreen pipeline (`offscreen.html` / `offscreen.js` + `modules/`) downloads and muxes the selected stream into a local MP4 file. All processing stays local inside your browser.

### Key Capabilities

- **Works on embeds and share links:** Captures Vidyard players on standalone share pages as well as embedded sales, training, and help-center pages.
- **In-player download button:** `player-button.js` adds a clean one-click download button directly on detected Vidyard players.
- **Direct MP4 & HLS stream handling:** Handles both direct MP4 sources and adaptive HLS streams with local transmuxing and retry backoff.
- **Right-click menu & completion alerts:** Start downloads from the context menu or toolbar popup and receive a notification when saved.

## Repository Layout

```text
.
├── extension/
│   ├── manifest.json                 # MV3 manifest (v4.0.8)
│   ├── background-enhanced.js        # Service worker: download queue, context menu, notifications
│   ├── background-bridge.js          # Message router across tabs, popup, and offscreen document
│   ├── content.js / content-bridge.js# Page scanner and bridge for embedded Vidyard players
│   ├── site-adapter.js               # Vidyard metadata and embed discovery
│   ├── provider-vidyard-v1.js        # Vidyard-specific stream resolution provider
│   ├── inject.js / player-button.js  # Page-context observer and in-player download control
│   ├── offscreen.html / offscreen.js # Local stream download and MP4 transmuxing
│   ├── popup.html / popup.js         # Toolbar popup and account activation
│   ├── auth/                         # SERP email-code activation modules
│   └── modules/                      # Stream engine and shared utilities
├── scripts/package-extension.mjs     # Manifest validator and ZIP release packager
├── CHANGELOG.md
└── LICENSE
```

## Loading Unpacked Locally

Works in Chrome, Brave, Edge, Arc, Opera, and Vivaldi:

1. Download `vidyard-downloader-v4.0.8.zip` from [GitHub Releases](https://github.com/GanjaFarmer/vidyard-downloader/releases), or package it locally:
   ```bash
   node scripts/package-extension.mjs
   ```
2. Extract the ZIP to a folder you will keep (or load `extension/` directly).
3. Open `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and pick that folder.
4. Open any page with a Vidyard video and click the player download button or the toolbar icon.

## Permissions Explained

- `activeTab` / `tabs` / `scripting` / `webRequest`: Detects Vidyard share pages and embedded `play.vidyard.com` / `cdn.vidyard.com` video streams on the pages you visit.
- `offscreen`: Fetches and muxes video streams into MP4 locally without relying on external servers.
- `declarativeNetRequest`: Attaches required origin/referer headers temporarily during active CDN downloads.
- `downloads` / `storage` / `contextMenus` / `notifications`: Saves MP4 files to Downloads, persists preferences, and provides right-click triggers and completion alerts.
