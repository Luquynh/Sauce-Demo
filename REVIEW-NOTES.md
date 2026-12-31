# Review notes

This document describes the **current state** of the project and the reasoning behind choices, so a reviewer doesn't have to re-read all the code. Round-by-round change history is left out on purpose: it duplicates `CLAUDE.md` and drifts from the code fast. Once this project is under git, "what changed" belongs in commit messages.

## 1. Structure and why

| File                          | Role                                                               |
| ----------------------------- | ------------------------------------------------------------------ |
| `src/pages/login.page.ts`     | Locators and page actions. No `expect`.                            |
| `src/tests/login.spec.ts`     | All assertions live here.                                          |
| `src/fixtures/index.ts`       | `login` fixture (fresh page); re-exports `expect`.                 |
| `src/test-data/types.ts`      | Form data types. Every field `readonly`.                           |
| `src/test-data/login.data.ts` | `buildLoginData()`, `expected...()`, and expected-value constants. |

No `utils/` folder (see 2.4).

## 2. Design decisions

### 2.1 No assertions in the page object

`LoginPage` only has locators and actions. The test is responsible for every `expect`. Reason: reading the test file shows exactly what it verifies, and the page object never needs to import `expect`.

### 2.2 Every member is public except `page`

Rule: **every page-object member is public, only `page` is private.** Reason: when locators default to private and are opened one by one as tests need them, every new assertion forces an edit to the page object even though the page itself did not change. Making everything public means a new assertion only touches the test file.

Accepted trade-off: the page object's surface area is wider, and in theory a test could bypass the fill/action methods and poke at raw locators. At this scale that risk is small.

### 2.3 Test data is immutable

`buildLoginData()` does a shallow spread, so nested values (arrays, nested objects) in the returned object still point at the same values inside the base data. If a test mutates one of those in place, every later test in the same worker gets corrupted data. So **every** field of the data types is `readonly`. This only catches the mistake at compile time, but that is exactly when we want it caught.

### 2.4 No `utils/`, prefer self-explanatory values over mapping tables

A helper lives next to its one caller until a second caller appears. `utils/` is reserved for a helper that is **generic, pure, and knows nothing about this project's pages or data**, and has two or more callers. A file under `utils/` that imports from `src/test-data/` or `src/pages/` is not a util.

### 2.5 A missing field is `undefined`, not a separate "partial" type

The fill method takes `Partial<T>`. Every guard inside it checks `!== undefined`. Meaning: _no field_ means skip it, an _empty string_ is a value and gets filled. Do not pass `undefined` through the data factory's `overrides` parameter — its return type claims every field is present, so TypeScript would wrongly believe the field is a `string`.

### 2.6 Expected constants live beside the data

Expected strings/colors/etc. are not written inline in a spec — they get a name in the data file. Reason: no "magic" literals in test files, and changing an expected value (or supporting a second browser with different wording) means editing one place.

## 3. Known risk: autocomplete / react-select style widgets

If a widget filters its option list as you type (react-select, combobox autocomplete), **do not** `fill()` then blindly `press('Enter')`. The option list render is not synchronous with `fill()`; if Enter fires before the widget's menu re-renders and catches it, the keypress falls through to the native `<form>` and can trigger an unintended submit (implicit form submission). Always wait for the filtered option to render, then `.click()` it instead.

## 4. Maintenance notes

1. List anything the test depends on that could silently break if the target site changes (date/text formats, browser-specific validation messages, etc.).
2. If third-party ads/trackers can intercept clicks, block them in the fixture and verify the block actually works by capturing real network requests — don't assume a guessed host list is correct.
3. Note here if CI has not actually been run yet, even if `playwright.config.ts` already has an `IS_CI` branch for it.

## 5. Open decisions

- Keep `trace: 'on-first-retry'` or switch to `retain-on-failure` for easier local debugging?
- Add Firefox/WebKit projects? If so, revisit any browser-specific wording assertions.
