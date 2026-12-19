<p align="center"><img src="assets/airlobot.png" alt="AirloBot robot" width="96"></p>
<h1 align="center">AirloBot</h1>
<p align="center"><strong>A private desktop workspace for local AI bots and project work.</strong></p>
<p align="center"><a href="#get-started">Get started</a> · <a href="#the-workspace">Workspace</a> · <a href="#screenshots">Screenshots</a> · <a href="#privacy">Privacy</a> · <a href="docs/USER_GUIDE.md">User guide</a></p>
<p align="center"><a href="https://github.com/BovineDawn/AirloBot/actions/workflows/ci.yml"><img src="https://github.com/BovineDawn/AirloBot/actions/workflows/ci.yml/badge.svg" alt="CI"></a> <img src="https://img.shields.io/badge/inference-local-329b68" alt="Local inference"> <img src="https://img.shields.io/badge/source-Windows%20%7C%20macOS%20%7C%20Linux-68778a" alt="Supported source platforms"></p>

![AirloBot workspace with bot sidebar and a proposed project change](docs/media/workspace-glass.png)

AirloBot brings local model chat, reusable bots, and reviewed project editing into one Electron desktop workspace. Select a GGUF model, create bots with their own instructions and appearance, and attach a folder when you want a bot to inspect or propose changes to project files.

The app manages a bundled **llama.cpp** inference runtime on your computer. It does not require LM Studio or a cloud inference account. The runtime is installed separately from source using a pinned, checksum-verified release. Models are not included.

## The workspace

### Bots and conversations

- Browse conversations and project tasks under the bot that owns them. Collapse the sidebar for compact shortcuts to bot creation, search, workspace tools, models, and settings.
- Create a bot with a name, instructions, color, and icon. Generate suggested instructions locally or write your own. Edit bot details from the centered bot menu and remove custom bots with confirmation.
- Invite another bot to a conversation and use `@Name` to request its reply. Delete saved conversations or tasks from their history controls.
- Follow streaming replies automatically and jump back to the latest text when reading earlier messages.

### Project editing

Attach a project folder to let a task list directories, read text files, search, and prepare file or folder changes. Helpers can investigate read-only. Review the changed lines or expand the full before-and-after view, then choose **Apply**, **Reject**, or **Apply all**. Follow-ups remain in the task conversation.

Use **Inspect run** to review recorded steps and start a new task from a selected step. Existing files are not rewound. Task turn and time limits are configurable, including unlimited options. Repeated unchanged tool calls can still stop a run.

### Prompt tools

The gold sparkle in the composer opens **Prompt Assistant**. Choose Polish, Add detail, Project task, or Bot instructions, generate a suggestion with the selected local model, and edit it before inserting it. **Prompt Library** stores reusable templates, favorites, and named fields such as `{language}`.

### Apps and workspace

**Team & workspace** collects bots, saved preferences, workflows, schedules, and outputs. Workflows use the selected project. Schedules run while AirloBot is open with a project and model loaded.

**Bot Workshop** compares two to four bots on one task. **Model Arena** compares installed models. Runs execute sequentially on the device and show response time, token speed, and process memory when available. Comparisons cannot edit project files.

### Models and settings

Register a local GGUF file or enable online library access to browse public Hugging Face downloads. Available metrics include file size, popularity, and update date. Optional hardware scanning stays local and provides estimated compatibility guidance.

Settings have separate panels for responses, project tasks, models and hardware, privacy, and appearance. Configure context size, acceleration, response limits, Light, Dark, or Liquid Glass, and reduced motion or transparency.

## Get started

Install Git and Node.js 22.12 or newer, then clone the repository.

```sh
git clone https://github.com/BovineDawn/AirloBot.git
cd AirloBot
npm ci
npm run runtime:install
npm run build
```

On Windows x64, run `Start AirloBot.cmd`. On macOS or Linux, run `sh start-airlobot.sh`. Linux requires a desktop session, Electron system libraries, and `tar`. Runtime installation needs network access. macOS Apple silicon and Intel and Linux x64 and ARM64 build paths are provided. Native desktop packaging on these platforms still needs host validation.

Open **Model library**, add a local GGUF or enable online access to download one, and select **Use model**. The connection indicator turns green when the engine is ready. To package on the current platform, run `npm run package`. Output is in `release/standalone`. macOS distribution may require signing and notarization.

## Screenshots

All screenshots use synthetic content and the production renderer. No saved conversations, personal paths, or real hardware profiles are included. See [capture provenance](docs/media/README.md).

| Project review | Prompt Assistant |
| --- | --- |
| ![Inline change review](docs/media/review-dark.png) | ![Prompt Assistant](docs/media/prompt-assistant.png) |

| Create a bot | Team workspace |
| --- | --- |
| ![Bot editor with color and icon choices](docs/media/bot-creator.png) | ![Team workspace](docs/media/team-workspace.png) |

| Bot Workshop and Model Arena | Model library |
| --- | --- |
| ![Local comparison tools](docs/media/bot-workshop.png) | ![Local model library](docs/media/library-light.png) |

| Model discovery | Download chooser |
| --- | --- |
| ![Model search with sample memory guidance](docs/media/library-search.png) | ![GGUF version chooser with estimated memory fit](docs/media/library-downloads.png) |

![Models and hardware settings with a synthetic device snapshot](docs/media/settings-models.png)

![Liquid Glass appearance settings](docs/media/appearance-glass.png)

## Privacy

Inference requests stay on the local authenticated loopback server. Project tools are restricted to the selected folder, exclude credential files and links, and require review before applying changes. Hugging Face is contacted when online library features are enabled and used. Offline mode blocks those features.

Conversations and settings are stored locally without app-level encryption. Keep the data directory private. Models, runtime binaries, and local data are excluded from Git. Publishing checks scan tracked objects for recognized private paths and credentials. See [Security](SECURITY.md).

## Development

```sh
npm test
npm run build
npm run privacy:check
```

Docker provides a Linux source verification environment. Run `docker compose build` and `docker compose run --rm verify`. The container does not include a desktop window or models. See [Contributing](CONTRIBUTING.txt) for development practices and [issues](https://github.com/BovineDawn/AirloBot/issues) for feedback.

**License** — A project license has not been selected. Dependencies and model weights retain their respective licenses.
