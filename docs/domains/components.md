# Components Domain

## Overview

84 Svelte 5 component directories with consistent API patterns. All use runes-based reactivity.

## Component Categories

### Layout

| Component                | Purpose                                                                    |
| ------------------------ | -------------------------------------------------------------------------- |
| AppShell, AppShellSimple | Page layouts with header/sidebar/content                                   |
| Header                   | Responsive nav header with hamburger collapse                              |
| Modal, ModalDialog       | Overlay containers                                                         |
| Drawer                   | Side panel overlay                                                         |
| Backdrop                 | Semi-transparent overlay with escape/focus trap                            |
| Collapsible              | Expandable sections                                                        |
| Accordion                | Exclusive/multi-open expandable sections                                   |
| SlidingPanels            | Panel transitions                                                          |
| TabbedMenu               | Tab navigation                                                             |
| Nav                      | Navigation wrapper                                                         |
| Breadcrumbs              | Breadcrumb trail (collapse + JSON-LD helpers)                              |
| WithSidePanel            | Two-column layout with collapsible/resizable panel                         |
| SplitPane                | Two panes, a draggable keyboard-operable separator (horizontal / vertical) |

### Interactive

| Component            | Purpose                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------- |
| Button               | Actions with intent/variant/size                                                                    |
| CopyButton           | Click-to-copy Button with copied/error feedback; `copyToClipboard()` util for code                  |
| ButtonGroupRadio     | Toggle group (single selection)                                                                     |
| Switch               | Boolean toggle                                                                                      |
| Slider               | Fancy range input (fill + optional thumb)                                                           |
| RangeSlider          | Dual-thumb Slider: `start` ≤ `end` on one track, no crossing, `minRange`, two hidden inputs         |
| Rating               | Star rating: radiogroup input (half steps, hover preview, form + validate) or read-only display     |
| ColorPicker          | Swatch palette (radiogroup) + native picker & hex field; any CSS color, form + validate             |
| TwCheck              | Styled checkbox/radio                                                                               |
| DropdownMenu         | Popover menu                                                                                        |
| ContextMenu          | Right-click / long-press menu at the cursor (the DropdownMenu engine + trigger semantics)           |
| CommandMenu          | Command palette (keyboard-driven)                                                                   |
| Pagination           | Standalone pager: compact prev/next or windowed page numbers; DataTable-compatible                  |
| Stepper              | Numbered step indicator for wizard/checkout flows; optional click navigation                        |
| TypeaheadInput       | Autocomplete input                                                                                  |
| ColorScheme          | Dark/light mode runtime + bootstraps; `ColorSchemeSwitcher` System / Light / Dark (group or button) |
| HoverExpandableWidth | Width-expanding container on hover                                                                  |

### Feedback

| Component              | Purpose                                                     |
| ---------------------- | ----------------------------------------------------------- |
| Notifications          | Toast notification system                                   |
| AlertConfirmPrompt     | Dialog factory (alert/confirm/prompt)                       |
| DismissibleMessage     | Closeable message banner                                    |
| Progress               | Progress bar                                                |
| Spinner                | Loading indicator (default SVG spinner)                     |
| SpinnerCircle          | CSS-only circular spinner with thickness/direction options  |
| SpinnerCircleOscillate | Animated Circle-based spinner with oscillating completeness |
| SpinnerUnicode         | Unicode character frame animation (17 variants)             |
| Skeleton               | Loading placeholder                                         |

### Form

| Component                                     | Purpose                                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Input (FieldInput, FieldSelect, etc.)         | Form fields                                                                                       |
| FieldMoney                                    | Money input storing integer minor units (e.g. cents)                                              |
| Calendar                                      | Month grid for single-date / range picking: keyboard grid, min/max, dropdown caption, i18n        |
| FieldDate, FieldDateRange                     | Date / date-range fields around Calendar: trigger + dialog or embedded; ISO hidden inputs         |
| FieldPhoneNumber                              | International phone input with country picker                                                     |
| FieldObject                                   | Dual-mode JSON object editor (pretty-print/raw)                                                   |
| CronInput                                     | Cron expression editor with presets and validation                                                |
| Fieldset                                      | Field grouping with legend                                                                        |
| FieldKeyValues                                | Key-value pair editor                                                                             |
| FieldColorPicker                              | ColorPicker in the field shell: visible label names the swatch group, description, validation box |
| FieldTable                                    | Rows × typed columns editor (text/number/select/checkbox/date/url/country cells)                  |
| FieldStruct                                   | One record × typed fields editor (an address, dimensions): FieldTable's cells, stacked            |
| FieldsBuilder                                 | Field-definition list editor ("what properties does a thing have?")                               |
| FieldAssets                                   | File/asset management                                                                             |
| FieldSingleAsset                              | One asset (avatar, logo, cover): replace-in-place tile, inline remove + undo, rollback on failure |
| LoginForm, LoginFormModal                     | Standalone login form with optional modal variant                                                 |
| RegisterForm                                  | Standalone registration form with declarative extra fields                                        |
| LoginOrRegisterForm, LoginOrRegisterFormModal | Composite login/register/verify form (3 modes, shared social-logins)                              |
| EmailVerifyForm                               | Post-registration email-verify form (OtpInput + resend cooldown)                                  |
| OtpInput                                      | Generic N-slot one-time-code input (numeric/alphanumeric, paste-distribute)                       |

### Display

| Component           | Purpose                                                                                              |
| ------------------- | ---------------------------------------------------------------------------------------------------- |
| Avatar              | User avatars with fallback                                                                           |
| UserAvatarMenu      | Avatar trigger + dropdown menu with header tile, color-scheme toggle, authed/unauthed states         |
| Pill                | Inline rounded badge/tag/chip (intent + variant + size, dismissible, dot, polymorphic span/a/button) |
| KbdShortcut         | Keyboard shortcut hints                                                                              |
| CodeBlock           | Copyable code sample: label/tabs + copy, JSON/HTTP/shell highlighting, line numbers, collapse        |
| Carousel            | Image/content slider with snap, keyboard nav, wheel scroll, arrows                                   |
| ListItemButton      | List item with actions                                                                               |
| AnimatedElipsis     | Loading dots animation                                                                               |
| IconSwap            | N-state visibility swap with opacity transitions (e.g. hamburger/X)                                  |
| DataTable           | Responsive data table with paging, selection, batch actions                                          |
| EmptyState          | Icon + title + description + CTA placeholder for empty lists/tables/search results                   |
| ThemePreview        | Theme color swatches                                                                                 |
| AssetsPreview       | Modal-based asset/file preview with zoom, pan, swipe, area clicking                                  |
| AssetsPreviewInline | Always-visible (non-modal) asset preview with same feature set                                       |
| Book                | Interactive book/flipbook with 3D page-flip, zoom, pan, areas                                        |
| BookResponsive      | Responsive Book wrapper: auto single/dual-page + inline mode                                         |
| Circle              | SVG circular progress indicator                                                                      |
| H                   | Semantic heading (h1-h6) with separate visual/semantic levels                                        |
| Separator           | Horizontal/vertical separator line                                                                   |
| Thc                 | Flexible renderer for text, HTML, components, or snippets                                            |
| Card                | Flexible card with image, title, footer; vertical/horizontal layout                                  |
| Stat                | KPI/stat card: label + value + delta with trend arrow and semantic coloring                          |
| DescriptionList     | Term/value list (`<dl>`): stacked or two-column by container query, hairlines, truncation, totals    |
| ListGroup           | Bordered box of wrapping rows (`<ul>`): header title/aside, hairlines, linked rows, empty, footer    |
| Timeline            | Vertical event list on a rail: dot/icon/custom markers, inline or opposite time, alternate layout    |
| Gantt               | Horizontal schedule chart: day/week/month axis, bars (stacked too), milestones, progress, row strip  |
| TrendChart          | Svelte wrapper for `@marianmeres/trend-chart` (subpath-only: `@marianmeres/stuic/trend-chart`)       |
| Tree                | Hierarchical tree view with keyboard nav and drag-and-drop                                           |
| X                   | Styled close/multiply SVG icon                                                                       |
| ImageCycler         | Auto-cycling image carousel with fade transitions and preloading                                     |
| PhoneFrame          | Phone-shaped bezel around a screenshot (or any content): link, clipped top window, notch, tokens     |

### E-commerce

| Component | Purpose                                                                                  |
| --------- | ---------------------------------------------------------------------------------------- |
| Cart      | Shopping cart with quantity controls, pricing, summary; default/compact/summary variants |
| Checkout  | Multi-step checkout flow (14 exported sub-components: atomic + composite steps)          |

---

## Imperative validate API

Every `Field*` component that uses the `validate` action exposes a small
imperative API on its component reference, accessed via `bind:this`. Form
components (`LoginForm`, `RegisterForm`, `LoginOrRegisterForm`,
`EmailVerifyForm`) compose those into form-level `validate()` /
`scrollToFirstError()`.

### Why

The `validate` action only runs on user-driven DOM events (`change`, first
`blur`). On a pristine, never-touched field the inline `validation-box` never
mounts — which silently breaks any flow that pre-populates errors via
`customValidator` on a fresh form. The imperative API lets a submit handler
force every "sleeping" field's validator to run, rendering inline errors all
at once — no synthetic `change` events, no DOM lookups, no id-format coupling.

### The `validate` prop — defaults & opt-out

All field components that use the `validate` action treat the prop with one
consistent rule:

| `validate` value           | Action                                                     |
| -------------------------- | ---------------------------------------------------------- |
| (omitted) / `undefined`    | **Enabled** with default options (the common case)         |
| `true`                     | Enabled with default options (explicit; same as omitting)  |
| `false`                    | **Disabled** — no validation, `validate()` becomes a no-op |
| `{ customValidator, ... }` | Enabled, with `ValidateOptions` overrides applied          |

So `<FieldInput required />` works as expected — required is enforced, and a
failed `validate()` (imperative or event-driven) renders the inline error.
Use `validate={false}` to bypass stuic's validation entirely.

> **Why default-on?** Hidden-input field components (`FieldPhoneNumber`,
> `FieldCountry`, `FieldObject`, `FieldAssets`, `FieldSingleAsset`, `FieldInputLocalized`,
> `FieldKeyValues`, `FieldTable`, `FieldStruct`, `FieldLikeButton`, `FieldDate`, `FieldDateRange`, `ColorPicker`, `FieldColorPicker`, `Rating`) _must_ be default-on because hidden
> inputs are excluded from native browser constraint validation — without the
> stuic action enforcing `required` in a `customValidator`, the attribute is a
> silent no-op. Plain-input field components were harmonized to the same
> default to keep the rule uniform: "`required` means required."

### Per-field methods

Available on `FieldInput`, `FieldMoney`, `FieldTextarea`, `FieldCheckbox`,
`FieldSelect`, `FieldFile`, `FieldObject`, `FieldAssets`, `FieldSingleAsset`, `FieldInputLocalized`,
`FieldKeyValues`, `FieldTable`, `FieldStruct`, `FieldPhoneNumber`, `FieldCountry`, `FieldLikeButton`,
`FieldRadios`, `FieldSwitch`, `FieldColorPicker`, `FieldOptions`, `FieldDate`, `FieldDateRange`,
`Switch`, and `ColorPicker`:

| Method                  | Returns                         | Purpose                                                       |
| ----------------------- | ------------------------------- | ------------------------------------------------------------- |
| `validate()`            | `ValidationResult \| undefined` | Run the validator now. Renders the inline message if invalid. |
| `clearValidation()`     | `void`                          | Clear the inline message and `setCustomValidity`.             |
| `getValidation()`       | `ValidationResult \| undefined` | Read cached state (no re-run).                                |
| `focus()`               | `void`                          | Focus the visible interactive element.                        |
| `scrollIntoView(opts?)` | `void`                          | Scroll the field into view. Defaults to `smooth` + `center`.  |

```svelte
<script>
	let nameField = $state<FieldInput>();

	function checkName() {
		const result = nameField?.validate();
		if (result && !result.valid) {
			console.warn("Name invalid:", result.message);
		}
	}
</script>

<FieldInput bind:this={nameField} bind:value={name} label="Name" required />
<Button onclick={checkName}>Check now</Button>
```

### Form-level methods

`LoginForm`, `RegisterForm`, `LoginOrRegisterForm`, and `EmailVerifyForm` each
expose:

| Method                      | Returns   | Purpose                                                                       |
| --------------------------- | --------- | ----------------------------------------------------------------------------- |
| `validate()`                | `boolean` | Run every inner field's validator. `true` if all valid.                       |
| `scrollToFirstError(opts?)` | `boolean` | Scroll the first invalid field into view + focus it. Call after `validate()`. |

`focusField(name)` (`boolean`) is additionally available on `RegisterForm`, `RegisterFormModal`, `LoginOrRegisterForm` and `LoginOrRegisterFormModal` — the composites delegate to the active inner form, so it returns `false` in login / verify mode.

```svelte
<script>
	let loginForm = $state<LoginForm>();

	async function handleCustomSubmit() {
		if (!loginForm?.validate()) {
			loginForm?.scrollToFirstError();
			return;
		}
		await api.login(/* ... */);
	}
</script>

<LoginForm bind:this={loginForm} onSubmit={handleCustomSubmit} />
<Button onclick={handleCustomSubmit}>Submit from outside</Button>
```

### Pristine-form errors pattern

The trap: an external `errors` prop wired into each field's `customValidator`
won't render until the user touches the field. Pair the existing prop with
an imperative `validate()` call from your submit handler:

```svelte
<!-- in your submit handler -->
<script>
	function handleContinue() {
		if (!validateAllFields([nameField /* ... */])) return;
		// ...submit
	}
</script>

<FieldInput
	bind:this={nameField}
	bind:value={address.name}
	required
	validate={{
		customValidator() {
			return externalErrors.find((e) => e.field === "name")?.message || "";
		},
	}}
/>
```

