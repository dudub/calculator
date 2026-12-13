# Calculator App: Design Document

Status: Approved
Author: Dudu (with Claude)
Date: 2026-12-13

## 1. Goal

Build a simple, clear calculator as a React web app that supports the four basic arithmetic operations (addition, subtraction, multiplication, division). The app must be fully tested, well documented, and published as a public web page.

## 2. Scope

### In scope

- Digits 0 to 9 and a decimal point.
- Operators: `+`, `−`, `×`, `÷`.
- `=` to calculate, `C` to clear everything, `⌫` to delete the last character, `±` to flip the sign of a number.
- A display that shows the full expression and the result, with a live preview of the result while typing.
- Standard math order: `×` and `÷` before `+` and `−`.
- Keyboard support.
- Unit and component tests with a coverage gate, CI, and automatic deployment to GitHub Pages.

### Out of scope

- Brackets `( )`, percent, square root, memory keys (`M+`, `MR`), history.
- Repeating the last operation by pressing `=` again.
- Exact decimal math (a decimal library). We round the displayed result instead.
- Dark mode, themes, end to end browser tests (Playwright).

## 3. User Interface

### Layout

A single centered card with a fixed width of 340px (it shrinks only on screens narrower than that), so its size never changes with the content. Light theme only, plain CSS, no UI library.

```
┌─────────────────────────┐
│            2 + 3 × 4    │  ← expression line (small)
│                   14    │  ← result line (big)
├─────┬─────┬─────┬───────┤
│  C  │  ⌫  │  ±  │   ÷   │
│  7  │  8  │  9  │   ×   │
│  4  │  5  │  6  │   −   │
│  1  │  2  │  3  │   +   │
│     0     │  .  │   =   │
└───────────┴─────┴───────┘
```

Style: "minimal grid" (chosen from three options). Keys are square white tiles separated by thin lines, operators are blue, and `=` is a solid blue tile. Text in the display is right aligned.

### Display behavior

| State | Expression line (small) | Result line (big) |
|---|---|---|
| Empty | empty | `0` |
| Typing `2 + 3 × 4` | `2 + 3 × 4` | live preview: `14` |
| Typing `2 + 3 ×` (ends with operator) | `2 + 3 ×` | preview of last valid part is not shown; result line stays empty |
| After `=` | `2 + 3 × 4 =` | `14` |
| Division by zero after `=` | `5 ÷ 0 =` | `Error` |

The live preview is shown only when the expression ends with a number and contains at least one operator. While the expression is invalid (for example `5 ÷ 0`), the preview stays empty. The error only appears after `=`.

Negative numbers after an operator are shown in brackets: `3 × (−7)`. A negative first number is shown without brackets: `−7 + 3`.

If the expression is too long, the expression line scrolls horizontally. The result line never cuts a number off: up to 9 characters use the normal size, up to 12 a smaller size, and up to 16 the smallest size. Font sizes are relative to the display width, so this also holds on narrow phones.

## 4. Behavior Rules

These rules are the specification. Each rule has matching tests.

### 4.1 Digits and decimal point

1. A number can have at most 15 digits. Extra digit presses are ignored.
2. Leading zeros are removed: typing `0`, `0`, `7` gives `7`. A single `0` before the decimal point stays (`0.5`).
3. Pressing `.` when no number is being typed starts `0.`.
4. A second `.` in the same number is ignored.

### 4.2 Operators

1. Pressing an operator right after another operator replaces it: `5 + ×` becomes `5 ×`.
2. Pressing an operator when the expression is empty is ignored. (`−` is always "subtract"; negative numbers use `±`.)
3. A number that ends with `.` is allowed and is read as a whole number (`5.` equals `5`).

### 4.3 Sign button `±`

1. `±` flips the sign of the number being typed: `3 × 7 ±` shows `3 × (−7)`. Pressing it again gives `3 × 7`.
2. If no number is being typed (empty expression or right after an operator), `±` does nothing.
3. After `=`, `±` flips the sign of the result, which then becomes the first number of a new expression.

### 4.4 Equals `=`

1. `=` calculates the expression with standard math order. `2 + 3 × 4 =` gives `14`.
2. `=` with an operator at the end (`5 +`) does nothing.
3. `=` with a single number and no operator does nothing.
4. Pressing `=` again after a result does nothing.

### 4.5 After a result

