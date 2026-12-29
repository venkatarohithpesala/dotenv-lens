# DotEnv Lens

Catch missing `.env` variables in your code, see their values on hover, and compare a `.env` with its template.

- **Warnings** under `process.env.NAME` when `NAME` is not set, with one-click fixes.
- **Hover** over `process.env.NAME` to see its value.
- **Compare** your `.env` with `.env.example` to find missing, extra, and empty keys.

![DotEnv Lens warning and quick fix demo](images/warning-demo.gif)

## Install

Search for **DotEnv Lens** in the Extensions view, or run `ext install venkatarohithpesala.dotenv-lens` from the command palette (Ctrl+P). It works in JavaScript and TypeScript files, including JSX and TSX.

## Missing variable warnings

When your code uses a variable that your `.env` files do not set, a yellow warning appears under its name. Press Ctrl+. (Cmd+. on macOS) or click the lightbulb to fix it:

- **Add NAME to .env**: adds `NAME=` to your env file and saves it.
- **Add NAME to .env.example**: shown when your template does not list it yet.
- **Ignore NAME in DotEnv Lens**: no more warnings for that key.

Warnings only appear when an env file exists nearby. Common system keys such as `NODE_ENV`, `CI`, and `PATH` are ignored.

## Hover over process.env

Hover over `process.env.NAME` (or `process.env['NAME']`) to see its value and the file it came from. Empty values show a warning, and keys that are not set show an error.

![DotEnv Lens hover demo](images/hover-demo.gif)

Sharing your screen? Turn on `dotenvlens.maskSecrets` to hide values of keys like `API_KEY` or `SECRET`, and passwords inside connection URLs.

## Compare .env with its template

Run **DotEnv Lens: Compare .env with template** from the command palette (Ctrl+Shift+P), or right-click an env or template file. The report opens in the **DotEnv Lens** output panel and lists key names only, never values.

![DotEnv Lens compare demo](images/compare-demo.gif)

```
DotEnv Lens: .env vs .env.example

Missing from .env, present in .env.example (2)
  REDIS_URL
  SECRET_TOKEN

Extra in .env, not in .env.example (1)
  OLD_FLAG

Empty in .env (1)
  API_KEY
```

Duplicate keys are listed too. The last value wins.

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `dotenvlens.diagnostics.enabled` | `true` | Show warnings for missing variables. |
| `dotenvlens.ignoredKeys` | `NODE_ENV`, `CI`, `TZ`, `HOME`, `PATH`, `PWD`, `USER`, `HOSTNAME` | Keys that never get a warning. Setting it replaces the default list. |
| `dotenvlens.maskSecrets` | `false` | Mask secret-looking values in the hover. |

<details>
<summary><b>Which env files are read</b></summary>

**Hover and warnings** use the env files nearest to the file you are editing: its own folder first, then each folder above it, up to the folder you opened. This means a `.env` inside a sub-folder such as `client/` works. In that folder, `.env.local` is read first, then `.env`, then files such as `.env.development` and `.env.production`. Template files, `.env.vault`, and `.env.keys` are never read as values.

**Compare** looks in the folder you opened, or in the folder of the file you right-clicked:

| Type | Names |
| --- | --- |
| Env file | `.env`, `.env.local` |
| Template | `.env.template`, `.env.example`, `.env.sample` |

If there is more than one match, you pick from a list.

</details>

## Limits

- Only `process.env` in JavaScript and TypeScript. Not `import.meta.env` or other languages yet.
- Multi-line quoted values and `${VAR}` expansion are not supported.
- In a multi-root workspace, the compare command from the command palette uses the first folder.

## How it works

- Everything runs locally. The extension only reads your env files and makes no network calls.
- The parser, comparison, and warning logic are plain TypeScript with no VS Code dependency, and are unit tested on their own.
- Keys are case sensitive, like env variables on Linux and macOS.

## Development

```
npm install
npm test
npm run build
```

Press F5 in VS Code to run the extension in a test window. MIT license.
