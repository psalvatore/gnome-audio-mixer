# GNOME Audio Mixer

Provides separate volume controls for output devices and application audio streams conveniently from the GNOME top bar.

## Overview

GNOME Audio Mixer is a GNOME Shell extension that provides per-device and per-application volume controls directly from the top bar.

I developed this extension because existing audio management tools, such as pavucontrol, required opening a separate application to adjust individual audio streams. I wanted the same functionality conveniently accessible from GNOME's top bar.

## Screenshot

![GNOME Audio Mixer dropdown](docs/images/audio-mixer.png)

_Note: GNOME Audio Mixer displays the names of output devices and application audio streams as reported by the system's audio server. These names depend on each user's audio configuration and will likely differ from those shown in the screenshot._

_In my specific setup, "Music", "Comms", and "Browser" are custom virtual audio sinks I configured using PipeWire to organize and route audio from different applications. These virtual sinks are not created by GNOME Audio Mixer; the extension simply detects and provides controls for them like any other output device._

## Features

- **Top bar UI:** Popup menu accessible from the GNOME top bar
- **Output devices:** Lists available output devices
- **Application audio streams:** Lists available application audio streams
- **Volume and mute:** Provides a volume slider and mute control for each output device and application
- **Automatic updates:** Automatically detects newly added or removed output devices and applications and updates volume slider values from changes made outside the extension

## Requirements

1. Operating system compatibility

GNOME Audio Mixer has been developed and tested on **Ubuntu 26.04 LTS (GNOME Shell 50)**. Compatibility with other Ubuntu releases or GNOME Shell versions has not yet been verified.

2. Install Node.js system-wide

The extension requires Node.js 22 or newer to run its audio backend.

Install Node.js using Ubuntu's APT package manager:

```bash
sudo apt update
sudo apt install nodejs
```

This installs Node.js system-wide, making it available to GNOME Shell without requiring additional environment configuration.

Verify the installation:

```bash
/usr/bin/node --version
```

The version must be 22 or newer.

Note: Installing Node.js through Ubuntu's package manager is recommended over NVM. GNOME Shell may not have access to Node.js installations managed by NVM because they depend on user-specific shell environment settings.

3. Install the pactl utility

The backend uses pactl to retrieve audio information and control output devices and application audio streams.

Install it using APT:

```bash
sudo apt install pulseaudio-utils
```

Verify that pactl is installed:

```bash
command -v pactl
```

The command should return a path such as /usr/bin/pactl.

Verify that it can communicate with your audio server:

```bash
pactl info
```

This should display information about your active PulseAudio or PipeWire audio server.

If the command fails, ensure that your system has a functioning PulseAudio-compatible audio server before proceeding.

4. Install GNOME Audio Mixer

Once the dependencies are installed and verified, follow the [Installation](#installation) instructions below to download and install the extension ZIP.

## Installation

1. Download the latest release ZIP from the repository's [Releases page](https://github.com/psalvatore/gnome-audio-mixer/releases). (check url once releases page exists)
2. Install the extension ZIP using `gnome-extensions install --force <path-to-zip>`.
3. You may need to log out and log back in to reload GNOME Shell.
4. Enable the extension with `gnome-extensions enable gnome-audio-mixer@psalvatore` and access it from the top bar indicator.

## Development

```bash
git clone https://github.com/psalvatore/gnome-audio-mixer
cd gnome-audio-mixer
npm install
```

`npm run build` - TypeScript compiler
`npm run build:extension` - TypeScript compiler for extension directory, then runs script to organize files into proper distribution directory
`npm test` - Registers tsx and runs tests inside `tests/` directory
`npm run test:types` - TypeScript type-checking for tests inside `tests/` directory
`npm run deploy:extension` - Runs build and build:extension, then places distribution files in local gnome-shell extension directory
`npm run package:release` - Runs build and build:extension, then creates release .zip in `release/` directory

## Architecture

The project consists of two primary components: a GJS frontend running within GNOME Shell and a Node.js backend running as a separate process.

The components communicate using JSON Lines (JSONL) over standard input and output, facilitated by an IPC client in the frontend and an IPC server in the backend. The Node.js backend uses the pactl command-line utility to interact with the system's PulseAudio-compatible audio server.

![GNOME Audio Mixer architecture](docs/images/architecture.png)

### GNOME Shell frontend (GJS + TypeScript)

The frontend is implemented in TypeScript using GJS and GNOME Shell APIs. It creates a top bar indicator with a popup menu displaying available audio output devices and application audio streams, each with individual volume sliders and mute controls.

User interactions are translated into commands and sent to the Node.js backend through the IPC client. The frontend also receives audio state updates to keep the interface synchronized with changes made elsewhere in the system.

The IPC client manages the backend subprocess lifecycle, including startup, shutdown, error handling, and automatic restart attempts with exponential backoff.

### Node.js audio backend

The Node.js backend is responsible for managing audio state, monitoring changes, and executing volume and mute operations.

It interacts with the system's audio server through the `pactl` command-line utility. Audio device and application information is retrieved using JSON-formatted `pactl` output, while `pactl subscribe` provides notifications when audio state changes.

A refresh coordinator processes these notifications and retrieves updated audio state, which is then sent to the frontend. The backend also validates incoming IPC commands before executing the corresponding audio operations.

### Communication (JSON Lines / IPC)

The frontend and backend communicate using JSON Lines (JSONL) over the Node.js subprocess's standard input and output streams.

- **stdin (GJS -> Node.js):** Sends JSONL commands requesting volume adjustments or mute state changes for output devices and application audio streams.
- **stdout (Node.js -> GJS):** Sends JSONL messages containing the current audio state, allowing the frontend to update its interface.
- **stderr (Node.js -> GJS):** Carries diagnostic information, warnings, and errors from the backend.

Standard output is reserved exclusively for JSONL protocol messages. Backend diagnostic logging is directed to stderr to prevent log messages from interfering with IPC communication.

### Design trade-offs

Although GNOME extensions can communicate directly with system services through GJS, a separate Node.js backend was chosen primarily as an opportunity to develop practical experience with TypeScript, Node.js, and interprocess communication.

This also allowed the backend to be developed and tested independently of the GNOME Shell environment.

This architecture introduces additional complexity, including an external Node.js runtime dependency, interprocess communication overhead, and the need to manage subprocess failures and recovery.

Direct integration through GJS could potentially provide a simpler and more efficient implementation. A deliberate trade-off was made between runtime simplicity and the learning objectives of the project.

## Limitations

- **GNOME compatibility:** Currently tested on GNOME Shell 50. Compatibility with earlier or later versions has not been verified.
- **Node.js dependency:** Requires Node.js 22 or newer to be installed and accessible from the GNOME Shell process environment. Node.js is not bundled with the extension.
- **Audio system compatibility:** Requires the pactl utility and a PulseAudio-compatible audio server, such as PulseAudio or PipeWire with PulseAudio compatibility enabled.
- **Audio control scope:** Currently supports output devices and application playback streams. Microphone and other input-device controls are not implemented.
- **GNOME integration:** Controls are accessible through a dedicated top-bar indicator rather than GNOME's built-in Quick Settings menu.
- **Configuration:** No graphical preferences interface is currently provided.

## License

Copyright © 2026 Patrick Salvatore.

GNOME Audio Mixer is licensed under the [GNU General Public License v2.0 or later](LICENSE) (GPL-2.0-or-later).

You may redistribute and modify this software under the terms of the GNU General Public License as published by the Free Software Foundation, either version 2 of the License or any later version.
