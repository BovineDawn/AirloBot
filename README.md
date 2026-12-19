<p align="center"><img src="assets/airlobot.png" alt="AirloBot robot" width="92"></p>
<h1 align="center">AirloBot</h1>
<p align="center"><strong>Your local AI workspace for chat, project work, and reusable bots.</strong></p>
<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#features">Features</a> ·
  <a href="#workspace-guide">Workspace guide</a> ·
  <a href="#docker">Docker</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="docs/USER_GUIDE.md">User guide</a>
</p>
<p align="center">
  <a href="https://github.com/BovineDawn/AirloBot/actions/workflows/ci.yml"><img src="https://github.com/BovineDawn/AirloBot/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <img src="https://img.shields.io/badge/desktop-Windows-0078D4?logo=windows" alt="Windows desktop">
  <img src="https://img.shields.io/badge/inference-local-329b68" alt="Local inference">
</p>

![AirloBot project workspace with a sample change ready for review](docs/media/workspace-glass.png)

<p align="center"><sub>AirloBot workspace with synthetic example content.</sub></p>

AirloBot runs a local llama.cpp engine alongside its Electron desktop app. Choose a GGUF model, create specialized bots, and give project tasks a folder to work in. Review proposed edits before they reach your files. No cloud inference account is required.

## Features

| Tool | What you can do |
| --- | --- |
| Local chat | Keep conversations organized under their assigned bots. |
| Project work | Inspect files, delegate read-only research, and review, apply, reject, or undo proposed edits. |
| Prompt Assistant | Improve a draft with the active model and reuse saved templates. |
| Bot Workshop | Compare bot instructions on the same prompt. |
| Model Arena | Compare installed models using response time, token speed, and process memory where available. |
| Flight Recorder | Inspect recorded steps and start a follow-up from a selected step. |
| Model library | Register GGUF files or download public Hugging Face models with verification and optional hardware guidance. |
| Appearance | Choose Light, Dark, or Liquid Glass and adjust accessibility settings. |

## Workspace guide

### Navigation and bots

- The left sidebar groups saved conversations and project tasks under the bot that owns them. Collapse it to use the compact action rail.
- Use **+** to create a bot, **Search** to find bots and conversations, and **Apps** to open workspace tools. The rail also links to the model library and settings.
- Give a bot a name, instructions, an icon, and a color. The bot editor can improve instructions with the active local model. Open bot details to edit it or remove a custom bot. Removing a bot keeps its saved work available under AirloBot.
- Open a saved conversation to continue it with its assigned bot. Delete a saved chat or task through its history controls. Deleting a task keeps project files and previously applied changes.

### Chat and project work

- Use the composer for local chat. Attach a project folder when the model needs to inspect or change files. Project tasks stay in their conversation as you follow up.
- Project tools can read text files, list folders, and prepare file or directory changes within the selected project. Review each proposal with **Apply** or **Reject**, or use **Apply all** for multiple pending changes. Review can pause the task until changes are resolved.
- The task record shows tool activity and proposals. **Flight Recorder** lets you inspect recorded steps and continue from a selected step. Continuing creates a follow-up task; it does not roll back files.
- The local agent can delegate read-only investigation to helpers. Tool support and reliability depend on the selected model. Always inspect proposed changes before applying them.

### Prompt tools

- The gold sparkle in the composer opens **Prompt Assistant**. Choose Polish, Add detail, Project task, or Bot instructions. Generate a suggestion locally, edit it, and insert it into the composer when ready.
- **Prompt Library** saves reusable prompts on the device. Favorite or delete entries, and fill named fields such as `{language}` before inserting a template.

### Apps and workspace

- **Team & workspace** manages bots, saved preferences, reusable workflows, schedules, and outputs. Saved preferences are included in project tasks. Workflows run against the selected project.
- Schedules run while AirloBot is open with a project and model loaded. Pause or remove a schedule from the workspace panel.
- **Bot Workshop** compares two to four bots on the same task. **Model Arena** compares installed models. Runs are sequential and local, with response time, token speed, and process memory shown when available. These comparisons cannot edit project files.

