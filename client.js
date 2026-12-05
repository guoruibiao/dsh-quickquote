/**
 * Quick quote — carry a file and its selected line range from the right
 * Sidebar into the conversation composer, and keep the line range clickable
 * after the message is sent.
 *
 * Surfaces:
 *  - a floating **Add to chat** action beside a text selection in a file
 *    preview, which inserts `@path L12-L30`;
 *  - the shared `file` context menu (workspace tree rows and a preview's path
 *    header), which inserts `@path` without a range;
 *  - a user-text rule that recognizes `@path L12-L30` in a sent message and
 *    renders it as one chip whose click opens the preview at the first line.
 *
 * References are ordinary composer text, never a Markdown quote: the composer
 * keeps them editable, while a quote block would be claimed by the Quote rule
 * first and stay inert.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-quickquote',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const NS = 'quickquote'

    /** Rule ID, node renderer key, and the CSS class prefix. */
    const RULE = 'quickquote'

    /**
     * `@path L12`, `@path L12-30`, `@"path with spaces" L12-30`.
     *
     * The leading boundary is consumed so the mention can follow any space, and
     * the trailing lookahead keeps `@a.ts L12x` out. Order 20 sorts before the
     * shipped file rule (30), so a same-start tie resolves to this rule.
     */
    const RANGE_PATTERN = /(^|[\s\u3000])@(?:"([^"\n]+)"|([^\s"]+)) L(\d+)(?:-L?(\d+))?(?=\s|$)/gu

    const zh = {
      'menu.quote': '引用到对话',
      'action.add': '添加到对话',
      'action.addTitle': '把 {file} 的第 {range} 行添加到对话',
      'action.added': '已添加',
      'chip.open': '在右侧打开第 {line} 行',
      'toast.failed': '无法插入引用：输入框当前不可编辑',
    }

    const en = {
      'menu.quote': 'Quote in chat',
      'action.add': 'Add to chat',
      'action.addTitle': 'Add lines {range} of {file} to the chat',
      'action.added': 'Added',
      'chip.open': 'Open line {line} in the sidebar',
      'toast.failed': 'Could not insert the reference: the composer is not editable right now',
    }

    /** Floating action and reference chip styling; system colors follow the host theme. */
    const STYLE = `
.quickquote-floating {
  position: fixed;
  z-index: 2147483000;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 11px 0 9px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, Canvas 96%, CanvasText);
  color: CanvasText;
  box-shadow:
    0 1px 2px color-mix(in srgb, CanvasText 12%, transparent),
    0 6px 20px -6px color-mix(in srgb, CanvasText 30%, transparent);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.01em;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transform: translateX(-50%);
  transform-origin: top center;
  animation: quickquote-in 150ms cubic-bezier(0.22, 1, 0.36, 1);
  transition:
    background 130ms ease,
    border-color 130ms ease,
    box-shadow 130ms ease;
}
.quickquote-floating:hover {
  background: Canvas;
  border-color: color-mix(in srgb, CanvasText 24%, transparent);
  box-shadow:
    0 1px 2px color-mix(in srgb, CanvasText 14%, transparent),
    0 10px 26px -8px color-mix(in srgb, CanvasText 38%, transparent);
}
.quickquote-floating:active { background: color-mix(in srgb, CanvasText 6%, Canvas); }
.quickquote-floating:focus-visible {
  outline: 2px solid color-mix(in srgb, CanvasText 45%, transparent);
  outline-offset: 2px;
}
.quickquote-floating[data-leaving="true"] {
  animation: quickquote-out 120ms cubic-bezier(0.4, 0, 1, 1) forwards;
  pointer-events: none;
}
.quickquote-floating[data-added="true"] {
  background: color-mix(in srgb, CanvasText 7%, Canvas);
  border-color: color-mix(in srgb, CanvasText 12%, transparent);
  cursor: default;
}
.quickquote-glyph { display: inline-flex; align-items: center; opacity: 0.9; }
.quickquote-glyph svg { display: block; width: 13px; height: 13px; }
.quickquote-range {
  padding: 1px 5px;
  border-radius: 5px;
  background: color-mix(in srgb, CanvasText 8%, transparent);
  font-size: 11px;
  font-weight: 400;
  font-variant-numeric: tabular-nums;
  opacity: 0.85;
}
@keyframes quickquote-in {
  from { opacity: 0; transform: translateX(-50%) translateY(-3px) scale(0.94); }
  to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
}
@keyframes quickquote-out {
  to { opacity: 0; transform: translateX(-50%) translateY(-2px) scale(0.97); }
}
@media (prefers-reduced-motion: reduce) {
  .quickquote-floating { animation: none; transition: none; }
  .quickquote-floating[data-leaving="true"] { animation: none; opacity: 0; }
}
.quickquote-chip {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  max-width: 100%;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: inherit;
  font: inherit;
  line-height: 1.6;
  vertical-align: baseline;
  cursor: pointer;
  transition: background 130ms ease, border-color 130ms ease;
}
.quickquote-chip:hover {
  background: color-mix(in srgb, currentColor 15%, transparent);
  border-color: color-mix(in srgb, currentColor 18%, transparent);
}
.quickquote-chip:focus-visible {
  outline: 2px solid color-mix(in srgb, currentColor 45%, transparent);
  outline-offset: 1px;
}
.quickquote-chip[data-static="true"] { cursor: default; }
.quickquote-chip[data-static="true"]:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
  border-color: transparent;
}
.quickquote-chip-name {
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.quickquote-chip-lines {
  opacity: 0.72;
  font-size: 0.92em;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}`

    /** Client root context, bound once by `apply` for the overlay's callbacks. */
    const ctxRef = { current: undefined }

    /** Component-encode one address segment, keeping `:` literal for drive letters. */
    function encodeSegment(segment) {
      return encodeURIComponent(segment).replace(/%3A/gi, ':')
    }

    /**
     * Build the shared `dsh-resource://file/session/<id>/<path>` address.
     * @param sessionId - Session whose Host workspace resolves the path.
     * @param path - workspace-relative or absolute path.
     * @returns the file resource address.
     */
    function fileAddress(sessionId, path) {
      const normalized = path.replace(/\\/gu, '/').replace(/^(?:\.\/)+/u, '')
      const encoded = normalized.split('/').map(encodeSegment).join('/')
      return `dsh-resource://file/session/${encodeSegment(sessionId)}/${encoded}`
    }

    /**
     * Render one path relative to the Session workspace when it lives inside it.
     * @param root - Session working directory, when known.
     * @param absolute - absolute path of the referenced file.
     * @returns the workspace-relative spelling, or the absolute path outside the root.
     */
    function relativeTo(root, absolute) {
      if (typeof root !== 'string' || root === '') return absolute
      const base = root.replace(/[/\\]+$/u, '')
      if (base === '') return absolute
      if (absolute === base) return '.'
      if (!absolute.startsWith(base)) return absolute
      const separator = absolute.charAt(base.length)
      if (separator !== '/' && separator !== '\\') return absolute
      return absolute.slice(base.length + 1)
    }

    /**
     * Spell a file as an `@` mention, quoting paths the grammar cannot carry bare.
     * @param path - workspace-relative or absolute path.
     * @returns the mention text the file-reference rule recognizes.
     */
    function mentionOf(path) {
      return /\s/u.test(path) ? `@"${path}"` : `@${path}`
    }

    /**
     * Reference header for one location.
     * @param path - path spelling used in the mention.
     * @param from - first source line, when known.
     * @param to - last source line of a range.
     * @returns the mention plus its `L` suffix.
     */
    function locationOf(path, from, to) {
      const mention = mentionOf(path)
      if (from === undefined) return mention
      if (to === undefined || to === from) return `${mention} L${from}`
      return `${mention} L${from}-L${to}`
    }

    /**
     * Session working directory used to shorten paths.
     * @param ctx - Client root context.
     * @param sessionId - Session that owns the referenced file.
     * @returns the workspace root, or undefined when neither the catalog nor the Session knows it.
     */
    function workspaceRootOf(ctx, sessionId) {
      const listed = ctx.sessions.list.getSnapshot().byId?.[sessionId]?.cwd
      if (typeof listed === 'string' && listed !== '') return listed
      try {
        const cwd = ctx.sessions.binding(sessionId)?.session.getSnapshot()?.cwd
        return typeof cwd === 'string' && cwd !== '' ? cwd : undefined
      } catch {
        return undefined
      }
    }

    /**
     * Append one plain reference to an addressed Session's composer.
     *
     * The composer exposes no public "insert text at the caret" verb outside a
     * Session-scope slot, so the draft-initialization seam appends the reference
     * as a new paragraph, keeping whatever the user already typed.
     * @param ctx - Client root context.
     * @param sessionId - Session whose composer receives the reference.
     * @param text - nonblank reference text.
     * @returns whether the composer accepted it.
     */
    function referenceInto(ctx, sessionId, text) {
      const binding = ctx.sessions.binding(sessionId)
      if (binding === undefined) return false
      let conversation
      try {
        conversation = binding.ctx.get('conversation')
      } catch {
        return false
      }
      if (conversation === undefined) return false
      let outcome
      try {
        outcome = conversation.input.requestDraftInitialization(binding, {
          prompt: text,
          whenDraftExists: 'append',
        })
      } catch {
        return false
      }
      if (outcome !== 'applied') return false
      try {
        conversation.input.for(binding.ctx).focus()
      } catch {
        // The reference is inserted; focus is a convenience.
      }
      return true
    }

    /**
     * Session and workspace-relative path of the file behind one preview.
     *
     * The preview root carries its resource address, which is the only place an
     * outside contribution can learn which Session the file belongs to.
     * @param node - any element inside the preview.
     * @returns the owning Session and relative path, or undefined outside a file preview.
     */
    function fileOf(node) {
      const root = node instanceof Element ? node.closest('[data-textpreview-url]') : null
      const address = root === null ? null : root.getAttribute('data-textpreview-url')
      if (address === null) return undefined
      const prefix = 'dsh-resource://file/session/'
      if (!address.startsWith(prefix)) return undefined
      const rest = address.slice(prefix.length)
      const slash = rest.indexOf('/')
      if (slash <= 0) return undefined
      try {
        return {
          root,
          sessionId: decodeURIComponent(rest.slice(0, slash)),
          path: decodeURIComponent(rest.slice(slash + 1)),
        }
      } catch {
        return undefined
      }
    }

    /**
     * Text nodes of the preview body that carry a source line, with their line numbers.
     * @param body - the preview's scrolling body.
     * @returns ordered line rows and a reader for their line numbers, or nothing when the renderer maps no lines.
     */
    function sourceLines(body) {
      // Only the code renderer maps document lines; a Markdown body may also
      // contain code blocks, whose lines are not source lines.
      const code = body.querySelector('[data-code-preview]')
      if (code !== null) {
        const rows = [...code.querySelectorAll('pre .line')]
        return rows.length === 0 ? undefined : { rows, lineOf: row => rows.indexOf(row) + 1 }
      }
      const rows = [...body.querySelectorAll('[data-textpreview-line]')]
      return rows.length === 0
        ? undefined
        : { rows, lineOf: row => Number(row.getAttribute('data-textpreview-line')) }
    }

    /**
     * Viewport box of the caret at the selection's moving end.
     *
     * The focus point is where the pointer or keyboard stopped, including a
     * backwards selection; a collapsed range there reports the caret box. Empty
     * boxes fall back to the selection's last line box so the pill still lands
     * somewhere sensible.
     * @param selection - live document selection.
     * @param range - its single range.
     * @param fallback - last selected line row.
     * @returns the caret's client rectangle.
     */
    function caretRect(selection, range, fallback) {
      const node = selection.focusNode
      if (node !== null) {
        try {
          const caret = document.createRange()
          caret.setStart(node, selection.focusOffset)
          caret.collapse(true)
          const rect = caret.getBoundingClientRect()
          if (rect.width !== 0 || rect.height !== 0) return rect
        } catch {
          // An invalid focus point (detached node) falls through to the range.
        }
      }
      const collapsed = range.cloneRange()
      collapsed.collapse(false)
      const rect = collapsed.getBoundingClientRect()
      if (rect.width !== 0 || rect.height !== 0) return rect
      const rects = range.getClientRects()
      return rects.length > 0 ? rects[rects.length - 1] : fallback.getBoundingClientRect()
    }

    /**
     * Describe the current selection when it lies inside a file preview.
     * @returns the selected file, its line range, and where to float the action.
     */
    function measureSelection() {
      const selection = document.getSelection()
      if (selection === null || selection.isCollapsed || selection.rangeCount === 0) return undefined
      const range = selection.getRangeAt(0)
      const anchor = range.commonAncestorContainer
      const owner = anchor instanceof Element ? anchor : anchor.parentElement
      if (owner === null) return undefined
      const file = fileOf(owner)
      if (file === undefined) return undefined
      const body = file.root.querySelector('[data-textpreview-body]')
      if (body === null || !body.contains(anchor)) return undefined
      const mapped = sourceLines(body)
      if (mapped === undefined) return undefined
      const hit = mapped.rows.filter(row => range.intersectsNode(row))
      if (hit.length === 0) return undefined
      // Anchor on the moving end of the selection — the caret the pointer or
      // keyboard stopped at — because a long row's box ends at the pane edge,
      // which puts the pill far from the pointer.
      const caret = caretRect(selection, range, hit[hit.length - 1])
      // Centered on the caret and kept inside the viewport; below the caret when
      // it fits, above it otherwise, so the pill never covers the selection.
      const half = 56
      const left = Math.min(Math.max(caret.right, half + 8), window.innerWidth - half - 8)
      const below = caret.bottom + 8
      const top = below + 34 <= window.innerHeight
        ? below
        : Math.max(8, caret.top - 42)
      return {
        sessionId: file.sessionId,
        path: file.path,
        from: mapped.lineOf(hit[0]),
        to: mapped.lineOf(hit[hit.length - 1]),
        left,
        top,
      }
    }

    /** Add glyph drawn as two rounded strokes so it stays crisp at 13px. */
    function AddGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M8 3.6v8.8M3.6 8h8.8' }))
    }

    /** Success glyph at the same stroke weight so the swap does not shift the label. */
    function CheckGlyph() {
      return h('svg', {
        viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
        strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M3.4 8.4l3 3 6.2-6.8' }))
    }

    /** Menu glyph: the floating action's mark at menu size, so both entry points read as one action. */
    function MenuAddIcon() {
      return h('svg', {
        viewBox: '0 0 16 16', width: 16, height: 16, fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true,
      }, h('path', { d: 'M8 3.6v8.8M3.6 8h8.8' }))
    }

    /**
     * Frame-wide floating action for a preview selection.
     *
     * Settles on pointer release instead of tracking the drag, fades out (rather
     * than vanishing) whenever the gesture moves on, and confirms the insert
     * before retiring itself.
     * @param props - localized copy.
     * @returns the floating button, or nothing while no preview text is selected.
     */
    function SelectionAction({ t }) {
      const [hint, setHint] = React.useState(undefined)
      const [phase, setPhaseState] = React.useState('shown')
      const hintRef = React.useRef(undefined)
      const phaseRef = React.useRef('shown')
      const holdUntil = React.useRef(0)
      const hideTimer = React.useRef(0)
      const dragging = React.useRef(false)

      const setPhase = (next) => {
        phaseRef.current = next
        setPhaseState(next)
      }
      const apply = (next) => {
        hintRef.current = next
        setHint(next)
      }

      const dismiss = React.useCallback(() => {
        if (hintRef.current === undefined || phaseRef.current !== 'shown') return
        setPhase('leaving')
        window.clearTimeout(hideTimer.current)
        // Matches the exit animation; reduced motion collapses it to nothing.
        hideTimer.current = window.setTimeout(() => {
          setPhase('shown')
          apply(undefined)
        }, 130)
      }, [])

      React.useEffect(() => {
        let frame = 0
        const measure = () => {
          frame = 0
          if (Date.now() < holdUntil.current) return
          if (dragging.current) return
          const next = measureSelection()
          if (next === undefined) {
            dismiss()
            return
          }
          if (phaseRef.current === 'leaving') setPhase('shown')
          apply(next)
        }
        const schedule = () => {
          if (frame === 0) frame = window.requestAnimationFrame(measure)
        }
        const onPointerDown = (event) => {
          dragging.current = true
          const target = event.target
          // The action keeps the selection alive; any other press starts a new
          // gesture, so the pill steps aside instead of chasing the pointer.
          if (target instanceof Element && target.closest('.quickquote-floating') !== null) return
          dismiss()
        }
        const onPointerUp = () => {
          dragging.current = false
          schedule()
        }
        const onKey = (event) => {
          if (event.key === 'Escape') dismiss()
        }
        const onViewportChange = () => dismiss()

        measure()
        document.addEventListener('selectionchange', schedule)
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('pointerup', onPointerUp, true)
        document.addEventListener('keydown', onKey, true)
        // A stale anchor after scrolling would point at the wrong lines.
        document.addEventListener('scroll', onViewportChange, true)
        window.addEventListener('resize', onViewportChange)
        window.addEventListener('blur', onViewportChange)
        return () => {
          document.removeEventListener('selectionchange', schedule)
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('pointerup', onPointerUp, true)
          document.removeEventListener('keydown', onKey, true)
          document.removeEventListener('scroll', onViewportChange, true)
          window.removeEventListener('resize', onViewportChange)
          window.removeEventListener('blur', onViewportChange)
          window.clearTimeout(hideTimer.current)
          if (frame !== 0) window.cancelAnimationFrame(frame)
        }
      }, [dismiss])

      if (hint === undefined) return null
      const added = phase === 'added'
      const rangeText = hint.from === hint.to ? String(hint.from) : `${hint.from}-${hint.to}`
      const badge = `L${rangeText}`
      const file = hint.path.split(/[\\/]/u).filter(Boolean).at(-1) ?? hint.path
      const label = added ? t('action.added') : t('action.add')
      const title = added ? t('action.added') : t('action.addTitle', { file, range: rangeText })
      const add = () => {
        if (added) return
        const text = locationOf(hint.path, hint.from, hint.to)
        if (!referenceInto(ctxRef.current, hint.sessionId, text)) {
          ctxRef.current.contextMenus.notify(t('toast.failed'), false)
          return
        }
        setPhase('added')
        // Keeps the confirmation on screen while the selection collapses and the
        // composer takes focus.
        holdUntil.current = Date.now() + 900
        window.clearTimeout(hideTimer.current)
        document.getSelection()?.removeAllRanges()
        hideTimer.current = window.setTimeout(() => {
          setPhase('shown')
          apply(undefined)
        }, 780)
      }
      return h('button', {
        type: 'button',
        className: 'quickquote-floating',
        style: { left: hint.left, top: hint.top },
        title,
        'aria-label': title,
        'data-leaving': phase === 'leaving' ? 'true' : undefined,
        'data-added': added ? 'true' : undefined,
        onPointerDown: (event) => { event.preventDefault() },
        onClick: add,
      },
      h('span', { key: 'glyph', className: 'quickquote-glyph' }, added ? CheckGlyph() : AddGlyph()),
      h('span', { key: 'label' }, label),
      added ? null : h('span', { key: 'range', className: 'quickquote-range' }, badge))
    }

    /**
     * Render one `@path L12-L30` reference in sent user text as one chip.
     * @param props - node payload, original spelling, interaction policy, navigation, and copy.
     * @returns a chip that opens the preview at the first line, or a static label.
     */
    function QuickQuoteReference({ node, raw, interactive, openAt, t }) {
      const name = typeof node?.data?.path === 'string' ? node.data.path : ''
      const from = typeof node?.data?.from === 'number' ? node.data.from : undefined
      const to = typeof node?.data?.to === 'number' ? node.data.to : undefined
      const base = name.split(/[\\/]/u).filter(Boolean).at(-1) ?? name
      const lines = from === undefined ? '' : to === undefined || to === from ? `L${from}` : `L${from}-${to}`
      const title = from === undefined ? raw : `${name} · ${t('chip.open', { line: from })}`
      const content = [
        h('span', { key: 'name', className: 'quickquote-chip-name' }, base),
        lines === '' ? null : h('span', { key: 'lines', className: 'quickquote-chip-lines' }, lines),
      ]
      if (interactive !== true || typeof openAt !== 'function' || name === '') {
        return h('span', { className: 'quickquote-chip', 'data-static': 'true', title }, content)
      }
      return h('button', {
        type: 'button',
        className: 'quickquote-chip',
        title,
        onClick: () => { openAt(name, from) },
      }, content)
    }

    /**
     * Recognize `@path L12-L30` in sent user text.
     * @param text - complete original text.
     * @param from - inclusive start offset of this reconciliation step.
     * @returns the next range reference, or undefined when none follows.
     */
    function rangeRuleMatch(text, from) {
      RANGE_PATTERN.lastIndex = from
      const found = RANGE_PATTERN.exec(text)
      if (found === null) return undefined
      const lead = found[1] ?? ''
      const path = found[2] ?? found[3]
      if (path === undefined || path === '') return undefined
      const start = found.index + lead.length
      const first = Number(found[4])
      const last = found[5] === undefined ? first : Number(found[5])
      if (!Number.isFinite(first) || !Number.isFinite(last)) return undefined
      return {
        id: RULE,
        start,
        end: found.index + found[0].length,
        data: { path, from: Math.min(first, last), to: Math.max(first, last) },
      }
    }

    return {
      name: '@local/dsh-quickquote',
      inject: ['slots', 'locale', 'sessions', 'contextMenus', 'uiConversation', 'sidebarRight'],
      apply(ctx) {
        ctxRef.current = ctx
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'quickquote: dictionaries')

        // One stylesheet for the plugin lifetime: the floating action and every
        // reference chip share it instead of each render carrying its own copy.
        ctx.effect(() => {
          const element = document.createElement('style')
          element.setAttribute('data-dsh-quickquote', '')
          element.textContent = STYLE
          document.head.append(element)
          return () => { element.remove() }
        }, 'quickquote: stylesheet')
        const t = ctx.locale.bind(NS)

        // The renderer is registered before the rule so a recognized node always
        // has a renderer even if this plugin is mid-disposal.
        ctx.slots.inject('conversation.user.text.node', () => ctx.slots.register({
          name: 'conversation.user.text.node',
          key: RULE,
          priority: 100,
          locale: NS,
          inject: (sessionId) => ({
            openAt: (path, line) => {
              const address = fileAddress(sessionId, path)
              ctx.sidebarRight.openResource(address, line === undefined ? {} : { params: { line } })
            },
          }),
        }, QuickQuoteReference))

        ctx.effect(() => ctx.uiConversation.userText.register({
          id: RULE,
          order: 20,
          match: rangeRuleMatch,
        }), 'quickquote: user-text rule')

        // Workspace tree rows and the preview's path header share the `file` target.
        ctx.effect(() => ctx.contextMenus.register({
          id: 'quickquote.file',
          target: 'file',
          order: 600,
          resolve(target) {
            const path = relativeTo(workspaceRootOf(ctx, target.sessionId), target.path)
            return [{
              id: 'quote',
              label: t('menu.quote'),
              icon: { key: 'quickquote.add' },
              run: () => {
                if (referenceInto(ctx, target.sessionId, mentionOf(path))) return
                ctx.contextMenus.notify(t('toast.failed'), false)
              },
            }]
          },
        }), 'quickquote: file context menu')

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'quickquote.selection',
          locale: NS,
        }, SelectionAction))

        ctx.slots.inject('contextMenu.icon', function* () {
          yield ctx.slots.register({ name: 'contextMenu.icon', key: 'quickquote.add' }, MenuAddIcon)
        })
      },
    }
  },
})