For aggregation across many fields, see
[validate-fields utilities](./utils.md#field-validation-aggregators).

---

## Field label layout (`labelLeft*`)

Every `InputWrap`-based `Field*` takes `labelLeft`, `labelLeftWidth` (`"normal" | "wide"`) and
`labelLeftBreakpoint` (default `480`). A non-zero breakpoint **overrides** `labelLeft`: the label
goes left when the field itself is at least that wide, and above the input when narrower. So the
effective default is "left from 480px", not `labelLeft={false}`; pass `labelLeftBreakpoint={0}`
to make `labelLeft` decide (the bundled forms do). The whole left layout (`.stuic-input` `flex`,
the label box's `left items-start mt-2`, the input box's `flex-3` / `flex-2`) is gated on a
non-empty `label`, so an unlabelled field never gets it: its input card starts at the field's
top at any width. `FieldCheckbox` and the radio rows render their own label box.

---

## LoginForm

Standalone login form with optional modal variant. Supports social logins, forgot password, remember me, client+server validation, i18n, and notifications integration.

### Exports

| Export                     | Kind      | Description                                   |
| -------------------------- | --------- | --------------------------------------------- |
| `LoginForm`                | component | Main login form                               |
| `LoginFormModal`           | component | Modal-wrapped login form with trigger support |
| `LoginFormProps`           | type      | Props for LoginForm                           |
| `LoginFormModalProps`      | type      | Props for LoginFormModal                      |
| `LoginFormData`            | type      | `{ email, password, rememberMe }`             |
| `LoginFormValidationError` | type      | `{ field, message }`                          |
| `createLoginFormT`         | function  | Builds the `t` prop from a (partial) catalog  |
| `LOGIN_FORM_MESSAGES_EN`   | constant  | Built-in English catalog (also the fallback)  |
| `LOGIN_FORM_MESSAGES_SK`   | constant  | Bundled Slovak catalog (opt-in)               |
| `LoginFormMessageKey`      | type      | Message key union                             |
| `LoginFormMessages`        | type      | One locale's catalog                          |

### Key Props (LoginForm)

| Prop               | Type                         | Default  | Description                                |
| ------------------ | ---------------------------- | -------- | ------------------------------------------ |
| `formData`         | `LoginFormData`              | empty    | Bindable form data                         |
| `onSubmit`         | `(data) => void`             | required | Submit callback                            |
| `isSubmitting`     | `boolean`                    | `false`  | Disables CTA                               |
| `errors`           | `LoginFormValidationError[]` | `[]`     | Field-specific server errors               |
| `error`            | `string`                     | —        | General error (renders alert above form)   |
| `onForgotPassword` | `() => void`                 | —        | Forgot password link (hidden if undefined) |
| `showRememberMe`   | `boolean`                    | `true`   | Show remember me checkbox                  |
| `submitButton`     | `Snippet`                    | —        | Custom CTA section                         |
| `socialLogins`     | `Snippet`                    | —        | Social/OAuth buttons below form            |
| `footer`           | `Snippet`                    | —        | Content below form (e.g., sign-up links)   |
| `notifications`    | `NotificationsStack`         | —        | Route errors to notification system        |
| `compact`          | `boolean`                    | `false`  | Compact layout (remember+submit in 1 row)  |
| `t`                | `TranslateFn`                | built-in | Translation function                       |

### Key Props (LoginFormModal)

Inherits all LoginForm props, plus:

| Prop         | Type                  | Default    | Description               |
| ------------ | --------------------- | ---------- | ------------------------- |
| `title`      | `string`              | `"Log In"` | Modal title               |
| `visible`    | `boolean`             | `false`    | Bindable modal visibility |
| `trigger`    | `Snippet<[{ open }]>` | —          | Optional trigger element  |
| `classModal` | `string`              | —          | CSS class for Modal box   |
| `noXClose`   | `boolean`             | `false`    | Hide close button         |

### CSS Tokens

Prefix: `--stuic-login-form-*`

`gap`, `gap-row`, `forgot-margin-y`, `forgot-margin-x`, `social-margin-top`, `social-gap`, `social-divider-color`, `social-divider-font-size`, `social-divider-margin-bottom`

### i18n

14 translation keys with `login_form.*` prefix covering labels, placeholders, validation messages, social divider text and the modal title. `createLoginFormT(messages)` falls back to English per key, so a catalog may be partial (and an app-wide dictionary can be passed as-is — the namespace keeps keys apart). Same pattern for `ContactUsForm`, `RegisterForm`, `EmailVerifyForm` and `LoginOrRegisterForm`.

---

## RegisterForm

Standalone registration form. Mirrors `LoginForm` conventions: `formData`, `onSubmit`, validation, errors, i18n, notifications, social-logins. Adds declarative `extraFields` (top/bottom positioning, custom validators) and an `extraFieldsSlot` escape hatch (e.g., terms checkbox).

Also covers **identity-first signup** (identity established by an OAuth provider / invite / magic link before the account exists): `showEmail` / `showPassword` unmount the credential fields, `credentialsSlot` replaces them, `socialPosition="top"` moves the provider buttons above the credentials, and the top-position extra fields (workspace id, invite code — required on every path) are closed off with a section rule so they don't read as a caption for the first provider button (`topFieldsSeparator`, on by default whenever such a field exists).

### Exports

| Export                        | Kind      | Description                                   |
| ----------------------------- | --------- | --------------------------------------------- |
| `RegisterForm`                | component | Main register form                            |
| `RegisterFormProps`           | type      | Props for RegisterForm                        |
| `RegisterFormData`            | type      | `{ email, password, passwordConfirm, extra }` |
| `RegisterFormValidationError` | type      | `{ field, message }`                          |
| `RegisterFieldConfig`         | type      | Declarative extra-field descriptor            |
| `ValidateRegisterFormOptions` | type      | Options for `validateRegisterForm`            |
| `createEmptyRegisterFormData` | function  | Factory for an empty `RegisterFormData`       |
| `validateRegisterForm`        | function  | `(data, t?, extraFields?, opts?) => Error[]`  |
| `createRegisterFormT`         | function  | Builds the `t` prop from a (partial) catalog  |
| `REGISTER_FORM_MESSAGES_EN`   | constant  | Built-in English catalog (also the fallback)  |
| `REGISTER_FORM_MESSAGES_SK`   | constant  | Bundled Slovak catalog (opt-in)               |
| `RegisterFormMessageKey`      | type      | Message key union                             |
| `RegisterFormMessages`        | type      | One locale's catalog                          |

### Key Props

| Prop                                                                   | Type                            | Default    | Description                                                               |
| ---------------------------------------------------------------------- | ------------------------------- | ---------- | ------------------------------------------------------------------------- |
| `formData`                                                             | `RegisterFormData`              | empty      | Bindable form data                                                        |
| `onSubmit`                                                             | `(data) => void`                | required   | Submit callback                                                           |
| `isSubmitting`                                                         | `boolean`                       | `false`    | Disables CTA                                                              |
| `submitDisabled`                                                       | `boolean`                       | `false`    | Consumer-owned block: disables CTA + blocks submit                        |
| `errors`                                                               | `RegisterFormValidationError[]` | `[]`       | Server field errors — self-clearing (see below)                           |
| `error`                                                                | `string`                        | —          | General error (alert above form)                                          |
| `showEmail`                                                            | `boolean`                       | `true`     | Render (mount) the email field                                            |
| `showPassword`                                                         | `boolean`                       | `true`     | Render (mount) the password + confirm fields                              |
| `showPasswordConfirm`                                                  | `boolean`                       | `true`     | Render password-confirm field                                             |
| `passwordMinLength`                                                    | `number`                        | `8`        | Min password length (input + validator)                                   |
| `credentialsSlot`                                                      | `Snippet`                       | —          | Content at the credentials position                                       |
| `emailFieldProps` / `passwordFieldProps` / `passwordConfirmFieldProps` | `Partial<FieldInputProps>`      | —          | Passthrough props per core field (`validate` composed, `value` ignored)   |
| `extraFields`                                                          | `RegisterFieldConfig[]`         | `[]`       | Declarative extra fields (top/bottom)                                     |
| `extraFieldsSlot`                                                      | `Snippet`                       | —          | Escape-hatch for non-FieldInput extras                                    |
| `topFieldsSeparator`                                                   | `boolean`                       | `true`     | Section rule closing the top-position extra-field group; `false` opts out |
| `submitButton`                                                         | `Snippet`                       | —          | Custom CTA section                                                        |
| `socialLogins`                                                         | `Snippet`                       | —          | OAuth buttons                                                             |
| `socialPosition`                                                       | `"top" \| "bottom"`             | `"bottom"` | Social block above the credentials or after the CTA                       |
| `footer`                                                               | `Snippet`                       | —          | Content below form                                                        |
| `notifications`                                                        | `NotificationsStack`            | —          | Route errors to notifications                                             |
| `t`                                                                    | `TranslateFn`                   | built-in   | Translation function                                                      |

**Imperative** (`bind:this`): `validate()`, `scrollToFirstError(opts?)`, `focusField(name)` — also forwarded by `RegisterFormModal`.

**`errors` lifecycle** (shared by `LoginForm`, `RegisterForm`, `ContactUsForm` and `CheckoutGuestForm` — see `createExternalFieldErrors` in [utils](./utils.md)): an entry whose `field` the form renders is tied to that field's value at delivery and self-clears (message + submit block) once the user edits it. An entry for anything else — a field you render yourself from a slot, or one switched off by a `show*` / `fields` prop — keeps blocking until the consumer removes it, since no edit there can answer it. Messages are painted as soon as they exist, so a failed submit never leaves a CTA that silently does nothing.

### CSS Tokens

Prefix: `--stuic-register-form-*`

`gap`, `gap-row`, `social-margin-top`, `social-margin-bottom`, `social-gap`, `social-divider-color`, `social-divider-line-color`, `social-divider-font-size`, `social-divider-margin-bottom`, `social-divider-margin-top`

---

## LoginOrRegisterForm

Composite form that toggles between `LoginForm`, `RegisterForm`, and (since 3.71) `EmailVerifyForm`. The mode switcher only exposes login/register tabs; verify is an outcome state entered programmatically (typically after a `requiresVerification` register response).

### Exports

| Export                               | Kind      | Description                                                                     |
| ------------------------------------ | --------- | ------------------------------------------------------------------------------- |
| `LoginOrRegisterForm`                | component | Composite form                                                                  |
| `LoginOrRegisterFormModal`           | component | Modal-wrapped variant                                                           |
| `LoginOrRegisterFormProps`           | type      | Props for the composite form                                                    |
| `LoginOrRegisterFormModalProps`      | type      | Props for the modal                                                             |
| `LoginOrRegisterFormMode`            | type      | `"login" \| "register" \| "verify"`                                             |
| `createLoginOrRegisterFormT`         | function  | Builds the `t` prop; English fallback over all four namespaces                  |
| `LOGIN_OR_REGISTER_FORM_MESSAGES_EN` | constant  | English catalog: own keys + login/register/verify forms' (the `t` is forwarded) |
| `LOGIN_OR_REGISTER_FORM_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in), same span                                      |
| `LoginOrRegisterFormMessageKey`      | type      | Message key union (all four namespaces)                                         |
| `LoginOrRegisterFormMessages`        | type      | One locale's catalog                                                            |

### Key Props

| Prop             | Type                            | Default    | Description                                                                |
| ---------------- | ------------------------------- | ---------- | -------------------------------------------------------------------------- |
| `mode`           | `LoginOrRegisterFormMode`       | `"login"`  | Bindable active mode                                                       |
| `loginData`      | `LoginFormData`                 | empty      | Bindable login form data                                                   |
| `registerData`   | `RegisterFormData`              | empty      | Bindable register form data                                                |
| `verifyEmail`    | `string`                        | `""`       | Bindable email used by EmailVerifyForm (auto-seeded on transitions)        |
| `onLogin`        | `(data) => void`                | required   | Login submit callback                                                      |
| `onRegister`     | `(data) => void`                | required   | Register submit callback                                                   |
| `onVerify`       | `(code: string) => void`        | —          | Verify submit callback (required only when using verify mode)              |
| `onResendCode`   | `() => Promise<void> \| void`   | —          | Resend handler — when set, EmailVerifyForm renders the resend control      |
| `loginProps`     | `Partial<LoginFormProps>`       | —          | Pass-through to inner LoginForm                                            |
| `registerProps`  | `Partial<RegisterFormProps>`    | —          | Pass-through to inner RegisterForm                                         |
| `verifyProps`    | `Partial<EmailVerifyFormProps>` | —          | Pass-through to inner EmailVerifyForm (e.g., `error`, `attemptsRemaining`) |
| `modeSwitcher`   | `Snippet`                       | —          | Override the built-in ButtonGroupRadio                                     |
| `socialLogins`   | `Snippet`                       | —          | Shared OAuth buttons (hidden in verify mode)                               |
| `socialPosition` | `"top" \| "bottom"`             | `"bottom"` | Shared social block above the active form or below it                      |
| `footer`         | `Snippet<[{ mode, setMode }]>`  | —          | Mode-aware footer                                                          |
| `isSubmitting`   | `boolean`                       | `false`    | Forwarded to all three forms                                               |
| `notifications`  | `NotificationsStack`            | —          | Routes errors to notifications                                             |
| `t`              | `TranslateFn`                   | built-in   | Translation function                                                       |

### Modal additions (`LoginOrRegisterFormModal`)

Inherits all `LoginOrRegisterForm` props, plus:

| Prop       | Type                  | Default    | Description                                                                 |
| ---------- | --------------------- | ---------- | --------------------------------------------------------------------------- |
| `title`    | `string`              | mode-aware | Modal title (defaults to "Log In" / "Create account" / "Verify your email") |
| `visible`  | `boolean`             | `false`    | Bindable visibility                                                         |
| `trigger`  | `Snippet<[{ open }]>` | —          | Optional trigger element                                                    |
| `noXClose` | `boolean`             | `false`    | Hide close button                                                           |

### CSS Tokens

Prefix: `--stuic-login-or-register-form-*`

`gap`, `switcher-margin-bottom`, `social-margin-top`, `social-margin-bottom`, `social-gap`, `social-divider-*`

### i18n

| Key                                           | Default             |
| --------------------------------------------- | ------------------- |
| `login_or_register_form.mode_login`           | `Log in`            |
| `login_or_register_form.mode_register`        | `Sign up`           |
| `login_or_register_form.mode_verify`          | `Verify`            |
| `login_or_register_form.modal_title_login`    | `Log In`            |
| `login_or_register_form.modal_title_register` | `Create account`    |
| `login_or_register_form.modal_title_verify`   | `Verify your email` |
| `login_or_register_form.social_divider`       | `or continue with`  |

---

## EmailVerifyForm

Post-registration email-verify form. Drop-in peer to `LoginForm` / `RegisterForm`. Renders a heading, a subhead with the bolded email address, a general error banner, an `OtpInput` (default 6 digits, auto-submits on completion), an optional attempts hint, a primary submit button, and an optional resend control with built-in cooldown countdown.

### Exports

| Export                          | Kind      | Description                                  |
| ------------------------------- | --------- | -------------------------------------------- |
| `EmailVerifyForm`               | component | Email-verify form                            |
| `EmailVerifyFormProps`          | type      | Props for EmailVerifyForm                    |
| `createEmailVerifyFormT`        | function  | Builds the `t` prop from a (partial) catalog |
| `EMAIL_VERIFY_FORM_MESSAGES_EN` | constant  | Built-in English catalog (also the fallback) |
| `EMAIL_VERIFY_FORM_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in)              |
| `EmailVerifyFormMessageKey`     | type      | Message key union                            |
| `EmailVerifyFormMessages`       | type      | One locale's catalog                         |

### Key Props

| Prop                    | Type                          | Default  | Description                                               |
| ----------------------- | ----------------------------- | -------- | --------------------------------------------------------- |
| `email`                 | `string`                      | required | Email shown in the subhead                                |
| `onSubmit`              | `(code: string) => void`      | required | Called with the entered code (auto + manual submit)       |
| `onResend`              | `() => Promise<void> \| void` | —        | When set, renders the resend control                      |
| `resendCooldownSeconds` | `number`                      | `30`     | Cooldown after a successful resend                        |
| `isSubmitting`          | `boolean`                     | `false`  | Disables submit + OtpInput                                |
| `error`                 | `string`                      | —        | General error (alert + applies error styling to OtpInput) |
| `attemptsRemaining`     | `number`                      | —        | Inline "{count} attempts remaining" hint                  |
| `codeLength`            | `number`                      | `6`      | Forwarded to OtpInput                                     |
| `otpInputProps`         | `Partial<OtpInputProps>`      | —        | Pass-through to inner OtpInput                            |
| `notifications`         | `NotificationsStack`          | —        | Route errors to notifications                             |
| `submitButton`          | `Snippet`                     | —        | Override submit section                                   |
| `footer`                | `Snippet`                     | —        | Content below resend control                              |
| `classInputBox`         | `string`                      | —        | Adds a box around error, OTP, hint and submit             |
| `t`                     | `TranslateFn`                 | built-in | Translation function                                      |

### CSS Tokens

Prefix: `--stuic-email-verify-form-*`

`gap`, `subheading-color`, `attempts-color`, `resend-color`, `resend-flash-color`

### i18n keys

`createEmailVerifyFormT(messages)` (English fallback per key); keys: `email_verify_form.heading`, `subheading`, `submit`, `submitting`, `resend_prompt`, `resend`, `resend_cooldown`, `resent`, `attempts_remaining`

---

## OtpInput

Generic N-slot one-time-code input. 6 numeric digits by default, configurable to 4–8. Building block for email-verify, future 2FA, and password-reset OTP flows.

### Exports

| Export          | Kind      | Description        |
| --------------- | --------- | ------------------ |
| `OtpInput`      | component | OTP input          |
| `OtpInputProps` | type      | Props for OtpInput |

### Key Props

| Prop           | Type                          | Default           | Description                                          |
| -------------- | ----------------------------- | ----------------- | ---------------------------------------------------- |
| `value`        | `string`                      | `""`              | Bindable concatenated value                          |
| `length`       | `number`                      | `6`               | Number of slots                                      |
| `onComplete`   | `(code: string) => void`      | —                 | Fired when all slots are filled                      |
| `oninput`      | `(value: string) => void`     | —                 | Fired on every change                                |
| `error`        | `boolean`                     | `false`           | Renders error styling + `aria-invalid`               |
| `disabled`     | `boolean`                     | `false`           | Disables all slots                                   |
| `autoFocus`    | `boolean`                     | `true`            | Auto-focus first empty slot on mount                 |
| `mode`         | `"numeric" \| "alphanumeric"` | `"numeric"`       | Restrict input characters                            |
| `autocomplete` | `string`                      | `"one-time-code"` | Pass-through to first slot for browser/iOS auto-fill |

### Behavior

- Auto-advance on input; backspace clears or jumps back
- Arrow keys navigate without modifying values
- Paste anywhere distributes from slot 0 (after sanitization + truncation)
- iOS / Android SMS auto-fill works via `autocomplete="one-time-code"` on slot 0
- Each slot announces `aria-label="Digit {n+1} of {length}"`
- Enter bubbles native submit to surrounding `<form>`

### CSS Tokens

Prefix: `--stuic-otp-input-*`

`gap`, `slot-size`, `font-size`, `bg`, `color`, `radius`, `border-width`, `border-color`, `border-color-focus`, `border-color-error`, `transition`

Falls back to shared structural tokens `--stuic-radius`, `--stuic-border-width`, `--stuic-transition`.

---

## FieldObject

Dual-mode JSON object editor with pretty-print and raw edit modes.

### Key Props

| Prop       | Type                         | Default  | Description                    |
| ---------- | ---------------------------- | -------- | ------------------------------ |
| `value`    | `string`                     | —        | Bindable JSON string           |
| `name`     | `string`                     | required | Input name for form submission |
| `label`    | `SnippetWithId \| THC`       | —        | Label content                  |
| `required` | `boolean`                    | `false`  | Required indicator             |
| `disabled` | `boolean`                    | `false`  | Disable editing                |
| `validate` | `boolean \| ValidateOptions` | —        | Enable validation              |

Features: pretty-print display with recursive depth, edit mode with auto-grow textarea, JSON syntax validation on apply, hidden input for form submission, responsive nested rendering.

Exported from Input: `FieldObject`, `FieldObjectProps`.

---

## FieldsBuilder

Composite form control for authoring an ordered list of field definitions — the end
user (typically non-technical) answers "what properties does a thing have?": add a
field, name it, pick its type, mark it required, reorder, delete. The bindable `value`
is a plain `FieldDef[]`; the type palette is a required prop (`types`), never a
built-in union. Emits a field list, NOT JSON Schema — compiling (and re-validating)
the list is the consumer's job, server-side. Own directory: `components/FieldsBuilder/`
(composes `InputWrap`, exports the validate quintet).

### Exports

