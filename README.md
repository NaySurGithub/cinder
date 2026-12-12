# Cinder

Cinder tracks token usage and estimated costs across [19 coding tools](docs/sources.md). Pick a project to see which models you used, then open a session to see where the tokens went.

[Download for Windows or macOS](https://github.com/mydd7/cinder/releases/latest) · [Usage guide](docs/usage.md) · [How it works](docs/architecture.md)

![Cinder showing daily costs, usage by tool and a breakdown by model](docs/overview.png)

## Download

Choose the installer for your machine on the [releases page](https://github.com/mydd7/cinder/releases).

| Platform               | File                         |
| ---------------------- | ---------------------------- |
| Windows x64            | `Cinder-Setup-<version>.exe` |
| Mac with Apple silicon | `Cinder-<version>-arm64.dmg` |
| Mac with Intel         | `Cinder-<version>-x64.dmg`   |

On macOS, drag Cinder into Applications. Windows installers are unsigned. The Mac app is ad-hoc signed and hasn't been notarized, so macOS may block it. The [build guide](CONTRIBUTING.md) covers running from source.

## What the numbers mean

Cinder reads the history your tools already save. On the first run it scans those files. After that, open the last scan or refresh it. You can filter by project, tool and model, then export the matching records as a CSV.

When a tool reports a cost, Cinder uses it. Otherwise it estimates the cost from a bundled price list or [your own rates](docs/usage.md#costs-and-pricing). A missing price shows up as **Unpriced**. A **≥** marks a partial total. These figures can differ from your subscription bill.

## What stays local

You can browse your history offline. Cinder stores scan results on your computer and leaves the original logs alone.

Opening [Limits](docs/limits.md) or loading Cursor billing data contacts the relevant provider. Those requests don't include conversation history.

## Development

With Node.js 24 or newer, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Run `npm run verify` for formatting, tests, type checking and the web build. To exercise the desktop app with sample data, run `npm run smoke`.

[Contributing](CONTRIBUTING.md) · [Tests](docs/testing.md) · [Themes](docs/appearance.md) · [Release process](docs/releases.md) · [MIT license](LICENSE)
