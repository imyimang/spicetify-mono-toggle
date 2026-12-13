# Mono / Stereo Toggle

![Mono / Stereo Toggle button in Spotify playbar](preview.png)

A [Spicetify](https://spicetify.app) extension that adds a one-click Mono / Stereo audio toggle button to the Spotify playbar.

## Features

- One-click toggle between Mono and Stereo audio.
- Button icon and tooltip update to reflect the current mode.
- Stays in sync when the setting is changed elsewhere in Spotify.
- Restores the button automatically if the playbar re-renders.

## Compatibility

Tested on Spotify Desktop `1.3.x`. Relies on Spotify's internal `SettingsAPI.playback.monoAudio` interface and may not work on older Spotify builds.

## Installation

### Marketplace

Search for **Mono / Stereo Toggle** in the Spicetify Marketplace and click **Install**.

### Manual

1. Download [`mono-toggle.js`](mono-toggle.js).
2. Copy it into your Spicetify extensions folder:
   - **Windows:** `%appdata%\spicetify\Extensions\`
   - **Linux / macOS:** `~/.config/spicetify/Extensions/`
3. Enable the extension:

   ```sh
   spicetify config extensions mono-toggle.js
   spicetify apply
   ```

## Usage

Click the **M** / **S** button in the playbar to switch between Mono and Stereo audio. The icon turns green when Mono is enabled.

## License

MIT