| Export                                                             | Kind      | Description                                                 |
| ------------------------------------------------------------------ | --------- | ----------------------------------------------------------- |
| `FieldsBuilder`                                                    | component | Main component                                              |
| `FieldsBuilderProps`                                               | type      | Props type                                                  |
| `FieldDef`                                                         | type      | One field definition (the value unit)                       |
| `FieldLock`                                                        | type      | Per-field edit locks                                        |
| `FieldOptionDef`                                                   | type      | Choice-type option `{ value, label }`                       |
| `FieldColumnDef`                                                   | type      | One column of a `supportsColumns` field                     |
| `FieldTypeDef`                                                     | type      | Palette entry                                               |
| `FieldTypeExtraDef`                                                | type      | Palette-declared boolean / string / select extra            |
| `FieldColumnErrors`, `FieldDefRowErrors`                           | types     | `validateFieldDefs` result shapes                           |
| `LocalizedText`                                                    | type      | `string \| Record<language, string>`                        |
| `FIELDS_BUILDER_DEFAULT_TYPES`                                     | constant  | Starter palette (text/longtext/number/checkbox/select/date) |
| `FIELDS_BUILDER_DEFAULT_KEY_PATTERN`                               | constant  | `/^[a-z][a-z0-9_]{0,62}$/`                                  |
| `getLocalizedText`, `slugifyKey`, `uniqueKey`, `validateFieldDefs` | functions | Pure helpers (node-testable)                                |

### Key Props

| Prop                                               | Type                                           | Default  | Description                                      |
| -------------------------------------------------- | ---------------------------------------------- | -------- | ------------------------------------------------ |
| `value`                                            | `FieldDef[]`                                   | required | Bindable ordered field list                      |
| `name`                                             | `string`                                       | required | Hidden-input name                                |
| `types`                                            | `FieldTypeDef[]`                               | required | The type palette                                 |
| `languages`                                        | `string[]`                                     | —        | Multi-language labels/descriptions/options       |
| `keysImmutable`                                    | `boolean`                                      | `true`   | Freeze keys loaded from `value`                  |
| `deriveKeyFromLabel`                               | `boolean \| (label) => string`                 | `true`   | Live slug derivation (diacritics transliterated) |
| `reservedKeys`                                     | `string[] \| (key) => boolean`                 | —        | Forbidden keys (derivation auto-avoids them)     |
| `deleteMode`                                       | `"mark" \| "immediate"`                        | `"mark"` | Mark+undo vs outright removal                    |
| `onBeforeDelete`                                   | `(field) => void \| false \| Promise`          | —        | Delete veto (Tree `onMove`-style)                |
| `onBeforeTypeChange`                               | `(field, newType) => void \| false \| Promise` | —        | Type-change veto for pre-existing fields         |
| `onBeforeColumnDelete`, `onBeforeColumnTypeChange` | `(field, column[, newType]) => …`              | —        | Column veto hooks (stored columns only)          |
| `preview`                                          | `Snippet<[{ fields }]>`                        | —        | Live preview pane (side-by-side when wide)       |
| `maxFields`                                        | `number`                                       | —        | Add-limit                                        |

