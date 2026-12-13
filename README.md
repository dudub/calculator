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

129 tests, with 100% line coverage.

- **Unit tests** (Vitest) cover the evaluator, formatting, every reducer rule from the design doc, and the display selectors. Reducer tests are written as key sequences, for example `'2+3*4='` gives `14`.
- **Component tests** (React Testing Library) click buttons and press keys, and check what the user sees.
- Coverage must stay at 90% or more for lines, branches, functions and statements, or the test run fails.

Tests sit next to the code they test (`*.test.ts` / `*.test.tsx`).

## Deployment

The app is deployed to GitHub Pages by GitHub Actions (`.github/workflows/ci.yml`):

1. Every push and pull request runs lint, type check, tests with coverage, and the build.
2. On a push to `main`, if all checks pass, the `dist` folder is published to GitHub Pages.

To deploy your own copy:

1. Push the code to a GitHub repository.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. If the repository is not named `calculator`, change `base` in `vite.config.ts` to `'/<your-repo-name>/'`.
4. Push to `main`. The site appears at `https://<your-user>.github.io/<your-repo-name>/`.

To host it anywhere else, run `npm run build` and serve the `dist` folder as static files (set `base` in `vite.config.ts` to match the path you serve it from).

## How AI was used

The whole project was built together with Claude (Anthropic), working in a Claude project connected to this GitHub repository. The full conversation is in [TRANSCRIPT.md](TRANSCRIPT.md).

1. **Requirements interview.** I gave Claude the assignment and asked it to interview me before writing anything. It asked 16 questions one at a time, each with a recommendation (evaluation order, `=` and live preview, division by zero, precision, input rules, negative numbers, clear and backspace, keyboard, long numbers, TypeScript, testing depth, hosting, docs, layout). I made the decisions; some of them differ from its suggestions (for example the `±` button instead of a special `−` rule, and no Playwright tests).
2. **Design doc.** Claude wrote [docs/DESIGN.md](docs/DESIGN.md) from my answers. Section 4 lists every behavior rule and is the spec the tests follow.
3. **Task planning.** Claude split the design into 12 [GitHub issues](https://github.com/dudub/calculator/issues).
4. **Implementation.** Claude wrote the code and tests, one commit per issue group, ran lint, type check, tests and build, and checked the result in a headless browser. Every change came as a pull request that I reviewed and merged myself.
5. **Iterations from my feedback.** After the first version was live I asked for a better UI. Claude rendered three design options and I chose one. I then found a bug where long results were cut off with "…"; Claude fixed it and added my exact case as a test.
6. **Deployment problem.** The first GitHub Pages deploy failed on GitHub's side. Claude read the logs, found the cause and got it working with a new commit.

## Project files

- [docs/DESIGN.md](docs/DESIGN.md): the design document written before coding.
- [TRANSCRIPT.md](TRANSCRIPT.md): the full conversation with Claude, from the first prompt to the submission.
- [Issues](https://github.com/dudub/calculator/issues) and [pull requests](https://github.com/dudub/calculator/pulls?q=is%3Apr): the tasks and the changes.