1. An operator continues from the result: after `14`, pressing `+` gives `14 +`.
2. A digit or `.` starts a new calculation.
3. `±` flips the result (see 4.3).
4. `⌫` does nothing.

### 4.6 Clear and backspace

1. `C` clears everything and returns to the empty state.
2. `⌫` deletes the last character. If a number becomes empty (or only `−` is left), the number is removed. If the last item is an operator, the operator is removed.
3. `⌫` on an empty expression does nothing.

### 4.7 Errors

1. Division by zero shows `Error` in the result line after `=`.
2. After an error, the next key press starts fresh: a digit or `.` starts a new number, `C` clears, and operators, `±`, `⌫` and `=` just clear the error.

### 4.8 Number formatting and precision

1. Calculations use normal JavaScript numbers.
2. The displayed result is rounded to 12 significant digits, so `0.1 + 0.2` shows `0.3`.
3. Results with an absolute value of 1e12 or more, or smaller than 0.000001 (but not zero), are shown in scientific notation, for example `1.23456789e+15`.
4. `−0` is shown as `0`.
5. A result longer than 16 characters is shown in shorter scientific notation with fewer digits so it fits, for example `−0.0000333333333333` shows as `−3.3333333333e-5`. Only the display is shortened: the next calculation uses the full stored result.

## 5. Keyboard Support

| Key | Action |
|---|---|
| `0` to `9` | digit |
| `.` or `,` | decimal point |
| `+` | add |
| `-` | subtract |
| `*` | multiply |
| `/` | divide (default browser action prevented) |
| `Enter` or `=` | equals |
| `Backspace` | `⌫` |
| `Escape` or `Delete` | `C` |

When a key is pressed, the matching on screen button flashes briefly, so the user can see what happened. There is no keyboard key for `±`; it is only on screen.

## 6. Architecture

### 6.1 Overview

The logic is fully separated from React. All calculator behavior lives in pure TypeScript functions, so it can be tested without rendering anything. React only shows the state and sends user actions.

```
User (click / key)
      │
      ▼
 Action  ──►  calculatorReducer(state, action)  ──►  new State
                                                      │
                                                      ▼
                               selectors: expression text, preview, result
                                                      │
                                                      ▼
                                             React components
```

### 6.2 Folder structure

```
src/
  logic/
    types.ts          Token, State and Action types
    reducer.ts        calculatorReducer: applies the behavior rules (section 4)
    evaluate.ts       evaluates a token list with math order
    format.ts         rounding, scientific notation, display strings
    selectors.ts      expression text, live preview, result for the display
  components/
    Calculator.tsx    holds the reducer (useReducer), wires keyboard
    Display.tsx       expression line and result line
    Keypad.tsx        the button grid
    keys.ts           keypad layout and keyboard mapping (data)
  hooks/
    useKeyboard.ts    maps keyboard events to actions
  App.tsx
  main.tsx
  styles.css
  test/
    setup.ts          test setup (jest-dom matchers)
    press.ts          helper that turns a key sequence like "2+3*4=" into actions
*.test.ts(x) files sit next to the code they test.
```

### 6.3 Data model

```ts
type Operator = '+' | '-' | '*' | '/';

type Token =
  | { kind: 'number'; value: string }   // raw text, e.g. "-7", "0.", "12.5"
  | { kind: 'operator'; value: Operator };

type State = {
  tokens: Token[];
  mode: 'editing' | 'result' | 'error';
  lastExpression: Token[];               // shown as "2 + 3 × 4 =" after a result
};

type Action =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; operator: Operator }
  | { type: 'negate' }
  | { type: 'equals' }
  | { type: 'clear' }
  | { type: 'backspace' };
```

Numbers are kept as strings while typing, so `0.`, `0.50` and similar inputs are shown exactly as typed. They are converted to numbers only when evaluating.

The tokens always alternate: number, operator, number, and so on. The reducer guarantees this, so the evaluator never sees two operators in a row.

### 6.4 Evaluator

We write our own small evaluator. We do not use `eval()` or `new Function()`, because they are unsafe and hide the logic we want to show and test.

Since there are no brackets and the tokens always alternate, a simple two pass approach is enough:

1. First pass: go over the tokens and apply `×` and `÷` immediately, collecting the results into a list of terms joined by `+` and `−`.
2. Second pass: apply `+` and `−` from left to right.