Features: collapsed rows (label + key + type chip) expanding to the full editor;
drag reorder + Move up/down buttons with aria-live announcements; `lock.*` per-field
locks (label/description always editable); unknown-type rows render degraded
read-only and round-trip untouched; per-row inline validation with
focus-first-offender `validate()`; `supportsOptions` types get an option editor,
`supportsColumns` types a column editor (each column: label / type from `columnTypes` /
key, plus that column type's options and extras), capped by `maxColumns`.

### CSS Tokens

Prefix: `--stuic-fields-builder-*`

`row-border`, `row-toggle-bg-hover`, `key-text`, `chip-bg`, `chip-text`, `chip-radius`,
`muted-text`, `warning-text`, `error-text`, `drop-indicator-color`,
`drop-indicator-height`, `row-opacity-dragging`, `row-opacity-deleted`, `preview-border`

---

## Checkout Components

14 exported sub-components organized as atomic building blocks + composite step pages.
CSS is split into modular partials (`_*.css`) imported by `index.css`.

### Atomic Components

| Component                 | Purpose                                                         | Key Props                                                       |
| ------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- |
| CheckoutProgress          | Step indicator with navigation                                  | `currentStep`, `steps`, `onNavigate`, `separator`               |
| CheckoutOrderSummary      | Price totals display (subtotal, shipping, tax, discount, total) | `totals`, `formatPrice`, `row`, `extraRows`                     |
| CheckoutCartReview        | Readonly cart display with summary                              | `items`, `onEditCart`, `thumbnail`, `title`                     |
| CheckoutGuestForm         | Guest checkout form (email, name, phone, B2B fields)            | `formData`, `onSubmit`, `showB2bFields`, `fields`               |
| CheckoutLoginForm         | Login form (wraps standalone LoginForm with checkout i18n)      | `formData`, `onSubmit`, `onForgotPassword`, `footer`            |
| CheckoutGuestOrLoginForm  | Composite guest/login with tabbed/stacked/single modes + modal  | `guestForm`, `loginForm`, `formMode`, `activeTab`, `loginModal` |
| CheckoutAddressForm       | Address input fieldset                                          | `address`, `label`, `requiredFields`, `countryField`            |
| CheckoutDeliveryOptions   | Delivery method radio selection with free shipping logic        | `options`, `selectedId`, `onSelect`, `subtotal`                 |
| CheckoutOrderReview       | Full order review with edit callbacks per section               | `order`, `onEditItems`, `onEditShippingAddress`                 |
| CheckoutOrderConfirmation | Order success screen with details                               | `order`, `orderId`, `onContinueShopping`                        |

**Internal (not exported):** `CheckoutSectionHeader` — reusable section header with left/right layout.

### Composite Step Components

All step components support `hideProgress?: boolean` to hide the built-in progress indicator (e.g. when rendered externally).

| Component            | Purpose                                           | Combines                                                   |
| -------------------- | ------------------------------------------------- | ---------------------------------------------------------- |
| CheckoutReviewStep   | Cart review + guest/login forms (2-column layout) | CartReview + GuestOrLoginForm (tabbed/stacked/single mode) |
| CheckoutShippingStep | Shipping + billing addresses + delivery selection | AddressForm (×2) + DeliveryOptions + OrderSummary sidebar  |
| CheckoutConfirmStep  | Order review + place order CTA                    | OrderReview + OrderSummary sidebar + validation errors     |
| CheckoutCompleteStep | Order confirmation with loading/error states      | Progress + OrderConfirmation (or error/loading fallback)   |

### CheckoutGuestOrLoginForm

Composite component combining guest and login forms with multiple display modes:

| FormMode       | Behavior                                              |
| -------------- | ----------------------------------------------------- |
| `"tabbed"`     | Pill-style tab switcher between guest/login (default) |
| `"stacked"`    | Both forms vertically stacked with "or" divider       |
| `"guest-only"` | Only guest form                                       |
| `"login-only"` | Only login form                                       |

Key props: `guestForm`, `loginForm` (pass-through config objects), `activeTab` (bindable: `"guest"` | `"login"`), `formMode`, `heading`, `hLevel`, `loginModal`.

`loginModal` prop: When provided, clicking the login tab opens a `LoginFormModal` instead of showing an inline login form. Accepts modal config: `title`, `classModal`, `classInner`, `classForm`, `noXClose`, `onClose`, `showRememberMe`.

Exported type: `CheckoutFormMode` (`"guest-only" | "login-only" | "tabbed" | "stacked"`).

### Checkout Architecture

- **i18n**: Full translation support via `t?: TranslateFn` on every component; 100+ default English keys
- **Validation**: Built-in validators (`validateEmail`, `validateAddress`, `validateCustomerForm`, `validateLoginForm`)
- **Factory helpers**: `createEmptyAddress()`, `createEmptyCustomerFormData()`, `createEmptyLoginFormData()`
- **Price formatting**: `defaultFormatPrice(cents)` — all prices in smallest currency unit (cents)
- **CSS tokens**: `--stuic-checkout-*` prefix; modular CSS partials (`_shared.css`, `_*.css`) in `Checkout/`
- **Data types**: `CheckoutOrderData`, `CheckoutAddressData`, `CheckoutDeliveryOption`, `CheckoutOrderTotals`, etc.
- **Snippet overrides**: Every component offers snippet props to replace default sections

---

## Props Pattern

All components share universal props:

```ts
interface CommonProps {
	unstyled?: boolean; // Skip all default styling
	class?: string; // Additional CSS classes (merged via twMerge)
	el?: HTMLElement; // Bindable element reference
}
```

### Full Props Example

```svelte
<script lang="ts" module>
	import type { HTMLButtonAttributes } from "svelte/elements";
	import type { Snippet } from "svelte";

	export interface Props extends Omit<HTMLButtonAttributes, "children"> {
		children?: Snippet;
		intent?: "primary" | "accent" | "destructive" | "warning" | "success" | "info";
		variant?: "solid" | "outline" | "ghost" | "soft" | "link";
		unstyled?: boolean;
		class?: string;
		el?: HTMLButtonElement;
	}
</script>

<script lang="ts">
	let {
		children,
		intent = "primary",
		variant = "solid",
		unstyled = false,
		class: classProp,
		el = $bindable(),
		...rest
	}: Props = $props();
</script>
```

---

## Snippet Pattern

Content passed via Svelte 5 snippets (not slots):

```svelte
<Modal>
	{#snippet header()}
		<h2>Modal Title</h2>
	{/snippet}

	<p>Modal content goes here.</p>

	{#snippet footer()}
		<Button>Close</Button>
	{/snippet}
</Modal>
```

### Snippet with Parameters

```svelte
<Carousel items={images}>
	{#snippet renderItem({ item, index, active })}
		<img src={item.src} class:active />
	{/snippet}
</Carousel>
```

---

## Intent + Variant System

**Intent** defines semantic meaning (color palette):

- `primary` - Main actions
- `accent` - Secondary emphasis
- `destructive` - Dangerous actions
- `warning` - Caution states
- `success` - Positive states

**Variant** defines visual treatment:

- `solid` - Filled background, contrasting text
- `outline` - Transparent bg, colored border/text
- `ghost` - Transparent bg, subtle hover
- `soft` - Muted tinted background
- `link` - Minimal, text decoration only

`solid` is the intent's fill pairing (`{intent}` + `{intent}-foreground`). The other four draw
intent-colored text, which reads `surface-{intent}-foreground` (never the raw intent, a fill
color that often fails as text); `soft` also takes its background from `surface-{intent}`.
`Pill` follows the same contract, asserted for both in
`src/lib/components/intent-colors.svelte.test.ts`.

```svelte
<Button intent="destructive" variant="outline">Delete</Button>
<Button intent="success" variant="soft">Saved</Button>
```

---

## CSS Architecture

### Data Attributes (not classes)

Variants use data attributes for CSS targeting:

```svelte
<button
  class="stuic-button"
  data-intent={intent}
  data-variant={variant}
  data-size={size}
>
```

### Internal Variables Pattern

Components use private CSS vars (`--_*`) set by intent/variant:

```css
/* Intent sets color palette: the fill pairing and the tint pairing */
.stuic-button[data-intent="primary"] {
	--_color: var(--stuic-color-primary);
	--_fg: var(--stuic-color-primary-foreground);
	--_tint: var(--stuic-color-surface-primary /* 15% mix fallback */);
	--_on-tint: var(--stuic-color-surface-primary-foreground, var(--_color));
}

/* Variant determines how colors apply */
.stuic-button[data-variant="solid"] {
	--_bg: var(--_color);
	--_text: var(--_fg);
}
.stuic-button[data-variant="soft"] {
	--_bg: var(--_tint);
	--_text: var(--_on-tint);
}

/* Base styles use internal vars */
.stuic-button {
	background: var(--_bg);
	color: var(--_text);
}
```

---

## Breadcrumbs

Breadcrumb navigation trail — `<nav aria-label>` + ordered list (the WAI-ARIA APG pattern) with the last crumb marked `aria-current="page"`. Long trails optionally collapse their middle into an expandable ellipsis button (`maxItems` + `itemsBeforeCollapse`/`itemsAfterCollapse`; a new `items` array re-collapses). Ships schema.org `BreadcrumbList` JSON-LD helpers for SEO — usable standalone in `<svelte:head>` or rendered inline by the component via the `jsonLd` prop.

### Exports

| Export                     | Kind      | Description                                                       |
| -------------------------- | --------- | ----------------------------------------------------------------- |
| `Breadcrumbs`              | component | Main component                                                    |
| `BreadcrumbsProps`         | type      | Props type                                                        |
| `BreadcrumbItem`           | type      | `{ label: string; href?: string }`                                |
| `breadcrumbsJsonLd`        | function  | Builds the schema.org `BreadcrumbList` object                     |
| `breadcrumbsJsonLdScript`  | function  | Full `<script type="application/ld+json">` string, `{@html}`-safe |
| `BreadcrumbsJsonLdOptions` | type      | `{ baseUrl? }` — resolves relative hrefs to absolute URLs         |
| `BreadcrumbListJsonLd`     | type      | The JSON-LD output shape (+ `BreadcrumbListItemJsonLd`)           |
| `createBreadcrumbsT`       | function  | Builds the `t` prop from a (partial) message catalog              |
| `BREADCRUMBS_MESSAGES_EN`  | constant  | Built-in English catalog (also the fallback)                      |
| `BREADCRUMBS_MESSAGES_SK`  | constant  | Bundled Slovak catalog (opt-in)                                   |
| `BreadcrumbsMessageKey`    | type      | Message key union                                                 |
| `BreadcrumbsMessages`      | type      | One locale's catalog                                              |

### Key Props

| Prop                                       | Type                     | Default | Description                                           |
| ------------------------------------------ | ------------------------ | ------- | ----------------------------------------------------- |
| `items`                                    | `BreadcrumbItem[]`       | —       | The trail, first-to-current; last item = current page |
| `separator`                                | `string`                 | `"/"`   | Separator text (or the `renderSeparator` snippet)     |
| `maxItems`                                 | `number`                 | `0`     | Collapse when longer than this; `0` never collapses   |
| `itemsBeforeCollapse`/`itemsAfterCollapse` | `number`                 | `1`/`1` | Crumbs kept visible around the ellipsis               |
| `jsonLd`                                   | `boolean \| { baseUrl }` | `false` | Render `BreadcrumbList` JSON-LD along with the trail  |
| `t`                                        | `TranslateFn`            | English | i18n (`createBreadcrumbsT`)                           |

Snippets: `renderItem` (`(item, index, isLast)`), `renderSeparator`. Class slots: `class`, `classItem`, `classLink`, `classCurrent`, `classSeparator`. Data attributes: `data-current` on the current `<li>`.

### CSS Tokens

Prefix: `--stuic-breadcrumbs-*`

`gap`, `font-size`, `text`, `text-hover`, `text-current`, `font-weight-current`, `separator-text`, `transition` (falls back to `--stuic-transition`)

---

## Card

Flexible, responsive card for displaying content in a contained box. Supports images (top or side), titles, descriptions, footers, and interactive states.

### Exports

| Export        | Kind      | Description                  |
| ------------- | --------- | ---------------------------- |
| `Card`        | component | Main card component          |
| `CardProps`   | type      | Props type                   |
| `CardVariant` | type      | `"vertical" \| "horizontal"` |

### Key Props

| Prop                  | Type          | Default      | Description                                       |
| --------------------- | ------------- | ------------ | ------------------------------------------------- |
| `image`               | `string`      | —            | Image URL                                         |
| `eyebrow`             | `THC`         | —            | Small label above title                           |
| `title`               | `THC`         | —            | Card title                                        |
| `description`         | `THC`         | —            | Short description                                 |
| `variant`             | `CardVariant` | `"vertical"` | Layout direction                                  |
| `href`                | `string`      | —            | Renders as `<a>`                                  |
| `onclick`             | `(e) => void` | —            | Renders as `<button>`                             |
| `disabled`            | `boolean`     | `false`      | Disable interaction                               |
| `horizontalThreshold` | `number`      | `480`        | Width (px) to auto-switch to vertical; 0 disables |

Snippets: `children`, `renderImage`, `renderBadge`, `renderContent`, `renderFooter`.

### CSS Tokens

Prefix: `--stuic-card-*`

`bg`, `bg-hover`, `border`, `border-hover`, `padding`, `content-gap`, `image-aspect-ratio`, `image-object-fit`, `image-width-horizontal`, `radius`, `shadow`, `shadow-hover`, `ring-width`, `ring-color`, `eyebrow-font-size`, `eyebrow-text`, `title-font-size`, `title-font-weight`, `title-text`, `description-font-size`, `description-text`, `opacity-disabled`

---

## ColorPicker

A swatch palette plus a custom-color escape hatch. The palette is a `role="radiogroup"` of swatch buttons (roving tabindex, wrapping Left/Right, Up/Down by one _rendered_ row — measured from the layout, so it survives wrapping — Home/End, Delete/Backspace to clear, an optional crossed-out "no color" swatch); the custom row is the native `<input type="color">` next to a hex text field. A hidden input carries `name`/value with the `validate` action and `required` enforced (hidden inputs skip native constraint validation).

`columns` caps swatches per row rather than forcing a grid — a phone too narrow for N wraps to fewer instead of scrolling the page sideways.

Swatch values are **never parsed** — they go to CSS as `--stuic-color-picker-swatch-color`, so a palette may hold hex, `oklch(...)`, `transparent`, or `var(--stuic-color-primary)` (`COLOR_PICKER_PALETTE_THEME` does exactly that, and the stored value keeps following the theme). Selection is a ring drawn _outside_ the swatch, which reads on any color without luminance math. Mobile needs no special path: the native input opens the platform picker, so there is no popover to fight the on-screen keyboard; swatches grow to ~44px on a coarse pointer and the hex field carries the iOS zoom guard.

### Exports

| Export                       | Kind      | Description                                  |
| ---------------------------- | --------- | -------------------------------------------- |
| `ColorPicker`                | component | Main component                               |
| `ColorPickerProps`           | type      | Props type                                   |
| `ColorPickerCustom`          | type      | `"both" \| "native" \| "text" \| false`      |
| `ColorPickerSwatch`          | type      | `string \| ColorPickerSwatchObject`          |
| `ColorPickerSwatchObject`    | type      | `{ value, label? }`                          |
| `COLOR_PICKER_PALETTE`       | constant  | Default palette (12 hues + white/grey/black) |
| `COLOR_PICKER_PALETTE_THEME` | constant  | Opt-in design-token palette                  |
| `createColorPickerT`         | function  | Builds the `t` prop from a (partial) catalog |
| `COLOR_PICKER_MESSAGES_EN`   | constant  | Built-in English catalog (also the fallback) |
| `COLOR_PICKER_MESSAGES_SK`   | constant  | Bundled Slovak catalog (opt-in)              |
| `ColorPickerMessageKey`      | type      | Message key union                            |
| `ColorPickerMessages`        | type      | One locale's catalog                         |

### Key Props

| Prop                                                  | Type                                    | Default                | Description                                                                                                                                    |
| ----------------------------------------------------- | --------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                                               | `string`                                | `""`                   | Bindable; any CSS color string, stored verbatim. `""` = no color                                                                               |
| `palette`                                             | `ColorPickerSwatch[]`                   | `COLOR_PICKER_PALETTE` | Color strings or `{ value, label }` objects; `[]` renders no palette                                                                           |
| `columns`                                             | `number`                                | —                      | Cap of N swatches per row (a narrower container wraps to fewer). Unset = as many as fit                                                        |
| `custom`                                              | `"both" \| "native" \| "text" \| false` | `"both"`               | Which custom-color controls render under the palette                                                                                           |
| `allowClear`                                          | `boolean`                               | `true`                 | Clear swatch + Delete/Backspace + an emptied hex field                                                                                         |
| `name`, `required`, `validate`, `setValidationResult` |                                         |                        | Form integration — same contract as the `Field*` components; imperative `validate()` / `clearValidation()` / `getValidation()` via `bind:this` |
| `onchange`                                            | `(value: string) => void`               | —                      | User **commits** only (see below)                                                                                                              |
| `t`                                                   | `TranslateFn`                           | English                | Group label, swatch names, "no color", custom-color labels, required message                                                                   |

Class slots: `class`, `classSwatch`. `labelledby` (an element id) names the swatch group via `aria-labelledby` instead of `label`'s `aria-label`.

**In a form layout** use `FieldColorPicker` (exported from `Input`): the same `InputWrap` shell as every `Field*` (visible label, description, validation box, `labelLeft*`, `InputWrapClassProps`), with the picker props forwarded. The visible label names the radiogroup via `labelledby`; `focus()` / `scrollIntoView()` join the imperative API so `scrollToFirstInvalidField` works. The Input stylesheet exempts inputs inside `.stuic-color-picker` from its field-input rules (`:where(:not(.stuic-color-picker *))`, zero specificity) — otherwise the hex field and native picker would lose their border, font and size inside the shell.

### Preview vs commit

`value` updates live while the native OS picker is dragged and while a valid color is typed into the hex field (so `bind:value` previews); `onchange` — and the hidden input's `change`, which is what re-runs validation — fires only on a commit: a swatch click, an arrow onto a _different_ swatch (a radio does not re-fire for the checked one), the native picker's `change`, or Enter/blur in the hex field. An unparseable hex field commits nothing and snaps back.

The hex field normalizes hex in any spelling (`#0f0`, `3b82f6`) to lowercase `#rrggbb`; anything else `CSS.supports("color", …)` accepts is kept verbatim. Because a focused field must own its own DOM value, it is written explicitly rather than driven by a reactive `value=` — Svelte skips a write when the expression matches what it last wrote, which is exactly the snap-back case.

### CSS Tokens

Prefix: `--stuic-color-picker-*`

`gap`, `custom-gap`, `swatch-size`, `swatch-size-touch`, `swatch-border`, `swatch-scale-hover`, `swatch-ring-width`, `swatch-ring-gap`, `swatch-ring-color`, `swatch-ring-gap-color`, `ring-width`, `ring-color`, `clear-color`, `clear-bg`, `text-width`, `text-bg`, `text-border`, `text-color`, `text-placeholder`, `text-font-family`, `text-font-size`, `text-font-size-touch-min`, `opacity-disabled`

Radius and border width use the shared-token fallback pattern (`swatch-radius` / `text-radius` / `*-border-width` → `--stuic-radius` / `--stuic-border-width`).

---

## ContextMenu

Right-click / long-press triggered menu positioned at the pointer. Wraps content into a context target area: `contextmenu` (right-click), long-press (touch/pen, via the `longPress` attachment), or Shift+F10 / the menu key open the menu anchored at the interaction point (an invisible 0×0 fixed anchor the underlying DropdownMenu positions against). The menu panel **is** a `DropdownMenu` — item model, keyboard navigation, search, overflow handling, and theming (`--stuic-dropdown-menu-*`) all come from there.

### Exports

| Export                     | Kind      | Description                                          |
| -------------------------- | --------- | ---------------------------------------------------- |
| `ContextMenu`              | component | Main component                                       |
| `ContextMenuProps`         | type      | Props type                                           |
| `ContextMenuItem`          | type      | Alias of `DropdownMenuItem` (full item model)        |
| `ContextMenuActionItem`    | type      | Alias of `DropdownMenuActionItem`                    |
| `ContextMenuPosition`      | type      | Alias of `DropdownMenuPosition`                      |
| `ContextMenuSearchConfig`  | type      | Alias of `DropdownMenuSearchConfig`                  |
| `createContextMenuT`       | function  | Builds the `t` prop from a (partial) message catalog |
| `CONTEXT_MENU_MESSAGES_EN` | constant  | Built-in English catalog (also the fallback)         |
| `CONTEXT_MENU_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in)                      |
| `ContextMenuMessageKey`    | type      | Message key union                                    |
| `ContextMenuMessages`      | type      | One locale's catalog                                 |

### Key Props

| Prop        | Type                  | Default               | Description                                                                             |
| ----------- | --------------------- | --------------------- | --------------------------------------------------------------------------------------- |
| `items`     | `ContextMenuItem[]`   | —                     | Menu items (the DropdownMenu item model)                                                |
| `children`  | `Snippet`             | —                     | The right-clickable / long-pressable target area content                                |
| `isOpen`    | `boolean`             | `false`               | Bindable; programmatic `true` anchors at the target area                                |
| `disabled`  | `boolean`             | `false`               | Triggers inert — the native context menu works again                                    |
| `longPress` | `number \| false`     | `500`                 | Long-press duration ms (touch/pen); `false` disables                                    |
| `position`  | `ContextMenuPosition` | `"bottom-span-right"` | Placement relative to the pointer (below-right = native convention); flips at the edges |
| `t`         | `TranslateFn`         | English               | Localizes the sr-only menu label (`createContextMenuT`)                                 |

Pass-throughs to the underlying DropdownMenu: `offset` (default `"0px"`), `maxHeight`, `closeOnSelect`, `closeOnClickOutside`, `closeOnEscape`, `search`, `showBackdrop`, `scrollbarGutter`, `noScrollLock`, `forceFallback`, `onOpen`/`onClose`/`onSelect`, and the menu part classes (`classDropdown`, `classItem`, …). Class slots on the wrapper: `class`. Bindables: `el` (target wrapper), `dropdownEl` (open menu). Data attributes on the wrapper: `data-open` (while open), `data-longpress` (long-press enabled — drives the CSS suppressing the platform's own long-press behaviors).

### CSS Tokens

None of its own — theme the menu via `--stuic-dropdown-menu-*`. `.stuic-context-menu` is the target area hook; `[data-open]` styles it while the menu is open.

---

## CopyButton

Click-to-copy button with built-in feedback. It IS a `Button` (same intent/variant/size/theming) that writes `text` to the clipboard on click, flips to a "copied" state for `feedbackDuration` ms (check icon, `success` intent, localized label / accessible name, visually hidden `role="status"` announcement) and reports the outcome via `onCopied` / `onError`. A failed write (clipboard unavailable, denied, getter threw) is the "error" state (× icon, `destructive` intent). Icon-only by default; `label` (THC or `true`) adds a visible label. The write itself is the `copyToClipboard()` util (async Clipboard API + `execCommand("copy")` fallback), usable without the button.

### Exports

| Export                       | Kind      | Description                                                   |
| ---------------------------- | --------- | ------------------------------------------------------------- |
| `CopyButton`                 | component | Main component                                                |
| `CopyButtonProps`            | type      | Props type                                                    |
| `CopyButtonState`            | type      | `"idle" \| "copied" \| "error"`                               |
| `CopyButtonText`             | type      | `string \| (() => string \| Promise<string>)`                 |
| `createCopyButtonT`          | function  | Builds the `t` prop from a (partial) message catalog          |
| `COPY_BUTTON_MESSAGES_EN`    | constant  | Built-in English catalog (also the fallback)                  |
| `COPY_BUTTON_MESSAGES_SK`    | constant  | Bundled Slovak catalog (opt-in)                               |
| `CopyButtonMessageKey`       | type      | Message key union (`copy`, `copied`, `copy_failed`)           |
| `CopyButtonMessages`         | type      | One locale's catalog                                          |
| `copyToClipboard`            | function  | (utils) `(text) => Promise<void>` — the write the button does |
| `isCopyToClipboardSupported` | function  | (utils) any clipboard write path available? (false in SSR)    |

### Key Props

| Prop                                | Type                                        | Default            | Description                                                              |
| ----------------------------------- | ------------------------------------------- | ------------------ | ------------------------------------------------------------------------ |
| `text`                              | `string \| () => string \| Promise<string>` | required           | What to copy; a getter is resolved on click                              |
| `label`                             | `THC \| true`                               | —                  | Visible label; omit for icon-only (aria-label from `t`), `true` = "Copy" |
| `labelCopied`                       | `THC`                                       | `t("copied")`      | Label while copied                                                       |
| `labelError`                        | `THC`                                       | `t("copy_failed")` | Label while in error                                                     |
| `icon` / `iconCopied` / `iconError` | `string \| false`                           | copy / check / ×   | Icons per state; `icon={false}` = no icons                               |
| `feedbackDuration`                  | `number`                                    | `2000`             | ms the feedback stays; `0` = until the next click                        |
| `intentCopied`                      | `IntentKey \| false`                        | `"success"`        | Intent while copied; `false` keeps `intent`                              |
| `intentError`                       | `IntentKey \| false`                        | `"destructive"`    | Intent while in error; `false` keeps `intent`                            |
| `onCopied`                          | `(text) => void`                            | —                  | After a successful copy                                                  |
| `onError`                           | `(error) => void`                           | —                  | After a failed copy                                                      |
| `onclick`                           | `(e) => void`                               | —                  | Runs first; `preventDefault()` skips the copy                            |
| `tooltip`                           | `boolean \| string \| TooltipConfig`        | icon-only: `true`  | State-aware tooltip ("Copy" → "Copied"), live while showing              |
| `variant` / `size`                  | Button's                                    | `"ghost"` / `"sm"` | Defaults differ from Button                                              |
| `t`                                 | `TranslateFn`                               | English            | i18n                                                                     |

Snippets: `children` (full content override, receives `{ state, copied }`). Class slots: `class`, `classIcon`, `classLabel`. `data-state` is kept even when `unstyled` (it is behavior, not styling).

### CSS Tokens

Prefix: `--stuic-copy-button-*` (the surface themes via `--stuic-button-*`)

`icon-size`, `icon-pop-duration`, `icon-pop-scale`

---

## DescriptionList

The term-and-value list — the read-only block on every detail page, drawer and back-office panel. Renders `<dl>` › `<div>` per pair › `<dt>` + `<dd>` (plus an optional second `<dd>` qualifying the value), which is what the spec provides for grouping a term with its details and what lets each row be a grid without subgrid. No ARIA is added: a `<dl>` already has list semantics. Two equal ways to feed it — `items` for flat lists, `children` for markup-heavy ones — because the CSS selects **structurally** (`dl > div > dt`, `> div > dd + dd`), so a hand-written row renders identically to a generated one. Not an editor (that is `FieldKeyValues`) and not a table.

### Exports

| Export                       | Kind      | Description                                                                                              |
| ---------------------------- | --------- | -------------------------------------------------------------------------------------------------------- |
| `DescriptionList`            | component | Main component                                                                                           |
| `DescriptionListProps`       | type      | Props type                                                                                               |
| `DescriptionListItem`        | type      | `{ key?, label, value?, description?, href?, title?, labelLang?, valueLang?, emphasis?, wrap?, class* }` |
| `DescriptionListLayout`      | type      | `"auto" \| "stacked" \| "columns"`                                                                       |
| `DescriptionListColumnsFrom` | type      | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` (20 / 24 / 28 / 32 / 36rem)                                       |
| `DescriptionListDivide`      | type      | `"none" \| "inside" \| "outside"`                                                                        |
| `DescriptionListWrap`        | type      | `"anywhere" \| "truncate" \| "normal"`                                                                   |
| `DescriptionListValueAlign`  | type      | `"start" \| "end"`                                                                                       |
| `DescriptionListSnippetArg`  | type      | `{ item, index }` — argument of all three snippets                                                       |

### Key Props

| Prop          | Type                                   | Default      | Description                                                                                                                                 |
| ------------- | -------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`       | `DescriptionListItem[]`                | —            | The rows, in order (label/value/description are THC)                                                                                        |
| `children`    | `Snippet`                              | —            | Rendered inside the `<dl>` _instead of_ `items`                                                                                             |
| `layout`      | `"auto" \| "stacked" \| "columns"`     | `"auto"`     | Label over value, beside it, or the former until the list is `columnsFrom` wide                                                             |
| `columnsFrom` | `"xs" \| "sm" \| "md" \| "lg" \| "xl"` | `"sm"`       | The **list's own** width at which `"auto"` flips. Dropped unless `layout="auto"`                                                            |
| `divide`      | `"none" \| "inside" \| "outside"`      | `"inside"`   | n−1 rules (list in a box), n+1 (list loose on a page), or none                                                                              |
| `wrap`        | `"anywhere" \| "truncate" \| "normal"` | `"anywhere"` | Long-value behavior; per-row override via `item.wrap`                                                                                       |
| `valueAlign`  | `"start" \| "end"`                     | `"start"`    | `"end"` is the totals shape (pair with `--stuic-description-list-label-width: 1fr`). Columns state only; a stacked value stays at the start |
| `emptyValue`  | `THC`                                  | `"—"`        | Used when `value` is `undefined`/`null`/`""` — `0` is a value, not empty                                                                    |

Snippets (all receive `{ item, index }`): `renderLabel`, `renderValue`, `renderItem` (the row `<div>` stays — it is what the grid is on). Class slots: `class`, `classItem`, `classLabel`, `classValue`, `classDescription`, each also available per item. Empty `items` with no `children` renders **nothing**, not an empty `<dl>`.

### Why a container query

`layout="auto"` makes the `<dl>` a named inline-size container (`stuic-description-list`) and flips its **rows** to a two-column grid at `columnsFrom` — an element cannot query itself. The viewport answers a different question: a 200px-wide list inside a 1400px page must stay stacked, and `sm:` would have flipped it. The breakpoint is a prop on a fixed scale (Tailwind's `@xs`…`@xl`) and not a token because `@container (min-width: var(--x))` is not valid CSS — size queries take literals. Side effect worth knowing: `container-type: inline-size` gives the list inline-axis containment, so its min-content contribution to a flex parent is zero (the list can sit beside a fixed-width element and shrink into what is left; `min-w-0` is already there in the static layouts too).

### Row-level contract (works in both forms)

`data-wrap="anywhere|truncate|normal"` and `data-emphasis` on a row `<div>` are honoured by the same selectors the data form uses, so `children` rows opt into per-row wrapping and the _Total_ look without a prop. Under `wrap="truncate"` a plain-string value auto-fills the `<dd>`'s `title` (a clipped value must stay reachable); pass `item.title` for html/component/snippet values.

### CSS Tokens

Prefix: `--stuic-description-list-*`

`label-width` (not declared — fallback `minmax(7rem, 10rem)` at the usage site), `gap-x`, `gap-y`, `item-padding-y`, `rule-color`, `rule-width`, `label-font-size`, `label-font-weight`, `label-text`, `value-text`, `description-font-size`, `description-text`, `label-text-emphasis`, `value-font-weight-emphasis`

---

## CodeBlock

A copyable code sample for developer docs: a bordered, rounded box with a header (the language or a file name — or a tab list for several samples — on the start side, a borderless `CopyButton` on the end side) over a `<pre><code>`, and a footer toggle when collapsed. Renders `<div>` › optional header `<div>` › `<pre>` › `<code>` › optional footer `<div>`. The code is rendered as text, and the button copies exactly what is shown.

### Exports

| Export                                                         | Kind      | Description                                                                        |
| -------------------------------------------------------------- | --------- | ---------------------------------------------------------------------------------- |
| `CodeBlock`                                                    | component | Main component                                                                     |
| `CodeBlockProps`, `CodeBlockSample`                            | type      | Props; one tab's sample `{ code, lang?, label?, id?, highlightLines?, copyText? }` |
| `highlightCode`                                                | function  | The default highlighter: dispatches JSON / HTTP / shell by `lang`                  |
| `highlightJson`, `highlightHttp`, `highlightShell`             | function  | The tokenizers, `(code) => CodeBlockToken[]`                                       |
| `HIGHLIGHT_CODE_LANGS`                                         | const     | The `lang`s `highlightCode` knows                                                  |
| `CodeBlockToken`, `CodeBlockTokenType`, `CodeBlockHighlighter` | type      | `[start, end, type]`; the 12 built-in types; `(code, lang?) => tokens`             |
| `createCodeBlockT`, `CODE_BLOCK_MESSAGES_EN/_SK`               | i18n      | Catalog includes the `CopyButton` keys + `show_all_lines`, `show_less`             |

### Key Props

| Prop               | Type                              | Default | Description                                                                                   |
| ------------------ | --------------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `code`             | `string`                          | —       | The sample (ignored with `samples`)                                                           |
| `lang`             | `string`                          | —       | Header label (unless `title`), highlighter input, `data-lang`, `language-{lang}` on `<code>`  |
| `title`            | `THC`                             | —       | Header label in place of `lang`; `""` hides it; with `samples` it precedes and names the tabs |
| `samples`          | `CodeBlockSample[]`               | —       | Tabs; `bind:active` (the sample id: `id` ?? string `label` ?? `lang` ?? index)                |
| `highlight`        | `boolean \| CodeBlockHighlighter` | `true`  | Syntax highlighting                                                                           |
| `lineNumbers`      | `boolean`                         | `false` | `lineNumbersStart` offsets the numbering                                                      |
| `highlightLines`   | `number[] \| string`              | —       | 1-based positions in the sample, `"1, 3-5"`                                                   |
| `collapsedLines`   | `number`                          | —       | Collapse to N lines + toggle; `bind:expanded`                                                 |
| `verbatim`, `wrap` | `boolean`                         | `false` | Skip normalization; soft-wrap                                                                 |
| `copy`             | `boolean`                         | `true`  | Render the copy button; with no label or tabs either, the header is not rendered              |
| `copyButtonProps`  | `Partial<CopyButtonProps>`        | —       | Spread onto the `CopyButton` after the defaults (`label`, `ghost`, `sm`); `text` overrides    |
| `t`                | `TranslateFn`                     | English | Passed to the `CopyButton` too                                                                |

Class slots: `class`, `classHeader`, `classTitle`, `classTabs`, `classTab`, `classPre`, `classCode`, `classLine`, `classFooter`, `classToggle` (the copy button's via `copyButtonProps.class`, merged). Rest props go to the root `<div>`.

### Deliberate choices

- **Highlighting via the CSS Custom Highlight API** (`_internal/paint.ts`): tokens become `Range`s in shared named `Highlight`s (`stuic-code-block-<type>`), styled by `:is(.stuic-code-block-code, .stuic-code-block-code *)::highlight(...)` — the descendant form because Firefox styles by the element holding the text. No markup: text, selection, copy and SSR are the plain sample; unsupported browsers show plain text. Each block removes exactly its ranges on cleanup. The paint `$effect` depends on `text`, `lang`, the highlighter and `lined` (the DOM the ranges point into), and refuses to paint when `textContent !== text`. Verified in Chromium, WebKit and Firefox, including scoped `var()` token overrides.
- **Tokenizers** (`highlight/*.ts`, node-tested) are tolerant scanners, not parsers: never throw, emit ordered non-overlapping tokens. A throwing custom highlighter is caught and logged.
- **Lines** render only with `lineNumbers`/`highlightLines`: a block `<span>` per line that keeps its `\n`, so `textContent`, a native copy (checked in all three engines) and the token offsets stay the sample. Numbers are `::before { content: attr(data-line) }` with `user-select: none`. With lines, the `<pre>`'s inline padding moves to the lines and the `<code>` is `width: max-content; min-width: 100%`, so a highlighted band spans the scrolled width.
- **Collapse** clamps the `<pre>` to `calc(N * 1lh + 2 * padding-y)` with `overflow-y: hidden` and a `mask-image` fade; the hidden overflow doesn't count toward the measured tab stop. Collapsing back scrolls the block into view if its top is above the viewport.
- **Tabs**: WAI-ARIA tabs (automatic activation, roving tabindex, ←/→ wrap, Home/End); the `<pre>` is the tab panel (always a tab stop). A block lacking the bound `active` id keeps its last sample and never writes the value, so several blocks can share one binding. The header is an `inline-size` container: below 36rem a title over tabs gets its own row.
- **Flush copy button:** with `copy`, `data-copy` on the root drops the header's block and end padding (a private `--_header-padding-y` on the header, which the tabs' negative margins follow), and the button gets `border-radius: 0` and an inset focus ring — the box clips.
- **Contrast** (measured over the 54 bundled themes): the label and tabs use `surface-foreground` on `surface` (min 7.3:1 light / 5.7:1 dark; `muted-foreground` fails 4.5:1 almost everywhere); inactive tabs are not dimmed; line numbers are 65% foreground over background (min 4.68:1); the GitHub-like syntax palette (switched under `:root.dark`) keeps ≥ 4.5:1 on every theme background.
- **`not-prose` on the root** (styled mode only). No outer margin is declared.
- **Normalization** (`_internal/normalize-code.ts`): CRLF → LF, blank end lines dropped, the common leading-whitespace _string_ removed.
- **Measured tab stop** on the `<pre>` while it scrolls (`ResizeObserver` + explicit `text`/`wrap`/`lined`/`collapsed` dependencies). Hence the `svelte-ignore a11y_no_noninteractive_tabindex`.
- `unstyled` propagates to the `CopyButton` and the toggle, and keeps the `language-*` class, roles and tab stops.

### CSS Tokens

Prefix: `--stuic-code-block-*`

`bg`, `border-color`, `rule-color`, `rule-width`, `padding-x`, `padding-y`, `font-family`, `font-size` (`var(--text-sm)`), `line-height`, `code-tab-size`, `max-height`, `ring-width`, `ring-color`, `header-bg`, `header-padding-y`, `header-gap`, `title-text`, `tab-text`, `tab-padding-x`, `tab-bg-hover`, `tab-font-weight-active`, `tab-indicator-color`, `tab-indicator-width`, `line-number-text`, `line-number-gap`, `line-bg-highlighted`, `line-marker-color`, `line-marker-width`, `fade-size`, `token-{comment,meta,string,number,literal,parameter,keyword,operator,property,variable,function}-text`. Not declared (usage-site fallbacks): `radius` (→ `--stuic-radius-container`), `border-width` (→ `--stuic-border-width`), `transition` (→ `--stuic-transition`), `text` (→ `currentColor`), `header-padding-x` (→ `padding-x`).

---

## ListGroup

A rounded, bordered box of rows split by hairlines — optional header (title start, figure end), optional footer line — the block back offices keep hand-rolling. Renders `<div>` › header `<div>` › `<ul role="list">` › `<li>` per row › footer `<div>`. Each row is **one wrapping flex line** of parts (a code, a name that takes the slack, a run of facts), not columns: nothing lines up across rows, and in a narrow drawer the trailing facts drop under the name. Not a `DataTable` (no column model), not a `DescriptionList` (many things, not properties of one), not a `Card` (no shadow, no padded body). Generic over `T`.

### Exports

| Export                | Kind      | Description                                                                           |
| --------------------- | --------- | ------------------------------------------------------------------------------------- |
| `ListGroup`           | component | Main component                                                                        |
| `ListGroupProps`      | type      | Props type (`Props<T>`)                                                               |
| `ListGroupSnippetArg` | type      | `{ item, index }` — `renderItem`'s argument                                           |
| `ListGroupTitleLevel` | type      | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                                                          |
| `ListGroupItemProps`  | type      | `HTMLLiAttributes` minus `children`, with `class?: string` — what `itemProps` returns |
| `ListGroupListProps`  | type      | `HTMLAttributes<HTMLUListElement>` minus `children`/`class`/`role` — `listProps`      |

### Key Props

| Prop         | Type                                   | Default | Description                                                                               |
| ------------ | -------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| `items`      | `T[]`                                  | —       | The rows; without `renderItem` an item renders as `THC`                                   |
| `renderItem` | `Snippet<[{ item, index }]>`           | —       | Row content, inside the `<li>` (or the `itemHref` anchor)                                 |
| `children`   | `Snippet`                              | —       | `<li>`s rendered inside the `<ul>` _instead of_ `items`                                   |
| `getItemId`  | `(item, index) => string \| number`    | index   | Keyed `{#each}` identity                                                                  |
| `itemProps`  | `(item, index) => ListGroupItemProps`  | —       | Attributes on each `<li>` (the `data-*` hooks tests select on); `class` merges last       |
| `itemHref`   | `(item, index) => string \| undefined` | —       | Wraps the row in `a.stuic-list-group-item-link`, which becomes the row box                |
| `title`      | `THC`                                  | —       | Header start side; labels the `<ul>` (`aria-labelledby`)                                  |
| `titleLevel` | `1…6`                                  | —       | `<hN>` instead of `<div>` — semantics only, look unchanged                                |
| `aside`      | `THC`                                  | —       | Header end side (`tabular-nums`, muted). Never an automatic row count                     |
| `footer`     | `THC`                                  | —       | A line inside the box under the rows                                                      |
| `empty`      | `THC`                                  | —       | Replaces the `<ul>` when there are no rows; without it an empty group renders **nothing** |
| `listProps`  | `ListGroupListProps`                   | —       | Attributes for the `<ul>` — how a title-less list gets `aria-label`/`aria-labelledby`     |

Class slots: `class`, `classHeader`, `classTitle`, `classAside`, `classList`, `classItem`, `classItemLink`, `classEmpty`, `classFooter`. Rest props go to the root `<div>`.

### Row contract (works in both forms)

The CSS selects **structurally** (`ul > li`, `> li > :is(a, button):only-child`), so a hand-written `children` row renders exactly like a generated one. A row whose only child is a plain `<a>`/`<button>` hands the row box (padding, hover, inset focus ring) to it; a child carrying a stuic component class (a lone `Button`, `Pill`, `ListItemButton`) is left alone so it keeps its own box. `data-grow` on one part gives it `flex: 1 1 var(--stuic-list-group-grow-basis)` (10rem) + truncation — the **basis**, not a min-width, is what makes the neighbours wrap once the name would get less than 10rem, while a container narrower than that still shrinks it instead of overflowing. A second line is a child with `basis-full`.

### Deliberate choices

- Root, header and footer are `<div>`s: a labelled `<section>` is a `region` landmark, and outside `<main>`/sectioning content (a drawer, a dialog) a `<header>`/`<footer>` is a `banner`/`contentinfo` landmark — one per group.
- `role="list"` is explicit (WebKit drops list semantics from `list-style: none`).
- No part declares a `font-size` — `class="text-sm"` on the root scales the box. The header has no own `padding-x`: it shares the rows', so header and row text always start at the same x. `--stuic-list-group-header-padding-y` is a usage-site fallback, never declared, so a scoped `--stuic-list-group-item-padding-y` reaches the header.
- `overflow: clip` (not `hidden`) on the box so header/hover backgrounds follow the radius without creating a scroll container.

### CSS Tokens

Prefix: `--stuic-list-group-*`

`bg`, `border-color`, `rule-color`, `rule-width`, `item-padding-x`, `item-padding-y`, `item-gap-x`, `item-gap-y`, `item-align`, `grow-basis`, `item-bg-hover`, `item-ring-width`, `item-ring-color`, `header-bg`, `title-font-weight`, `title-text`, `aside-text`, `empty-text`, `footer-text`. Not declared (usage-site fallbacks): `radius` (→ `--stuic-radius-container`), `border-width` (→ `--stuic-border-width`), `transition` (→ `--stuic-transition`), `header-padding-y` (→ `item-padding-y`).

---

## EmptyState

Icon + title + description + CTA placeholder for empty lists, tables, and search results. Centered, non-interactive; the CTA area is a snippet filled with consumer `Button`s/links. Pairs naturally with `DataTable` ("no rows") and search UIs ("no results").

### Exports

| Export              | Kind      | Description                        |
| ------------------- | --------- | ---------------------------------- |
| `EmptyState`        | component | Main component                     |
| `EmptyStateProps`   | type      | Props type                         |
| `EmptyStateVariant` | type      | `"plain" \| "outline" \| "dashed"` |
| `EmptyStateSize`    | type      | `"sm" \| "md" \| "lg"`             |

### Key Props

| Prop          | Type                               | Default   | Description                                       |
| ------------- | ---------------------------------- | --------- | ------------------------------------------------- |
| `icon`        | `THC`                              | —         | Icon area content (e.g. `{ html: iconSearch() }`) |
| `title`       | `THC`                              | —         | Title headline                                    |
| `description` | `THC`                              | —         | Supporting text below the title                   |
| `variant`     | `"plain" \| "outline" \| "dashed"` | `"plain"` | Container treatment (bordered box or none)        |
| `size`        | `"sm" \| "md" \| "lg"`             | `"md"`    | Padding, icon and typography scale                |

Snippets: `actions` (CTA area), `renderIcon` (icon override), `children` (full layout override). Class slots: `class`, `classIcon`, `classTitle`, `classDescription`, `classActions`. No implicit ARIA role — pass `role="status"` when the empty state replaces content dynamically.

### CSS Tokens

Prefix: `--stuic-empty-state-*`

`gap`, `padding-{sm,md,lg}`, `icon-size-{sm,md,lg}`, `icon-text`, `icon-opacity`, `icon-margin-bottom`, `title-font-size-{sm,md,lg}`, `title-font-weight`, `title-text`, `description-font-size-{sm,md,lg}`, `description-text`, `description-max-width`, `actions-gap`, `actions-margin-top`, `bg`, `border`, `border-width`, `radius`

Falls back to shared structural tokens `--stuic-border-width` and `--stuic-radius-container` (outline/dashed variants).

---

## Pagination

Standalone pagination for lists, search results, and custom views. Two variants: `compact` (prev / "Page X of Y" / next — the pager `DataTable` renders internally) and `numbers` (windowed page-number buttons with ellipsis gaps). Consumes the same `PagingCalcResult` from `@marianmeres/paging-store` that `DataTable` does, so one paging store can feed both (`<DataTable showPager={false} />` + standalone `Pagination`); `total`/`limit`/`offset` convenience props compute paging internally for quick standalone use.

### Exports

| Export                   | Kind      | Description                                          |
| ------------------------ | --------- | ---------------------------------------------------- |
| `Pagination`             | component | Main component                                       |
| `PaginationProps`        | type      | Props type                                           |
| `PaginationVariant`      | type      | `"compact" \| "numbers"`                             |
| `paginationRange`        | function  | Pure windowing helper behind the numbers variant     |
| `PaginationRangeItem`    | type      | `number \| "ellipsis"`                               |
| `PaginationRangeOptions` | type      | `{ siblingCount?, boundaryCount? }`                  |
| `createPaginationT`      | function  | Builds the `t` prop from a (partial) message catalog |
| `PAGINATION_MESSAGES_EN` | constant  | Built-in English catalog (also the fallback)         |
| `PAGINATION_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in)                      |
| `PaginationMessageKey`   | type      | Message key union                                    |
| `PaginationMessages`     | type      | One locale's catalog                                 |

### Key Props

| Prop                     | Type                     | Default     | Description                                                                  |
| ------------------------ | ------------------------ | ----------- | ---------------------------------------------------------------------------- |
| `paging`                 | `PagingCalcResult`       | —           | Paging metadata (`DataTable`-compatible); wins over `total`/`limit`/`offset` |
| `total`/`limit`/`offset` | `number`                 | —/`10`/`0`  | Convenience alternative to `paging` (computed via `calculatePaging`)         |
| `onPageChange`           | `(offset, page) => void` | —           | New offset (`DataTable`'s signature as first arg) + 1-based target page      |
| `variant`                | `"compact" \| "numbers"` | `"compact"` | Prev/info/next, or windowed page-number buttons                              |
| `siblingCount`           | `number`                 | `1`         | Numbers: pages always shown around the current page                          |
| `boundaryCount`          | `number`                 | `1`         | Numbers: pages always shown at the start and end                             |
| `showFirstLast`          | `boolean`                | `false`     | First/last jump buttons (« »)                                                |
| `showInfo`               | `boolean`                | per variant | "Page X of Y" info (`true` for compact, `false` for numbers)                 |
| `hideSinglePage`         | `boolean`                | `true`      | Render nothing when there is at most one page (the `DataTable` rule)         |
| `disabled`               | `boolean`                | `false`     | Disable all controls (e.g. while loading)                                    |
| `size`                   | `ButtonSize`             | `"sm"`      | Size preset of the inner Buttons                                             |
| `t`                      | `TranslateFn`            | English     | i18n; `previous_page`/`next_page`/`page_x_of_y` keys match `DataTable`'s     |

Snippets: `renderInfo` (info override, receives `PagingCalcResult`). Class slots: `class`, `classButton`, `classButtonCurrent`, `classInfo`. Renders a `<nav aria-label>` landmark; the current page button carries `aria-current="page"`.

### CSS Tokens

Prefix: `--stuic-pagination-*`

`gap`, `button-min-width`, `info-font-size`, `info-text`, `ellipsis-text`

`button-min-width` defaults to `--stuic-button-min-height-sm` so single-character buttons stay square-ish.

---

## RangeSlider

The dual-thumb sibling of `Slider`: two values (`start` ≤ `end`) on one track, the fill spanning the selected range — price filters, "between" queries, min/max limits. Same construction: the root owns the pointer machinery (the nearest thumb jumps to a track press, grabbing a thumb drags it from the grab point, thumbs never cross — `minRange` apart when set; two stacked thumbs are told apart by the side that is pressed or, when pressed on, by the first move's direction), while two visually hidden native `<input type="range">` — one per thumb, each covering the track from its end up to the midpoint between the thumbs — provide per-thumb keyboard interaction, the slider roles for assistive tech (explore-by-touch lands on the slider of the side touched) and form participation (`nameStart` / `nameEnd`). The bound ends are two plain numbers (`bind:start` / `bind:end`, the `FieldDateRange` shape); non-finite / out-of-range / off-grid writes are normalized back into the bindings and a reversed pair is reordered.

### Exports

| Export                     | Kind      | Description                                                       |
| -------------------------- | --------- | ----------------------------------------------------------------- |
| `RangeSlider`              | component | Main component                                                    |
| `RangeSliderProps`         | type      | Props type                                                        |
| `RangeSliderIntent`        | type      | Fill intent union                                                 |
| `RangeSliderOrientation`   | type      | `"horizontal" \| "vertical"`                                      |
| `RangeSliderThumb`         | type      | `"start" \| "end"`                                                |
| `RangeSliderValue`         | type      | `{ start: number; end: number }` — callback and validator payload |
| `RangeSliderRenderCtx`     | type      | Snippet context (one render per thumb)                            |
| `createRangeSliderT`       | function  | Builds the `t` prop from a (partial) message catalog              |
| `RANGE_SLIDER_MESSAGES_EN` | constant  | Built-in English catalog (also the fallback)                      |
| `RANGE_SLIDER_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in)                                   |
| `RangeSliderMessageKey`    | type      | Message key union                                                 |
| `RangeSliderMessages`      | type      | One locale's catalog                                              |

### Key Props

| Prop                                   | Type                                                         | Default                             | Description                                                                                                                   |
| -------------------------------------- | ------------------------------------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `start` / `end`                        | `number`                                                     | `min` / `max`                       | Bindable ends — always finite, in range, on grid, ordered and `minRange` apart (writes are normalized back)                   |
| `min` / `max` / `step`                 | `number` / `number` / `number \| "any"`                      | `0` / `100` / `1`                   | Bounds and snap increment (`"any"` = continuous)                                                                              |
| `minRange`                             | `number`                                                     | `0`                                 | Minimum distance between the values; rounded up onto the step grid, capped at the span                                        |
| `orientation`                          | `"horizontal" \| "vertical"`                                 | `"horizontal"`                      | Vertical fills bottom-up                                                                                                      |
| `size` / `intent`                      | `"sm" \| "md" \| "lg"` / intent                              | `"md"` / —                          | Thickness preset; fill color                                                                                                  |
| `thumb`                                | `boolean \| Snippet<[RangeSliderRenderCtx]>`                 | `true`                              | `false` = fill-only (linear mapping); a snippet renders inside each thumb, `ctx.thumb` says which                             |
| `fillRounded` / `ticks` / `valueLabel` |                                                              |                                     | As on `Slider`; value labels render once per thumb (they overlap when the thumbs are close)                                   |
| `label` / `labelStart` / `labelEnd`    | `string`                                                     | — / `t("minimum")` / `t("maximum")` | Group name (`role="group"`); accessible names of the two inputs                                                               |
| `nameStart` / `nameEnd`                | `string`                                                     | —                                   | Form field names of the hidden inputs                                                                                         |
| `oninput` / `onchange`                 | `(value: RangeSliderValue, thumb: RangeSliderThumb) => void` | —                                   | Every change / every commit, with the pair and the thumb that moved (native-faithful: an unchanged commit fires nothing)      |
| `validate` / `setValidationResult`     |                                                              |                                     | Validate action on the start input, re-run on either thumb's commit; **`customValidator` receives the `{ start, end }` pair** |
| `t`                                    | `TranslateFn`                                                | English                             | Default thumb names ("Minimum" / "Maximum")                                                                                   |

Class slots: `class`, `trackClass`, `fillClass`, `thumbClass`, `tickClass`, `valueClass`. Reserved root handlers: `onpointerdown/move/up/cancel`. Imperative `validate()` / `clearValidation()` / `getValidation()` / `focus()` / `scrollIntoView()` via `bind:this`. Root data attributes: `data-thumbs` (`"true"` / `"false"`), `data-dragging` / `data-ring` / `data-active-thumb` (each naming a thumb), plus `data-orientation`, `data-size`, `data-intent`, `data-disabled`, `data-fill-rounded`; thumbs, value labels and inputs carry `data-thumb="start|end"`, tick layers `data-layer="before|on-fill|after"`. The per-thumb ratios and their midpoint are written inline as `--_ratio-start` / `--_ratio-end` / `--_mid` (survive `unstyled`; the functional CSS — `touch-action`, the inputs' hit areas — hangs off `data-stuic-range-slider`).

### CSS Tokens

Prefix: `--stuic-range-slider-*`

`track`, `fill`, `thumb`, `thumb-foreground`, `tick`, `tick-on-fill`, `tick-size`, `ring-width`, `ring-color`, `thickness` (`size` presets 1.25 / 2 / 3rem), `length`, `thumb-inset`, `radius`, `fill-radius`, `thumb-radius`, `thumb-shadow`, `value-gap`, `transition`

Deliberately its own token set, not derived from `--stuic-slider-*` (a theme restyles both explicitly). Falls back to shared `--stuic-shadow` and `--stuic-transition`.

---

## Rating

Star rating — input and display in one. Input mode is a `role="radiogroup"` of `role="radio"` buttons (one per symbol, two with `allowHalf`), each labeled "N of M stars": hover preview, roving tabindex + arrow/Home/End/Delete keys, click-the-selected-again-to-clear (`allowClear`), a hidden input for `name`/value and the `validate` action with `required` enforced (hidden inputs skip native constraint validation). `readonly` is the display variant: `role="img"` with the value announcement, any fraction rendered (4.2 → a 20% fifth star). Symbols are two stacked copies of an svg (empty muted below, filled clipped to the value on top), so any `currentColor` icon works; the filled color is a fixed star amber by design (theme-independent — monochrome themes grey out the warning intent), `intent` colors by theme instead.

### Exports

| Export               | Kind      | Description                                            |
| -------------------- | --------- | ------------------------------------------------------ |
| `Rating`             | component | Main component                                         |
| `RatingProps`        | type      | Props type                                             |
| `RatingSize`         | type      | `"sm" \| "md" \| "lg"`                                 |
| `RatingItemState`    | type      | `"full" \| "partial" \| "empty"` (symbol `data-state`) |
| `createRatingT`      | function  | Builds the `t` prop from a (partial) message catalog   |
| `RATING_MESSAGES_EN` | constant  | Built-in English catalog (also the fallback)           |
| `RATING_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in)                        |
| `RatingMessageKey`   | type      | Message key union                                      |
| `RatingMessages`     | type      | One locale's catalog                                   |

`iconStar` / `iconStarFill` (Bootstrap) are on the icons barrel — the filled one is the default symbol, the outline one the usual `iconEmpty`.

### Key Props

| Prop                                                  | Type                      | Default | Description                                                                                                                                    |
| ----------------------------------------------------- | ------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`                                               | `number`                  | `0`     | Bindable; 0 = none. Rendered clamped to `[0, max]`, snapped to whole/half in input mode                                                        |
| `max`                                                 | `number`                  | `5`     | Number of symbols                                                                                                                              |
| `allowHalf`                                           | `boolean`                 | `false` | Half-symbol values (two hit zones per symbol, arrows step 0.5)                                                                                 |
| `allowClear`                                          | `boolean`                 | `true`  | Re-click the selected symbol / Delete / Backspace → 0                                                                                          |
| `readonly`                                            | `boolean`                 | `false` | Display variant (`role="img"`, fractional fill, no input)                                                                                      |
| `intent`                                              | `IntentKey`               | —       | Theme color of the filled symbols (unset = fixed amber `--stuic-rating-icon-color`)                                                            |
| `icon` / `iconEmpty`                                  | `string`                  | star    | Raw svg/html of the filled / empty symbol (empty defaults to the same icon, muted)                                                             |
| `name`, `required`, `validate`, `setValidationResult` |                           |         | Form integration — same contract as the `Field*` components; imperative `validate()` / `clearValidation()` / `getValidation()` via `bind:this` |
| `onchange`                                            | `(value: number) => void` | —       | User-driven value changes                                                                                                                      |
| `t`                                                   | `TranslateFn`             | English | i18n: group label, "{value} of {max} stars" announcements, required message                                                                    |

Class slots: `class`, `classItem`, `classIcon`. Reserved root handlers: `onkeydown`, `onpointerleave`. The component writes `--stuic-rating-fill` (0–100%) inline on every symbol wrapper (survives `unstyled`).

### CSS Tokens

Prefix: `--stuic-rating-*`

`size` (unset; `size` presets 1.125 / 1.5 / 2rem), `gap`, `icon-color`, `icon-color-empty`, `icon-scale-hover`, `ring-width`, `ring-color`, `radius`, `transition`, `opacity-disabled`

---

## SplitPane

Two panes with one draggable separator between them — `horizontal` puts them side by side and resizes the primary pane's width, `vertical` stacks them and resizes its height; the other pane flexes into the rest (`min-width/height: 0`, `overflow: auto`, so long content scrolls inside a pane). Nestable. Built on the `resizable` attachment with the separator as its `handle`, so the separator is an ARIA window splitter: focusable `role="separator"`, `aria-orientation`, `aria-valuenow` / `min` / `max` in `units`, `aria-controls` → the primary pane; arrows along the axis (Shift ×10), Home / End to the bounds, Enter (or double-click) resets; Pointer Events with capture for mouse / touch / pen. `bind:size` mirrors every resize and writing it resizes (clamped, persisted, announced); a size stored under `key` wins on mount and is written back; `reset()` (and Enter) restore the size the component mounted with. `disabled` keeps the layout and renders the separator inert.

### Exports

| Export                   | Kind      | Description                                          |
| ------------------------ | --------- | ---------------------------------------------------- |
| `SplitPane`              | component | Main component                                       |
| `SplitPaneProps`         | type      | Props type                                           |
| `SplitPaneOrientation`   | type      | `"horizontal" \| "vertical"`                         |
| `SplitPanePrimary`       | type      | `"start" \| "end"`                                   |
| `createSplitPaneT`       | function  | Builds the `t` prop from a (partial) message catalog |
| `SPLIT_PANE_MESSAGES_EN` | constant  | Built-in English catalog (also the fallback)         |
| `SPLIT_PANE_MESSAGES_SK` | constant  | Bundled Slovak catalog (opt-in)                      |
| `SplitPaneMessageKey`    | type      | Message key union                                    |
| `SplitPaneMessages`      | type      | One locale's catalog                                 |

### Key Props

| Prop              | Type                                        | Default             | Description                                                                                                          |
| ----------------- | ------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `start` / `end`   | `Snippet`                                   | —                   | The two panes' content (left / right, or top / bottom when vertical)                                                 |
| `orientation`     | `"horizontal" \| "vertical"`                | `"horizontal"`      | Side by side (a width) or stacked (a height — the container then needs a definite height)                            |
| `primary`         | `"start" \| "end"`                          | `"start"`           | Which pane carries the size; the other one fills the rest (`end` puts the separator on the second pane's start edge) |
| `size`            | `number`                                    | `50`                | Bindable size of the primary pane in `units`; a stored size wins on mount; writes are clamped and written back       |
| `units`           | `"%" \| "px"`                               | `"%"`               | Of the container, or px                                                                                              |
| `min` / `max`     | `number`                                    | `0` / `0`           | Bounds in `units` (`0` = none; `%` caps at 100)                                                                      |
| `step`            | `number`                                    | `1` (%) / `10` (px) | Keyboard step; Shift ×10                                                                                             |
| `key` / `storage` | `string \| number` / `"local" \| "session"` | — / `"session"`     | Persist the size (`resizable-width-<key>` / `resizable-height-<key>`)                                                |
| `disabled`        | `boolean`                                   | `false`             | Inert separator (no drag / keys / focus, no grip); the layout stays and `size` writes still land                     |
| `label`           | `string`                                    | `t("resize")`       | Accessible name of the separator                                                                                     |
| `onResize`        | `(info: ResizableInfo) => void`             | —                   | Every applied size: mount, drag, keys, reset, `size` writes                                                          |
| `t`               | `TranslateFn`                               | English             | The separator's default name ("Resize")                                                                              |

Class slots: `class`, `startClass`, `endClass`, `separatorClass`. Imperative `reset()` via `bind:this`. Bindable `el` / `separatorEl`. Root data attributes: `data-orientation`, `data-disabled`; the panes carry `data-pane="start|end"` and the sized one `data-primary`; the separator `data-separator`, plus `data-resizing` while dragged. The size lands as an inline `width` / `height` on the primary pane (survives `unstyled`).

### CSS Tokens

Prefix: `--stuic-split-pane-*`

`separator-color`, `separator-color-hover` (hover / focus / drag), `separator-thickness`, `separator-hit-area` (invisible grab zone on each side), `grip-color`, `grip-color-hover`, `grip-border-color`, `grip-length`, `grip-thickness`, `grip-radius`, `ring-color`, `transition` (falls back to `--stuic-transition`). The defaults reproduce the `resizable` attachment's built-in handle (a faint 1px line, a small rounded grip; `:root.dark` variants), palette-based rather than theme-based

---

## Stepper

Numbered multi-step progress header for wizard/checkout flows. Accessible `<nav>` landmark with an ordered list: completed steps get a check mark and filled connector, the current step is highlighted (`aria-current="step"`), upcoming steps stay muted; per-step `error` renders a destructive "×". Display-only by default; `onSelect` makes steps clickable (completed-only by default, `clickable="all"` for free navigation). `current` is a zero-based index — exactly `@marianmeres/wizard`'s `step.index` (`steps.length` = all done).

### Exports

| Export                 | Kind      | Description                                          |
| ---------------------- | --------- | ---------------------------------------------------- |
| `Stepper`              | component | Main component                                       |
| `StepperProps`         | type      | Props type                                           |
| `StepperStep`          | type      | `{ label, description?, icon?, error?, disabled? }`  |
| `StepperStepState`     | type      | `"completed" \| "current" \| "upcoming"`             |
| `StepperOrientation`   | type      | `"horizontal" \| "vertical"`                         |
| `StepperLabelPosition` | type      | `"end" \| "below"`                                   |
| `StepperClickable`     | type      | `"none" \| "completed" \| "all"`                     |
| `createStepperT`       | function  | Builds the `t` prop from a (partial) message catalog |
| `STEPPER_MESSAGES_EN`  | constant  | Built-in English catalog (also the fallback)         |
| `STEPPER_MESSAGES_SK`  | constant  | Bundled Slovak catalog (opt-in)                      |
| `StepperMessageKey`    | type      | Message key union                                    |
| `StepperMessages`      | type      | One locale's catalog                                 |

### Key Props

| Prop            | Type                             | Default        | Description                                                                          |
| --------------- | -------------------------------- | -------------- | ------------------------------------------------------------------------------------ |
| `steps`         | `(StepperStep \| string)[]`      | required       | The steps; plain strings are shorthand for `{ label }` (labels/descriptions are THC) |
| `current`       | `number`                         | `0`            | Zero-based current step index; `steps.length` = all completed; clamped               |
| `onSelect`      | `(index, step) => void`          | —              | Navigation callback; when present, steps render as buttons                           |
| `clickable`     | `"none" \| "completed" \| "all"` | `"completed"`  | Click policy (the current step never fires)                                          |
| `orientation`   | `"horizontal" \| "vertical"`     | `"horizontal"` | Layout direction                                                                     |
| `labelPosition` | `"end" \| "below"`               | `"end"`        | Horizontal only: labels beside the indicator or centered below it                    |
| `disabled`      | `boolean`                        | `false`        | Disable all interaction                                                              |
| `t`             | `TranslateFn`                    | English        | i18n: landmark label + sr-only step announcements ("Step X of Y", Completed/Failed)  |

Snippets: `renderIndicator` (bubble override, receives `{ index, step, state }`). Class slots: `class`, `classStep`, `classIndicator`, `classLabel`, `classDescription`, `classConnector`. Indicator bubbles are `aria-hidden` — visually hidden text announces position + state instead.

### CSS Tokens

Prefix: `--stuic-stepper-*`

`gap`, `gap-vertical`, `connector-min-length`, `indicator-size`, `indicator-border-width`, `indicator-radius`, `indicator-font-size`, `indicator-font-weight`, `indicator-{bg,text,border}{,-current,-completed,-error}`, `label-font-size`, `label-font-weight`, `label-text{,-current,-completed,-error}`, `description-font-size`, `description-text`, `connector-thickness`, `connector-bg{,-completed}`, `ring-width`, `ring-color`, `opacity-disabled`

---

## Gantt

Horizontal schedule chart — the classic project plan (task per row, progress, milestones) and the resource view (many bars per row, stacked in lanes on request) in one component. Whole-day, inclusive-at-both-ends ranges throughout (`YYYY-MM-DD`, or a `Date` read as its local calendar date), so no timezone can shift a bar by a day. Columns are days, weeks or months; `week`/`month` snap the window outwards to whole units, and bars are positioned _through_ the columns, so an equal-width February column still holds 28 days. The chart never changes `rows`: `onSelectRange` reports a range picked on a track and `onMoveBar` a bar dropped elsewhere, and the consumer applies it. No resizing, no dependency arrows (use `Timeline` for a vertical event list).

Layout is one scroll container holding a sticky two-tier header (groups over units), a sticky left label column and, for the body, a **single** absolutely-positioned grid layer (gridlines + weekend shading + today line) rather than a cell per row per column. The frame always fills its parent and `unitWidth` is a _minimum_: a narrow axis shares the spare width between its columns (no dead gutter, and the grid layer keeps matching the track because both grow by the same rule), a wide one scrolls. `unitWidth="fit"` drops the minimum so the chart never scrolls sideways. The track is `overflow: clip`, so a label positioned past its bar cannot put a scrollbar on a chart that fits.

### Exports

| Export                   | Kind      | Description                                                                                                                     |
| ------------------------ | --------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Gantt`                  | component | Main component                                                                                                                  |
| `GanttProps`             | type      | Props type                                                                                                                      |
| `GanttRow`               | type      | `{ id?, label?, description?, bars, href?, data? }`                                                                             |
| `GanttBar`               | type      | `{ from, to?, label?, intent?, progress?, milestone?, inset?, href?, title?, disabled?, movable?, group?, id?, class?, data? }` |
| `GanttBarLabels`         | type      | `"inside" \| "after" \| "none"`                                                                                                 |
| `GanttOverlap`           | type      | `"line" \| "stack"`                                                                                                             |
| `GanttSelectDetail`      | type      | `{ bar, row, rowIndex, barIndex, placement, point }` — `onSelect` / `renderBar`                                                 |
| `GanttSelectRangeDetail` | type      | `{ from, to, days, row, rowIndex, via }` — `onSelectRange`; whole columns, inclusive; `via`: `"click" \| "drag"`                |
| `GanttMoveBarDetail`     | type      | `{ bar, barIndex, row, rowIndex, toRow, toRowIndex, from, to, shiftDays }` — `onMoveBar`                                        |
| `GanttUnit`              | type      | `"day" \| "week" \| "month"`                                                                                                    |
| `GanttAxis`              | type      | `{ unit, from, to, start, end, columns, groups, totalDays }`                                                                    |
| `GanttColumn`            | type      | `{ date, days, offset, index, label, subLabel?, groupIndex, isWeekend, isToday }`                                               |
| `GanttGroup`             | type      | `{ key, label, span, from }` — a header group cell                                                                              |
| `GanttPlacement`         | type      | `{ start, end, clippedStart, clippedEnd, days }` — 0..1 track fractions                                                         |
| `GanttDateInput`         | type      | `IsoDate \| Date`                                                                                                               |
| `GanttAxisOptions`       | type      | `{ unit?, weekStartsOn?, locale?, today? }`                                                                                     |
| `GanttAxisProblem`       | type      | `{ reason }`: `too-many-columns` (+ `columns`, `limit`), `backwards`, `invalid-date` (+ `which`)                                |
| `buildGanttAxis`         | function  | `(from, to, options) => GanttAxis` — throws on a bad or too-wide window                                                         |
| `ganttAxisProblem`       | function  | `(from, to, { unit?, weekStartsOn? }) => GanttAxisProblem \| null` — the same check, no throw                                   |
| `placeRange`             | function  | `(from, to, axis) => GanttPlacement \| null` (`null` = misses the window)                                                       |
| `placePoint`             | function  | `(date, axis) => number \| null` — the middle of that day, 0..1                                                                 |
| `dayToFraction`          | function  | `(dayOffset, axis) => number` — column-aware, so month widths stay equal                                                        |
| `boundsOf`               | function  | `(ranges) => { from, to } \| null` — the default window                                                                         |
| `isoWeekNumber`          | function  | `(iso) => number` — ISO-8601 week, used for the week header                                                                     |
| `GANTT_MAX_COLUMNS`      | const     | `2000` — over this `buildGanttAxis` throws instead of building the nodes                                                        |
| `createGanttT`           | function  | Builds the `t` prop from a (partial) message catalog                                                                            |
| `GANTT_MESSAGES_EN`      | const     | Built-in English catalog (the fallback); `GANTT_MESSAGES_SK` is the opt-in Slovak one                                           |
| `GanttMessages`          | type      | `Record<GanttMessageKey, string>` — the three `invalid_*` keys                                                                  |

### Key Props

| Prop          | Type                          | Default    | Description                                                 |
| ------------- | ----------------------------- | ---------- | ----------------------------------------------------------- |
| `rows`        | `GanttRow[]`                  | required   | The rows, in display order                                  |
| `from` / `to` | `IsoDate \| Date`             | bar extent | The window, inclusive at both ends                          |
| `unit`        | `GanttUnit`                   | `"day"`    | Column granularity                                          |
| `unitWidth`   | `number \| "fit"`             | token      | **Minimum** column px (the zoom); `"fit"` drops the minimum |
| `today`       | `IsoDate \| Date \| null`     | today      | The marker line's day; `null` removes it                    |
| `labels`      | `boolean`                     | auto       | Left label column — on when any row has a `label`           |
| `barLabels`   | `GanttBarLabels`              | `"inside"` | Where a bar's own label is drawn                            |
| `overlap`     | `GanttOverlap`                | `"line"`   | `"stack"`: bars that share a day get lanes of their own     |
| `onSelect`    | `(GanttSelectDetail) => void` | —          | Bar click; also what turns bars into focusable `<button>`s  |

Also `onSelectRange`, `onMoveBar`, `moveAcrossRows`, `weekStartsOn`, `locale`, `formatColumn`, `formatGroup`, `formatBarAria`, `t`. Snippets: `renderBar`, `renderRowLabel`, `renderRowStrip`, `renderRowStripLabel`, `renderCorner`, `empty`, `invalid`. Class slots: `class`, `classHeader`, `classRow`, `classRowLabel`, `classTrack`, `classBar`.

A window that cannot be drawn does not throw in the component. `buildGanttAxis` throws on more than `GANTT_MAX_COLUMNS` columns, on `from` after `to` and on an end that is not a date, and the component used to call it bare inside a `$derived`, so a ten-year window from a date picker took the page down. It now asks `ganttAxisProblem` first (both go through one internal `resolveWindow`, so they cannot disagree) and, on a problem, keeps the frame and renders the `invalid` snippet (argument: the `GanttAxisProblem`) or a built-in message through `t`, with `data-invalid="<reason>"` on the root. An explicit `from` / `to` that does not parse is reported as `invalid-date` instead of being replaced by the rows' extent; `undefined` and `""` still mean "not given".

**Selecting a range.** With `onSelectRange`, a click on a track reports one column and a mouse drag every column it touched, always for the row of the press. The pointer part (threshold, capture, Esc, scrolling at the edges, swallowing the click the browser sends after a drag) is `gantt-drag.ts`, which knows nothing about dates; `fractionToColumn` / `columnRange` in `gantt-geometry.ts` turn positions into them. A bar that is an `<a>` / `<button>` keeps its press; an inert or disabled one counts as the track. Touch and pen never start a drag (they scroll), a tap still selects. The drag remembers the row by its key, so `rows` replaced mid-drag is fine. The dates label sits outside the scroll viewport, where it cannot add a scrollbar.

**Stacked lanes.** `overlap="stack"` gives bars that share a day a lane each. `assignLanes` in `gantt-geometry.ts` does it (first free lane, by start, then the longer first) from the bars' real dates, not from their clipped placement, and only for the bars on the chart. An `inset` bar gets the lane of the bar it lies inside: of its own `group` first, else the nearest one before it, because two bookings over the same days both contain it. The component only writes the numbers (`data-lane`, `--_gantt-lane` on the bar, `--_gantt-lanes` on the track); the heights are CSS. Every bar stays centered on its lane's line, so inset bars and milestones need no rule of their own. `--stuic-gantt-lane-padding` is undeclared and defaults to what centers one bar in `row-height`, so a row with one lane keeps its height. The label's top padding is computed from the same numbers (`lh`) to be level with the first lane.

**Row strip.** `renderRowStrip` draws a cell per column under each track, `renderRowStripLabel` the left column's cell beside it. Both are inside the row element, which is what `rowKeyAt` goes by for a drop, and outside the track, which has the selection listeners. With a strip the row is a grid (label, track / strip label, strip) instead of a flex row. The strip's label cell is rendered also without the snippet, because it covers the cells that scroll under the left column. Today's cell covers the today line, which would otherwise strike through its number.

**Moving bars.** `onMoveBar` makes every bar movable except `disabled` ones and `movable: false`. The same `gantt-drag.ts` drives it. The shift is counted in days, not columns (`fractionToDay`, the inverse of `dayToFraction`): snapping to a week or month column would change the bar's length. The bar's own element stays put, faded (`data-moving`), and a `data-ghost` copy is drawn in the target row, because re-parenting the pressed element in the middle of a drag is not safe. `clampShift` keeps one day of it in the window. `moveAcrossRows` adds the row under the pointer and vertical scrolling. `moveAcrossRows="only"` takes the days out: the shift is always `0`, there is no sideways scrolling, and the label at the pointer is the target row's `label` (none for a row without one). One prop and not a second one for the axis, so that no two can contradict each other. Bars of the row with the grabbed one's `group` get a ghost each, built from `row.bars` and not from what is drawn, since a move can bring one into the window. The clamp and the one callback are the grabbed bar's. With `overlap="stack"` the ghosts go through `assignLanes` as well, next to the target row's bars with their lanes fixed and the number of lanes as the limit: nothing else moves until the drop. On the drop the ghost goes away and `rows` decide: not updated means back where it was.

A bar entirely outside the window is dropped (a hairline at the edge reads as "starts today"); one that overhangs is clipped and flagged `data-clipped-start` / `data-clipped-end`. `data-*` attributes survive `unstyled` — they describe the data, not the styling.

### CSS Tokens

Prefix: `--stuic-gantt-*`

`unit-width`, `label-width`, `row-height`, `max-height`, `bg`, `border-color`, `font-size`, `header-{bg,text,font-size,padding,sub-text,weekend-bg}`, `grid-line-color`, `weekend-bg`, `today-color`, `today-width`, `row-bg-hover`, `label-{bg,padding,font-size,text}`, `description-{font-size,text}`, `bar-{height,height-inset,bg,text,font-size,padding-inline,progress-bg,opacity-disabled,radius}`, `milestone-{size,radius}`, `lane-{gap,padding}`, `strip-{height,font-size,text}`, `bar-{opacity,shadow}-moving`, `range-{bg,border-color}`, `drag-label-{bg,text,font-size,padding}`, `empty-padding`, `invalid-{padding,text}`, `radius`, `border-width`, `transition`

---

## Timeline

Vertical event list with markers on a rail — activity feeds, audit logs, order tracking, history pages. A real `<ol>` (explicit `role="list"`); every item has a marker (small dot, icon bubble when `item.icon` is set, or anything via `renderMarker`), an optional time label, title, description and footer. Data-driven (`items`), static by design — no "current" step (use `Stepper` vertical for progress flows). The list is a CSS grid with `subgrid` items, so the rail and the optional time column align across items without fixed widths; the rail line runs behind the markers and a background-colored ring separates them.

### Exports

| Export                 | Kind      | Description                                                         |
| ---------------------- | --------- | ------------------------------------------------------------------- |
| `Timeline`             | component | Main component                                                      |
| `TimelineProps`        | type      | Props type                                                          |
| `TimelineItem`         | type      | `{ title?, description?, time?, datetime?, icon?, intent?, href? }` |
| `TimelineAlign`        | type      | `"start" \| "alternate"`                                            |
| `TimelineTimePosition` | type      | `"inline" \| "opposite"`                                            |
| `TimelineMarkerKind`   | type      | `"dot" \| "icon" \| "custom"` (the marker's `data-marker`)          |
| `TimelineSnippetArg`   | type      | `{ item, index }` — argument of all three snippets                  |

### Key Props

| Prop           | Type                      | Default    | Description                                                                   |
| -------------- | ------------------------- | ---------- | ----------------------------------------------------------------------------- |
| `items`        | `TimelineItem[]`          | required   | The events, in display order (title/description/time/icon are THC)            |
| `align`        | `"start" \| "alternate"`  | `"start"`  | Rail on the start side, or centered rail with content alternating sides       |
| `timePosition` | `"inline" \| "opposite"`  | `"inline"` | Time above the title inside the content, or in its own column across the rail |
| `formatTime`   | `(datetime, item) => THC` | —          | Fallback label for items with `datetime` but no `time`                        |

`item.datetime` (string or `Date`, serialized to ISO) renders the label as `<time datetime>`; without it the label is a `<span>`. `item.intent` (`IntentKey`) fills the dot / soft-tints the bubble. `item.href` renders the title as a link.

Snippets (all receive `{ item, index }`): `renderMarker` (replaces every marker, `data-marker="custom"`), `renderItem` (replaces the whole content cell), `renderFooter` (per-item area under the description). Class slots: `class`, `classItem`, `classMarker`, `classContent`, `classTime`, `classTitle`, `classDescription`, `classFooter`. Markers are `aria-hidden`.

### CSS Tokens

Prefix: `--stuic-timeline-*`

`gap`, `gap-vertical`, `line-height`, `connector-thickness`, `connector-bg`, `marker-size`, `marker-bg`, `marker-size-icon`, `marker-bg-icon`, `marker-text-icon`, `marker-icon-size`, `marker-radius`, `marker-ring-width`, `marker-ring-color`, `time-font-size`, `time-text`, `title-font-size`, `title-font-weight`, `title-text`, `description-font-size`, `description-text`, `description-margin-top`, `footer-gap`, `footer-margin-top`

---

## CronInput

Cron expression editor with preset selector, manual 5-field editor, raw expression input, human-readable descriptions, and next-run calculation.

### Exports

| Export                 | Kind      | Description                                      |
| ---------------------- | --------- | ------------------------------------------------ |
| `CronInput`            | component | Main cron editor                                 |
| `CronInputProps`       | type      | Props type                                       |
| `CronPreset`           | type      | Preset interface `{ label, value }`              |
| `CronInputMode`        | type      | `"predefined" \| "manual"`                       |
| `CRON_DEFAULT_PRESETS` | constant  | Default preset array (11 common schedules)       |
| `CronNextRun`          | class     | Reactive helper for standalone cron calculations |

### Key Props

| Prop              | Type                    | Default       | Description                     |
| ----------------- | ----------------------- | ------------- | ------------------------------- |
| `value`           | `string`                | `"* * * * *"` | Bindable cron expression        |
| `mode`            | `CronInputMode`         | —             | Bindable; predefined or manual  |
| `showPresets`     | `boolean`               | `true`        | Show preset selector            |
| `showFields`      | `boolean`               | `true`        | Show 5-column field editor      |
| `showRawInput`    | `boolean`               | `true`        | Show raw expression input       |
| `showDescription` | `boolean`               | `true`        | Show human-readable description |
| `showNextRun`     | `boolean`               | `true`        | Show next run time              |
| `presets`         | `CronPreset[]`          | default set   | Custom presets                  |
| `onchange`        | `(expr, valid) => void` | —             | Change callback                 |

Integrates with `InputWrap` — supports `label`, `description`, `renderSize`, `required`, `disabled`, `validate`, `labelLeft`, `below`.

### CronNextRun Class

Reactive helper for standalone cron calculations:

```ts
const next = new CronNextRun("0 9 * * 1-5");
next.nextRun; // Date | null
next.nextRunFormatted; // "YYYY-MM-DD HH:MM"
next.valid; // boolean
next.destroy(); // cleanup timer
```

### CSS Tokens

Prefix: `--stuic-cron-input-*`

`fields-gap`, `section-gap`, `field-label-text`, `summary-text`, `error-text`, `field-bg`, `field-border`, `field-border-focus`

---

## Header

Responsive navigation header with leading slot, logo, nav items, locale switcher, action icon buttons, avatar, and configurable responsive collapse. Two collapse modes:

- `"hamburger"` (default): nav items fold into a trailing dropdown along with the locale switcher and (if interactive) the avatar.
- `"hide"`: nav items are hidden entirely — no trailing hamburger. Avatar + actions stay visible. Common "app shell" pattern where a leading hamburger opens a side drawer.

### Exports

| Export                             | Kind      | Description                        |
| ---------------------------------- | --------- | ---------------------------------- |
| `Header`                           | component | Main header component              |
| `HeaderProps`                      | type      | Props type                         |
| `HeaderNavItem`                    | type      | Nav item interface                 |
| `HeaderActionItem`                 | type      | Action icon-button interface       |
| `HeaderLocaleItem`                 | type      | Locale switcher item               |
| `HeaderCollapseMode`               | type      | `"hamburger" \| "hide"`            |
| `HeaderLeadingHamburger`           | type      | `boolean \| "collapsed"`           |
| `HEADER_BASE_CLASSES`              | constant  | `"stuic-header"`                   |
| `HEADER_CONTENT_CLASSES`           | constant  | `"stuic-header-content"`           |
| `HEADER_LEADING_CLASSES`           | constant  | `"stuic-header-leading"`           |
| `HEADER_LEADING_HAMBURGER_CLASSES` | constant  | `"stuic-header-leading-hamburger"` |
| `HEADER_LOGO_CLASSES`              | constant  | `"stuic-header-logo"`              |
| `HEADER_NAV_CLASSES`               | constant  | `"stuic-header-nav"`               |
| `HEADER_NAV_ITEM_CLASSES`          | constant  | `"stuic-header-nav-item"`          |
| `HEADER_ACTIONS_CLASSES`           | constant  | `"stuic-header-actions"`           |
| `HEADER_ACTION_CLASSES`            | constant  | `"stuic-header-action"`            |
| `HEADER_END_CLASSES`               | constant  | `"stuic-header-end"`               |
| `HEADER_HAMBURGER_CLASSES`         | constant  | `"stuic-header-hamburger"`         |
| `HEADER_LOCALE_CLASSES`            | constant  | `"stuic-header-locale"`            |

### HeaderNavItem

```ts
interface HeaderNavItem {
	id: string | number;
	label: THC;
	href?: string;
	target?: string;
	onclick?: () => void;
	icon?: THC;
	active?: boolean;
	disabled?: boolean;
	class?: string;
}
```

### HeaderActionItem

```ts
interface HeaderActionItem {
	id: string | number;
	icon?: THC; // visible content (ignored when render is provided)
	label: THC; // aria-label
	onclick?: () => void;
	href?: string;
	target?: string;
	active?: boolean;
	disabled?: boolean;
	class?: string;
	/** Optional custom renderer — replaces the default <Button> while
	 *  keeping Header-owned positioning + collapse behavior. */
	render?: Snippet<
		[
			{
				action: HeaderActionItem;
				class: string;
				isCollapsed: boolean;
				onclick: () => void;
			},
		]
	>;
}
```

### HeaderLocaleItem

```ts
interface HeaderLocaleItem {
	id: string;
	label: THC;
	/** Compact label for the inline trigger in COLLAPSED mode only
	 *  (falls back to `label`); the dropdown list always shows `label`. */
	shortLabel?: THC;
}
```

### Key Props

| Prop                    | Type                         | Default               | Description                                                                                |
| ----------------------- | ---------------------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| `leading`               | `Snippet<[{ isCollapsed }]>` | —                     | Leading (left) slot. Overrides `leadingHamburger`.                                         |
| `leadingHamburger`      | `boolean \| "collapsed"`     | `false`               | Built-in leading hamburger (`"collapsed"` = only below threshold).                         |
| `onLeadingHamburger`    | `() => void`                 | —                     | Click handler for the leading hamburger (typically opens a drawer).                        |
| `leadingHamburgerIcon`  | `THC`                        | menu icon             | Icon override for the leading hamburger.                                                   |
| `leadingHamburgerLabel` | `string`                     | `"Open menu"`         | Aria-label for the leading hamburger.                                                      |
| `logo`                  | `Snippet`                    | —                     | Logo/brand snippet.                                                                        |
| `projectName`           | `string`                     | —                     | Simple text logo alternative.                                                              |
| `navVariant`            | `ButtonVariant`              | `"ghost"`             | Button variant for nav items + locale trigger.                                             |
| `items`                 | `HeaderNavItem[]`            | `[]`                  | Nav items — inline expanded, dropdown collapsed (hamburger mode).                          |
| `actions`               | `HeaderActionItem[]`         | `[]`                  | Action icon buttons. Always visible.                                                       |
| `onActionSelect`        | `(action) => void`           | —                     | Called after per-item `onclick`.                                                           |
| `avatar`                | `Snippet`                    | —                     | Avatar snippet (far right).                                                                |
| `avatarOnClick`         | `() => void`                 | —                     | Makes avatar interactive. In `"hamburger"` mode it folds into the dropdown when collapsed. |
| `avatarLabel`           | `THC`                        | `"Account"`           | Label for the avatar entry inside the collapsed dropdown.                                  |
| `locales`               | `HeaderLocaleItem[]`         | `[]`                  | Locale items. Switcher only renders when 2+.                                               |
| `activeLocale`          | `string`                     | —                     | Current locale id.                                                                         |
| `onLocaleChange`        | `(localeId) => void`         | —                     | Locale selection callback.                                                                 |
| `localeLabel`           | `THC`                        | `"Language"`          | Section header inside the collapsed dropdown.                                              |
| `contentMaxWidth`       | `string \| number`           | —                     | Inner content row max-width (outer header stays 100%).                                     |
| `collapseThreshold`     | `number`                     | `768`                 | Width (px) to collapse; 0 disables.                                                        |
| `collapseMode`          | `"hamburger" \| "hide"`      | `"hamburger"`         | Collapse behavior. See top of section.                                                     |
| `keepLocaleOnCollapse`  | `boolean`                    | `true`                | Keep the locale switcher inline when collapsed (both modes). See below.                    |
| `fixed`                 | `boolean`                    | `false`               | Fixed positioning at top.                                                                  |
| `isCollapsed`           | `boolean`                    | —                     | Bindable: collapsed state.                                                                 |
| `isMenuOpen`            | `boolean`                    | —                     | Bindable: hamburger menu open.                                                             |
| `dropdownPosition`      | `DropdownMenuPosition`       | `"bottom-span-right"` | Position of the collapsed dropdown.                                                        |
| `iconSize`              | `number`                     | `24`                  | Hamburger/X icon size in px.                                                               |
| `onSelect`              | `(item) => void`             | —                     | Item selection callback (both modes).                                                      |

Snippets: `leading({ isCollapsed })`, `logo`, `avatar`, `children({ isCollapsed, items, offsetWidth })`. `HeaderActionItem.render` is a per-action snippet.

Class slots: `class`, `classContent`, `classLeading`, `classLeadingHamburger`, `classLogo`, `classNav`, `classNavItem`, `classNavItemActive`, `classActions`, `classAction`, `classActionActive`, `classEnd`, `classAvatar`, `classLocale`, `classHamburger`, `classDropdown`.

### App-shell pattern (`collapseMode="hide"`)

Common pattern for app interfaces: the leading hamburger opens a side drawer for navigation, while avatar + action buttons (search, notifications, cart…) remain accessible in the top bar even on narrow viewports.

```svelte
<Header projectName="App" items={navItems} <!-- inline expanded, hidden collapsed -->
	actions={[
		{ id: "search", icon: { html: iconSearch() }, label: "Search", onclick: openSearch },
		{ id: "cart", icon: { html: iconCart() }, label: "Cart", onclick: openCart },
	]}
	collapseMode="hide" leadingHamburger="collapsed" onLeadingHamburger={() =>
		(drawerOpen = true)}
	{locales}
	{activeLocale}
	onLocaleChange={(id) => (activeLocale = id)}
	avatarOnClick={() => goto("/me")}
	>
	{#snippet avatar()}<Avatar initials="MM" autoColor />{/snippet}
</Header>
```

See [Header/README.md](../../src/lib/components/Header/README.md) for the breakdown of which markup branch handles each requirement of this pattern.

### The locale switcher never folds into the hamburger

By default (`keepLocaleOnCollapse`) the locale switcher stays **inline** when the header collapses, in both collapse modes — it sits just before the actions/avatar/hamburger instead of becoming the last section of the dropdown.

This is the one control `Header` deliberately treats differently from nav items. The user who most needs the language switch is the one who landed in a language they cannot read, and for them a visible `EN ▾` trigger is self-describing while a hamburger entry is not: the trigger is an unlabeled icon, the section heading says "Language" in a language they do not speak, and with more than a few nav items it sits below the fold of a menu they must scroll.

Consequences worth knowing:

- The dropdown never carries a duplicate locale section while the inline trigger is visible.
- If the locales were the only thing the trailing dropdown would have held, no hamburger renders at all.
- `HeaderLocaleItem.shortLabel` keeps the inline trigger narrow on phones (`"Slovenčina"` → `"SK"`) without shortening the dropdown entries.
- Set `keepLocaleOnCollapse={false}` when the end area is already crowded with actions, or when the app's own drawer owns the language switch.

### CSS Tokens

Prefix: `--stuic-header-*`

`padding-x`, `padding-y`, `gap`, `end-gap-collapsed`, `min-height`, `nav-gap`, `content-max-width`, `project-name-font-weight`, `z-index`, `bg`, `text`, `border-width`, `border-color`, `nav-item-bg-active`, `nav-item-text-active`

---

## Tree

Accessible, keyboard-navigable hierarchical tree view with optional drag-and-drop reordering and localStorage persistence.

### Exports

| Export                  | Kind      | Description                          |
| ----------------------- | --------- | ------------------------------------ |
| `Tree`                  | component | Main tree component                  |
| `TreeProps`             | type      | Props type                           |
| `TreeMoveEvent`         | type      | Drag-drop event interface            |
| `TreeDropPosition`      | type      | `"before" \| "after" \| "inside"`    |
| `TREE_BASE_CLASSES`     | constant  | `"stuic-tree"`                       |
| `TREE_ITEM_CLASSES`     | constant  | `"stuic-tree-item"`                  |
| `TREE_CHILDREN_CLASSES` | constant  | `"stuic-tree-children"`              |
| `TreeNodeDTO`           | type      | Re-exported from `@marianmeres/tree` |

### Key Props

| Prop              | Type                                 | Default  | Description                          |
| ----------------- | ------------------------------------ | -------- | ------------------------------------ |
| `items`           | `TreeNodeDTO<T>[]`                   | required | Tree data                            |
| `renderItem`      | `Snippet<[item, depth, isExpanded]>` | —        | Custom item content                  |
| `renderIcon`      | `Snippet<[item, depth, isExpanded]>` | —        | Custom item icon                     |
| `activeId`        | `string`                             | —        | Selected item ID                     |
| `isActive`        | `(item) => boolean`                  | —        | Custom active check                  |
| `onSelect`        | `(item) => void`                     | —        | Item selection callback              |
| `onToggle`        | `(item, expanded) => void`           | —        | Branch toggle callback               |
| `sort`            | `(a, b) => number`                   | —        | Sort comparator (per-level)          |
| `defaultExpanded` | `boolean`                            | `false`  | Default expand state                 |
| `expandedIds`     | `Set<string>`                        | —        | Initially expanded IDs               |
| `persistState`    | `boolean`                            | `false`  | Save expand state to localStorage    |
| `draggable`       | `boolean`                            | `false`  | Enable drag-and-drop                 |
| `isDraggable`     | `(item) => boolean`                  | —        | Per-item drag control                |
| `isDropTarget`    | `(item) => boolean`                  | —        | Per-item drop target control         |
| `onMove`          | `(event) => void \| false`           | —        | Drop handler; return false to reject |
| `dragExpandDelay` | `number`                             | `800`    | Auto-expand delay (ms) on drag hover |

Features: arrow-key navigation, Home/End, Enter/Space, roving tabindex, slide transitions (respects `prefers-reduced-motion`).

### CSS Tokens

Prefix: `--stuic-tree-*`

`indent`, `item-padding-x`, `item-padding-y`, `item-height`, `item-font-size`, `item-gap`, `chevron-opacity`, `icon-opacity`, `item-opacity-dragging`, `item-bg`, `item-text`, `item-bg-hover`, `item-text-hover`, `item-bg-active`, `item-text-active`, `item-bg-focus`, `item-text-focus`, `drop-indicator-color`, `drop-indicator-height`, `item-bg-dragover`

---

## UserAvatarMenu

Thin opinionated wrapper around `Avatar` + `DropdownMenu` for the common "user avatar in the header opens a small menu" pattern. Renders in both authenticated (header tile, View profile, color-scheme toggle, Logout) and unauthenticated (Login, Register) states from the same trigger position. Color scheme is the one built-in side effect; everything else is consumer callbacks.

### Exports

| Export                      | Kind      | Description                                                                         |
| --------------------------- | --------- | ----------------------------------------------------------------------------------- |
| `UserAvatarMenu`            | component | Main component                                                                      |
| `UserAvatarMenuProps`       | type      | Props type                                                                          |
| `UserAvatarMenuIdentity`    | type      | `{ email, name?, src?, roles? }`                                                    |
| `UserAvatarMenuActions`     | type      | `{ onProfile?, onSettings?, onLogout?, onLoginOrRegister?, onLogin?, onRegister? }` |
| `UserAvatarMenuLabels`      | type      | Label overrides (all optional, English defaults)                                    |
| `UserAvatarMenuColorScheme` | type      | `boolean \| { enabled?, system?, onToggle?, isDark? }`                              |

### Key Props

| Prop             | Type                                                   | Default | Description                                                                                   |
| ---------------- | ------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------- |
| `identity`       | `UserAvatarMenuIdentity \| null`                       | `null`  | Current user. `null` / `undefined` → unauthenticated mode.                                    |
| `actions`        | `UserAvatarMenuActions`                                | `{}`    | Handlers; missing → corresponding item hidden.                                                |
| `labels`         | `UserAvatarMenuLabels`                                 | English | Translated strings for built-in items.                                                        |
| `colorScheme`    | `boolean \| { enabled?, system?, onToggle?, isDark? }` | `true`  | Built-in dark/light toggle. `false` to disable; `{ system: true }` for System / Light / Dark. |
| `showHeaderTile` | `boolean`                                              | `true`  | Render avatar+email tile inside the dropdown (auth only).                                     |
| `compact`        | `boolean`                                              | `false` | Opt-in: header tile without its avatar (name / email only), tighter padding.                  |
| `showRoles`      | `boolean`                                              | `false` | Render `identity.roles` under the email in the header tile.                                   |
| `extraItems`     | `DropdownMenuItem[]`                                   | —       | Appended to the standard item set.                                                            |
| `items`          | `DropdownMenuItem[]`                                   | —       | Full override of items (trigger + shell still render).                                        |
| `avatar`         | `Partial<AvatarProps>`                                 | —       | Forwarded to the default trigger Avatar (and header-tile Avatar).                             |
| `position`       | `DropdownMenuPosition`                                 | —       | Forwarded to `DropdownMenu`.                                                                  |
| `classDropdown`  | `string`                                               | —       | Forwarded.                                                                                    |
| `classTrigger`   | `string`                                               | —       | Class merged onto the default trigger `<button>`.                                             |
| `trigger`        | `Snippet<[{ isOpen, toggle, triggerProps }]>`          | —       | Custom trigger snippet (replaces default Avatar trigger).                                     |
| `headerTile`     | `Snippet<[{ identity }]>`                              | —       | Custom header-tile snippet (replaces default avatar+email tile).                              |
| `isOpen`         | `boolean`                                              | `false` | Bindable open state.                                                                          |

### Default item order

**Authenticated:** header tile → View profile → Settings → Color scheme → Divider → Logout → `extraItems`. Each rendered only if its precondition (handler present, etc.) holds.

**Unauthenticated:** Login or register → Login → Register → Color scheme → `extraItems`. Each rendered only if the corresponding handler is provided. The three are independent — pass any combination. The combined `onLoginOrRegister` (typically opening a `LoginOrRegisterFormModal`) is the most common variant. No header tile.

### Opinionated decisions

- Color scheme is the only built-in side effect (`ColorScheme.toggle()` + re-read on select; `ColorScheme.setPreference()` in the three-state `{ system: true }` form, an "Appearance" group). Opt out with `colorScheme={false}`.
- English label defaults; consumers pass `labels` for i18n. No i18n library imported.
- No auth state ownership, no router, no modal triggering — all consumer callbacks.

### CSS Tokens

Prefix: `--stuic-user-avatar-menu-*`

`dropdown-width` (16rem), `trigger-radius`, `trigger-opacity-hover`, `trigger-outline-color`, `transition`, `header-gap`, `header-padding`, `header-margin-bottom`, `header-compact-gap`, `header-compact-padding`, `header-bg`, `header-color`, `header-radius`, `header-email-font-size`, `header-email-color`, `header-roles-font-size`, `header-roles-color`, `header-roles-opacity`

The dropdown has a fixed `width` so every instance opens identically — short and long content alike. Email, name, and roles truncate with `text-overflow: ellipsis`. Header tile defaults: `--stuic-color-muted` bg + `--stuic-color-muted-foreground` text.

---

## Key Files

| File                                    | Purpose                                               |
| --------------------------------------- | ----------------------------------------------------- |
| src/lib/components/Button/              | Reference implementation                              |
| src/lib/components/Modal/               | Complex component example                             |
| src/lib/components/Input/               | Form field patterns (incl. FieldObject)               |
| src/lib/components/LoginForm/           | Standalone login form + modal variant                 |
| src/lib/components/RegisterForm/        | Standalone registration form                          |
| src/lib/components/LoginOrRegisterForm/ | Composite login/register/verify form + modal          |
| src/lib/components/EmailVerifyForm/     | Post-registration email-verify form                   |
| src/lib/components/OtpInput/            | N-slot one-time-code input                            |
| src/lib/components/Checkout/            | E-commerce checkout flow (14 exported sub-components) |
| src/lib/components/Card/                | Card with image/title/footer variants                 |
| src/lib/components/Tree/                | Hierarchical tree with drag-and-drop                  |
| src/lib/components/UserAvatarMenu/      | Avatar trigger + dropdown for user menu               |
| src/lib/index.ts                        | All component exports                                 |