### Models and settings

- Register a local GGUF file or opt in to public Hugging Face downloads. The library shows available file sizes, popularity, and update dates where supplied by Hugging Face.
- Optional device scanning provides local hardware guidance for model compatibility. Results are estimates and depend on context size and runtime memory use.
- Settings group appearance, model, and privacy controls. Light, Dark, and Liquid Glass themes are available. Offline mode controls access to online library features.

## Quick start

The desktop source supports Windows x64, macOS (Apple silicon and Intel), and Linux (x64 and ARM64). Build with [Git](https://git-scm.com/downloads) and [Node.js 22.12+](https://nodejs.org/en/download). CI uses Node 22.23.4.

```powershell
git clone https://github.com/BovineDawn/AirloBot.git
cd AirloBot
npm ci
npx --no-install install-electron
npm run runtime:install
npm run build
& ".\Start AirloBot.cmd"
```

On macOS or Linux, use the following commands from the cloned repository. Linux needs the system libraries required by Electron and a desktop session. The runtime installer also requires `tar`.

```sh
npm ci
npm run runtime:install
npm run build
sh start-airlobot.sh
```

To build a standalone package on the current platform and architecture, run `npm run package` after installing the runtime. Packages are written to `release/standalone`. macOS packages may require your own signing and notarization for distribution. Linux and macOS desktop packaging still needs testing on actual hosts.

The runtime installation downloads a pinned, SHA-256-verified engine for the current platform. The source launchers keep settings and history in the checkout's ignored `data` directory.

1. Open **Model library → Add local GGUF** to register a model you already have, or enable online library access in Settings to browse public downloads.
2. Select **Use model**. The local-engine indicator turns green when it is ready.
3. Create a bot with **+**, or choose a project folder and describe a task.
4. Review the proposed changes in the conversation before applying them.

Project tools work best with models that support reliable tool calling. Context and available memory limit response size.

## Docker

Docker provides a Linux environment for **source verification**. The desktop UI and bundled runtime installer currently target Windows. The container does not provide a desktop window or include models.

```sh
docker compose build
docker compose run --rm verify
```

Or run the image directly

```sh
docker build -t airlobot-verify .
docker run --rm --network none airlobot-verify
```

The verification command runs tests and builds the renderer without network access. Dependency installation requires network access during the image build. The Docker context excludes local app data, models, and credentials.

## Screenshots

| Project review | Model library |
| --- | --- |
| ![Dark theme change review](docs/media/review-dark.png) | ![Model search with synthetic metrics](docs/media/library-search.png) |

<details>
<summary>More interface previews</summary>

![Model download chooser](docs/media/library-downloads.png)
![Light theme library](docs/media/library-light.png)
![Appearance settings](docs/media/appearance-glass.png)
![Model settings](docs/media/settings-models.png)

Screenshots use synthetic example content. See [image provenance](docs/media/README.md).

</details>

## Privacy

- Prompts and project context go to the app's authenticated loopback engine.
- Hugging Face requests occur when online model-library features are enabled and used. Offline mode is on by default for new installs.
- Project tools are restricted to the selected folder. File changes require review.
- Saved conversations and settings are local and unencrypted. Keep the ignored `data` folder private.
- Model weights and runtime files are excluded from Git. Publishing checks scan tracked files for recognized private data.

## Development

```sh
npm ci
npm test
npm run build
npm run privacy:check
```

See [Contributing](CONTRIBUTING.txt) for branch and test practices and the [user guide](docs/USER_GUIDE.md) for troubleshooting. CI verifies source builds on Windows, macOS, and Linux. Standalone desktop packages require platform-specific validation.

## Feedback

[Open an issue](https://github.com/BovineDawn/AirloBot/issues) with your version, steps to reproduce, and a minimal example with private details removed.

**License** — A project license has not been selected. Dependencies and model weights retain their respective licenses.