Division by zero throws a `DivisionByZeroError`. The reducer catches it and switches to `error` mode. The preview selector catches it and returns an empty preview.

### 6.5 React components

- `Calculator` uses `useReducer(calculatorReducer, initialState)` and passes `dispatch` down.
- `Display` gets ready strings from the selectors. The result line has `aria-live="polite"` so screen readers announce results.
- `Keypad` renders the grid from a configuration array (label, action, aria-label, style), so the layout is data and easy to test.
- `useKeyboard` listens on `window` for `keydown`, maps the key to an action, dispatches it, and reports which button should flash.

### 6.6 Accessibility

- All buttons are real `<button>` elements with clear `aria-label`s (`divide`, `backspace`, `toggle sign`, `clear`).
- Visible focus styles.
- Good color contrast for text and buttons.

## 7. Testing Strategy

Tools: Vitest, React Testing Library, `@testing-library/user-event`, V8 coverage.

### 7.1 Unit tests (most of the tests)

- `evaluate.ts`: each operation alone, math order (`2 + 3 × 4 = 14`, `10 − 4 ÷ 2 = 8`), left to right for same level (`10 − 3 − 2 = 5`, `100 ÷ 10 ÷ 2 = 5`), negative numbers, decimals, division by zero.
- `format.ts`: `0.1 + 0.2` shows `0.3`, 12 significant digits, scientific notation thresholds on both sides, `−0` shows `0`, integers stay without decimal point.
- `reducer.ts`: one or more tests for every rule in section 4. Tests are written as table driven cases: a sequence of key presses and the expected display, for example `['2', '+', '3', '×', '4', '=']` → result `14`.
- `selectors.ts`: expression text with `×`, `÷`, `−` symbols and brackets for negatives; preview shown and hidden at the right times.

### 7.2 Component tests

- Clicking buttons updates the display (full flow from empty to result).
- Live preview appears while typing.
- Keyboard input works for every key in section 5, and `/` does not open the browser's quick find.
- `Error` appears on division by zero and the next key starts fresh.
- Buttons have the expected accessible names.

### 7.3 Coverage and CI

- Minimum coverage: 90% for lines, branches, functions and statements. The test run fails if it drops below.
- GitHub Actions runs on every push and pull request: install, lint (oxlint, the Vite template default), type check (`tsc --noEmit`), tests with coverage, build.

## 8. Build and Deployment

- Vite + React + TypeScript project.
- GitHub Actions workflow deploys the `dist` folder to GitHub Pages on every push to `main`, only after all checks pass.
- Vite `base` is set to the repository name so assets load correctly on GitHub Pages.
- The repository is public. The live link goes at the top of the README.

## 9. Documentation

1. **README.md**: live link, screenshot, features, how to install, run, test and build, a short "how it works" section, and links to this design doc and the transcripts.
2. **docs/DESIGN.md**: this document. Section 4 is the specification that the tests follow.
3. **docs/transcripts/**: Markdown transcripts of all Claude threads in this project, one file per thread, as required by the assignment. They are refreshed at the end of the work so they include the implementation threads too.

## 10. Decisions and Trade-offs

| Decision | Why |
|---|---|
| Full expression with math order, not step by step | Lets the display show the full expression, and is more interesting to test. |
| Own evaluator, no `eval()` | Safe, and shows the logic clearly. |
| Rounding to 12 significant digits, no decimal library | Fixes the common `0.1 + 0.2` problem with no extra dependency. Good enough for a basic calculator. |
| `±` button instead of a special `−` rule | Clearer for the user and simpler rules: `−` always means subtract. |
| No brackets | Keeps scope small; `±` covers negative numbers. |
| Logic separated from React | Most behavior is tested as pure functions, which is fast and precise. |
| No Playwright | Component tests already cover the user flows; keeps the setup light. |
| GitHub Pages | Free, code and live link in one place. |

## 11. Implementation Plan

1. Set up the Vite + React + TypeScript project, oxlint, Vitest, coverage config.
2. Write types, evaluator and formatter, with tests.
3. Write the reducer, rule by rule, with table driven tests.
4. Write selectors and React components, with component tests.
5. Add keyboard support and the button flash.
6. Style the UI.
7. Add CI and GitHub Pages deployment.
8. Write the README, add a screenshot, export transcripts.

## 12. Open Questions

None. The repository is `dudub/calculator` and the live page is https://dudub.github.io/calculator/.
