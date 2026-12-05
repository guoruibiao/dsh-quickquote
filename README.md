# Quick quote

English | [中文](README.zh.md)

Select code in the right Sidebar and put the file plus its line range into the conversation in one click. The reference stays clickable after you send it.

![Selecting lines in a file preview floats an Add to chat action, and the composer receives the file with its line range](docs/preview.svg)

## What it writes

One reference, no file contents:

```text
@src/app/main.ts L12-L30
```

The `@` path is a normal DeepSeek Harness file reference, so both the composer and the transcript render it as a file chip; `L12-L30` rides beside it as readable text and as part of the chip's own label. After sending, the message shows one chip — `main.ts` with an `L12-L30` badge — and clicking it opens the file in the right Sidebar **at line 12**.

## Two ways in

**Select code in a preview.** Drag or shift-extend a selection; the **Add to chat** pill appears at the caret where the selection ends, centered on it, below the line when there is room and above it otherwise. It carries the range it will quote. Click it and the reference lands in the composer, the caret follows you there, and the pill confirms with a check mark before retiring.

**Right-click a file.** Workspace tree rows and an open preview's path header share one context menu:

![Right-clicking a file in the workspace tree offers the same Quote in chat action](docs/step-menu.svg)

## Which previews it works in

| Preview | What the action writes |
|---|---|
| Code — TypeScript, JavaScript, Python, Go, Rust, JSON, YAML, TOML, CSS/SCSS, SQL, shell, diffs, and the rest of the highlighted set | `@path L12-L30` |
| Plain text — the fallback renderer for `.txt`, `.log`, `LICENSE`, `.env`, and anything else recognised as text | `@path L12-L30` |
| Markdown — `.md`, `.markdown` | `@path L12-L30` when the selected lines appear verbatim in the source; otherwise `@path` for the whole file |
| CSV / TSV switched to the **Code** view | `@path L12-L30` |
| Spreadsheet view, PDF, HTML, images, Word, PowerPoint | No action — these previews draw no source lines, so there is no honest range to send |

Line numbers for code and text come from the renderer's own rows. Markdown renders its syntax away, so the plugin reads the file and looks for the selected text; a heading, a bolded run, or a selection that crosses formatting keeps its text but matches no run, and the action falls back to the whole file instead of guessing.

## Reading a reference back

![Clicking the reference chip in a sent message opens the file at its first line](docs/step-reference.svg)

The reference survives into the transcript as a chip. Clicking it navigates through the Sidebar's file address, so an already-open preview scrolls to the line instead of opening a duplicate tab.

## Install in Harness

Quick quote is a plugin bundle: it installs into your current profile, and every Session of that profile then has it.

1. Open **Plugins**.
2. Choose **Add plugin**, then **Install a third-party plugin**.
3. In **Package name or address**, enter either:
   - the absolute path of a local checkout, for example `/Users/you/Documents/dsh-quickquote`;
   - the Git repository, `https://github.com/guoruibiao/dsh-quickquote` (or `git@github.com:guoruibiao/dsh-quickquote.git` when your SSH keys are set up).
4. Install. Under **Installed**, the bundle appears as **Quick quote** (`@local/dsh-quickquote`) and its `quickquote` plugin row runs.
5. Reload the page. The floating action is a client module, so a page reload picks it up; if the old client module stays cached, restart DSH.

Local checkout or Git repository? Installing the directory **links** it into the profile, so editing these files and reloading the page is enough while you iterate. Installing from Git copies the repository into the profile instead: later commits in your local clone do not reach the installed copy, and updating means installing again.

To turn it off, switch the bundle off under **Plugins**, or uninstall it there. Messages already sent keep their reference text; only the floating action and the chip styling go away. The plugin needs no configuration, no credentials, and no Host permission, and it installs nowhere else — unsupported previews simply show no action.

## Details worth knowing

- **No contents travel.** A reference is a pointer; the agent reads the file with its own tools, which is what keeps a quoted line range honest.
- **Only precise selections qualify.** See [Which previews it works in](#which-previews-it-works-in): code, plain text and CSV-as-code carry their own line rows, Markdown is resolved against the source, and previews that draw none stay silent.
- **Your draft is kept.** With text already in the composer the reference is appended as a new paragraph; a composer locked by an in-flight send reports a toast instead of dropping it silently.
- **It gets out of the way.** Pressing elsewhere, scrolling, resizing, losing window focus, or Escape fades the pill out; the next selection brings it back at the new caret.
- **Keyboard and motion.** Enter or Space activates the pill; `prefers-reduced-motion` skips the enter and exit animations.

## Files

| Path | Role |
|---|---|
| `client.js` | The whole UI: floating action, context-menu contribution, user-text rule and reference chip |
| `index.js` | Host half of the bundle (no Host behavior) |
| `cordis.patch.yml` | Inserts the `quickquote` plugin row |
| `locale/*.json` | Plugin manager title and description |
| `docs/preview.svg` | The feature image on the plugin's detail page |
| `docs/step-*.svg` | Documentation images for this README |
| `icon.svg` | Plugin icon |

## Limits

- Client-only: the plugin adds no model tool, no prompt section, and no Host-side behavior.
- The floating action reads the preview's rendered line rows, so it reflects what the renderer displays rather than re-reading the file.
- Nothing is inserted while the composer is uneditable, such as during a send.
