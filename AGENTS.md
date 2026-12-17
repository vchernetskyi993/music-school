# Repository Instructions

## Testing Strategy

Keep component code thin and put app-specific decisions in pure functions, so most behaviour is covered by pure tests.

| Layer | Tool | Use for |
| --- | --- | --- |
| Example tests | vitest `test` / `test.each` | fixed answers: lookup tables, formatting, specific edge cases |
| Property tests | `fast-check` inside vitest `test` | rules that must hold for any input |
| E2E tests | Playwright in `e2e/` | what pure tests can't cover: rendering, browser APIs, audio, routing, user interaction |

`npm test` runs example and property tests; `npm run test:e2e` runs e2e.

### Example tests

- Keep an example only if it documents a distinct behaviour or pins a found bug.
- Remove examples that only re-check a rule a property already covers.

### Property tests

- Use plain `fc.assert(fc.property(...))` inside a vitest `test`.
- Judge the check, not the function kind. A property must be clearly simpler than the code it tests:
  - membership or bounds: the result is in the roster, lies between min and max;
  - relations between outputs: order independence, scaling, symmetry;
  - round-trips where both directions are production code;
  - rejecting open-ended junk text.
- Never compute expected output by reimplementing the logic in the test (an oracle, a model, or replaying a reducer). If a property needs that, write examples instead.
- Finite input classes (negative, fraction, `NaN`, `Infinity`, whitespace positions) are examples, not properties.
- Pass randomness in as a `random: () => number` parameter, so fast-check controls it and failures replay from the printed seed.
- When a property fails, fix the bug and pin the shrunk counterexample as an example test.

### Test independence

- Test inputs, generators, filters and expected values must not depend on the production code under test: use literals and simple generators.
- Don't widen production exports just for tests.

### No mocking

- Don't mock modules, components or hooks, and don't add jsdom component tests.
- The only allowed fakes are at the browser boundary in e2e: the fake microphone (`e2e/fake-mic`), seeded `localStorage`, and stubbed external network requests (`page.route`).

## UI Target

Treat mobile as the primary target for app views. Keep controls and rendered learning prompts compact, readable, and usable on narrow screens first.

## Verification

Use `npm run verify` as the final verification command.

