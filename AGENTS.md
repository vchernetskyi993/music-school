# Repository Instructions

## Testing Strategy

Prefer pure functional unit tests for deterministic behavior, following the existing utility test style in `src/utils/*.test.ts` and `src/hooks/*.test.ts`. For UI/library integration, keep component code thin and put app-specific decisions in testable pure functions.

Anything that can't be covered by pure unit tests (rendering, browser APIs, audio, routing, user interaction) goes to Playwright e2e tests in `e2e/`, run against the real app in Chrome.

No mocking: do not mock modules, components, or hooks, and do not add jsdom component tests. The only allowed fakes are at the browser boundary in e2e: the fake microphone (`e2e/fake-mic`), seeded `localStorage`, and stubbed external network requests (`page.route`).

## UI Target

Treat mobile as the primary target for app views. Keep controls and rendered learning prompts compact, readable, and usable on narrow screens first.

## Verification

Use `npm run verify` as the final verification command.

