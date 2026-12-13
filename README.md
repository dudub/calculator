# Calculator

[![CI and deploy](https://github.com/dudub/calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/dudub/calculator/actions/workflows/ci.yml)

A simple, clear calculator built with React and TypeScript. It supports addition, subtraction, multiplication and division with standard math order, and shows a live result while you type.

**Live demo:** https://dudub.github.io/calculator/

![Calculator screenshot](docs/screenshot.png)

## Features

- Digits 0 to 9, decimal point, `+ − × ÷`, `=`, `C` (clear), `⌫` (backspace) and `±` (toggle sign).
- Math order: `2 + 3 × 4 = 14`.
- Live preview of the result while typing; the full expression stays visible above the result.
- Negative numbers with `±`: `3 × 7 ±` shows `3 × (−7)`.
- Division by zero shows `Error`; the next key press starts fresh.
- Results are rounded to 12 significant digits, so `0.1 + 0.2` shows `0.3`. Very large or very small results use scientific notation.
- Full keyboard support:

  | Key | Action |
  |---|---|
  | `0`–`9` | digit |
  | `.` or `,` | decimal point |
  | `+` `-` `*` `/` | operators |
  | `Enter` or `=` | equals |
  | `Backspace` | delete last character |
  | `Escape` or `Delete` | clear |

## Getting started

Requires Node.js 20.19 or newer.

```bash
npm install
npm run dev        # start the dev server
npm test           # run all tests once
npm run test:watch # run tests in watch mode
npm run test:coverage
npm run lint
npm run typecheck
npm run build      # production build in dist/
npm run preview    # serve the production build
```

## How it works

All calculator behavior lives in pure TypeScript functions in `src/logic`, separate from React:

- `reducer.ts` takes the current state and a user action (digit, operator, equals, etc.) and returns the new state. It applies all the input rules, so the expression is always valid.
- `evaluate.ts` calculates the expression in two passes: first `×` and `÷`, then `+` and `−`, left to right. It does not use `eval()`.
- `format.ts` rounds results and builds the display strings.
- `selectors.ts` turns the state into the two display lines, including the live preview.

The React components in `src/components` only show the state and send actions. `useKeyboard` maps keyboard keys to the same actions as the buttons.

The full specification, with every behavior rule and the reasons behind the main decisions, is in [docs/DESIGN.md](docs/DESIGN.md).

## Testing

- **Unit tests** (Vitest) cover the evaluator, formatting, every reducer rule from the design doc, and the display selectors. Reducer tests are written as key sequences, for example `'2+3*4='` gives `14`.
- **Component tests** (React Testing Library) click buttons and press keys, and check what the user sees.
- Coverage must stay at 90% or more for lines, branches, functions and statements, or the test run fails.

## CI and deployment

GitHub Actions runs lint, type check, tests with coverage, and the build on every push and pull request. Pushes to `main` that pass all checks are deployed to GitHub Pages.

## Project history

- [docs/DESIGN.md](docs/DESIGN.md): the design document written before coding.
- [docs/transcripts/](docs/transcripts/): transcripts of the conversations with Claude used to plan and build this project.
- [Issues](https://github.com/dudub/calculator/issues): the tasks the work was split into.
