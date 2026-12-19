# Screenshot provenance

The README images capture the current production renderer using synthetic bots, conversations, project changes, and model inventory. Connection indicators are simulated. The capture does not load a model, read the user's data directory, or contact external services.

| Image | View |
| --- | --- |
| `workspace-glass.png` | Bot sidebar and project workspace in Liquid Glass |
| `review-dark.png` | Expanded inline change preview in Dark |
| `prompt-assistant.png` | Prompt Assistant with a sample draft |
| `bot-creator.png` | Bot editor with icon and color choices |
| `team-workspace.png` | Team and workspace panel |
| `bot-workshop.png` | Bot Workshop and Model Arena controls |
| `library-light.png` | Local model library in Light |
| `appearance-glass.png` | Appearance settings and Liquid Glass controls |

Recreate from the repository root on Windows with `npm run build` followed by `npx --no-install electron scripts/capture-readme.cjs`. The capture uses an isolated profile under the ignored `test-results` directory and blocks external requests. Inspect the images before publishing. Avoid using real chats, local paths, hardware profiles, or credentials in fixtures.
