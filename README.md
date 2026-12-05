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

## Reading a reference back

![Clicking the reference chip in a sent message opens the file at its first line](docs/step-reference.svg)

The reference survives into the transcript as a chip. Clicking it navigates through the Sidebar's file address, so an already-open preview scrolls to the line instead of opening a duplicate tab.

## Details worth knowing

- **No contents travel.** A reference is a pointer; the agent reads the file with its own tools, which is what keeps a quoted line range honest.
- **Only precise selections qualify.** Line numbers come from the preview's own line rows, so plain-text and highlighted code previews work, while Markdown, HTML, PDF, image and Office previews show no pill — there is no honest range to send.
- **Your draft is kept.** With text already in the composer the reference is appended as a new paragraph; a composer locked by an in-flight send reports a toast instead of dropping it silently.
- **It gets out of the way.** Pressing elsewhere, scrolling, resizing, losing window focus, or Escape fades the pill out; the next selection brings it back at the new caret.
- **Keyboard and motion.** Enter or Space activates the pill; `prefers-reduced-motion` skips the enter and exit animations.

## Install

Open **Plugins** and choose **Add plugin**, then pick this directory. The bundle links into the profile, so edits here take effect after a page refresh — or an application restart when a fresh client module generation is needed.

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
