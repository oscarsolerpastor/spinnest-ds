# Screen reader tests

Local Storybook addon. It adds a **Screen reader** tab to the addon panel, next to Interactions and Accessibility, and a `screenReader` helper for `play` functions.

It is built on [Guidepup Virtual Screen Reader](https://github.com/guidepup/virtual-screen-reader), a simulator that walks the accessibility tree the way a screen reader does (WAI-ARIA 1.2, accname 1.2, HTML-AAM) and records what it would say. The phrases come out in English (`button`, `checkbox, checked`…).

## What the tab shows

- **Interaction**: the story uses the reader in its `play` function. The tab shows what the reader says during the play, and the assertions check those phrases.
- **Reading order**: every other story is read from start to finish when it ends (like "read all" with VO+A or NVDA+↓). Nothing is checked, but you can see how the component sounds. This reading only happens in the Storybook UI, not in Vitest.
- `parameters: { screenReader: { disable: true } }` turns the reader off for a story.

## Writing a test

```tsx
import { screenReader } from '../../../.storybook/screen-reader';

// Screen reader · «Tab announces the role and the name»
export const ScreenReaderTab = meta.story({
  play: async ({ canvasElement, userEvent }) => {
    const sr = await screenReader.start(canvasElement);
    await userEvent.tab();
    await expect(await sr.lastSpokenPhrase()).toBe('button, Añadir a mis álbumes');
  },
});
```

- `screenReader.start(container)` turns the reader on and returns the [Virtual API](https://www.guidepup.dev/docs/api/class-virtual) (`next`, `previous`, `lastSpokenPhrase`, `spokenPhraseLog`, `press`…). Every call updates the panel.
- `screenReader.readAll(container)` returns the full reading order, as an array.
- `screenReader.reportFocus()` reads the focused element again (like NVDA+Tab). Use it to check a **state change on the focused element** (expanded, value, a new name): the simulator only speaks when focus moves, while VoiceOver and NVDA also announce these changes.
- Live regions are announced as `assertive: …` (`role="alert"`) or `polite: …` (`role="status"`) inside `spokenPhraseLog()`.

Stories are named `ScreenReader…` and carry a `// Screen reader · «…»` comment with the contract they check.

## Known limits (the simulator's, not the component's)

- It reads `checked` on a native checkbox as an attribute, so it does not notice when you tick one with Space. Check the initial state and confirm the change with a real screen reader.
- An overlay rendered outside the canvas (the Select listbox) is not heard when the reader is started on `canvasElement`. To hear it, start the reader on `canvasElement.ownerDocument.body`.
- It does not reproduce the verbosity, the order or the timing of each real screen reader.

**It does not replace VoiceOver or NVDA.** Before publishing a component, check it by hand with VoiceOver (macOS/iOS) and NVDA (Windows).

## Real screen readers (VoiceOver and NVDA)

A separate run drives **real** screen readers over the `ScreenReader…` stories: VoiceOver on macOS (with WebKit) and NVDA on Windows (with Chromium), through [Guidepup](https://www.guidepup.dev) (`@guidepup/playwright`). It runs in CI once a week and on demand (workflow **Screen readers**), not on every PR: it is slow and each runner only has its own reader.

- `tests/screen-readers/cases.ts`: one case per `ScreenReader…` story, with the keys to press (or the elements to read) and what must be heard. The checks are **patterns**, not exact text, because each reader says it in its own words and order (`Menú, collapsed, button` in VoiceOver, `Menú button collapsed` in NVDA). Role and state words match in English and Spanish.
- `tests/screen-readers/stories.spec.ts`: loads each story in Storybook's iframe with `embed=true`, so the story's `play` function does not run and the reader starts on a clean story. A first test fails if a `ScreenReader…` story has no case: when you add one, add its case too.
- Stories tagged `!test` are skipped (`SCREEN_READERS_PENDING=1` runs them).
- Each test attaches what the reader said (`lector.txt`) to the HTML report, also when it passes.

### Running it locally

It takes over your screen reader, keyboard and focus while it runs: do not touch the machine until it ends.

```sh
# Once per machine: allow the screen reader to be automated (macOS asks for permissions).
npx guidepup setup
# Once per Guidepup version: install the screen reader assets.
npx guidepup install

npx playwright install webkit     # macOS (VoiceOver); on Windows: chromium (NVDA)
npm run build-storybook
npm run test:screen-readers
```

- On macOS, if `setup` cannot finish on its own, follow the [manual VoiceOver setup](https://www.guidepup.dev/docs/guides/manual-voiceover-setup) (VoiceOver Utility → *Allow VoiceOver to be controlled with AppleScript*).
- To run one story: `npm run test:screen-readers -- -g "AlbumCard"`.
- The run serves `storybook-static/` on port 6007. Rebuild Storybook after changing a story.
