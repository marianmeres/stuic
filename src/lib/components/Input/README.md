# Input

A comprehensive form input system with multiple field components, validation support, and flexible layouts.

## Components

| Component          | Description                                                    |
| ------------------ | -------------------------------------------------------------- |
| `FieldInput`       | Text, email, password, number, and other input types           |
| `FieldMoney`       | Money amount stored as integer minor units (cents)             |
| `FieldDate`        | Single calendar date — trigger + dialog, or embedded calendar  |
| `FieldDateRange`   | Inclusive date range (`start` … `end`), same two presentations |
| `FieldTextarea`    | Multi-line text input with auto-grow                           |
| `FieldSelect`      | Dropdown select with option groups                             |
| `FieldCheckbox`    | Single checkbox with label                                     |
| `FieldRadios`      | Radio button group                                             |
| `FieldSwitch`      | Toggle switch field                                            |
| `FieldColorPicker` | Color picker (swatches + custom color) field — see below       |
| `FieldFile`        | File upload input                                              |
| `FieldAssets`      | Asset/image upload with preview                                |
| `FieldSingleAsset` | One asset (avatar, logo, cover, one document) — see below      |
| `FieldKeyValues`   | Key-value pairs editor with JSON serialization                 |
| `FieldTable`       | Rows × typed columns editor (a list of records) — see below    |
| `FieldStruct`      | One record × typed fields editor (an address) — see below      |
| `FieldLikeButton`  | Like/favorite toggle button                                    |
| `Fieldset`         | Fieldset with legend                                           |
| `Honeypot`         | Hidden anti-bot trap field (server-less)                       |
| `TimeTrap`         | Anti-bot submit-timing primitive (server-less)                 |

## Common Props (FieldInput, FieldTextarea, FieldSelect)

| Prop             | Type                         | Default    | Description                  |
| ---------------- | ---------------------------- | ---------- | ---------------------------- |
| `value`          | `string \| number`           | -          | Field value (bindable)       |
| `input`          | `HTMLInputElement`           | -          | Element reference (bindable) |
| `label`          | `Snippet \| THC`             | -          | Field label                  |
| `description`    | `Snippet \| THC`             | -          | Help text below field        |
| `id`             | `string`                     | auto       | Element ID                   |
| `renderSize`     | `"sm" \| "md" \| "lg"`       | `"md"`     | Visual size                  |
| `required`       | `boolean`                    | `false`    | Mark as required             |
| `disabled`       | `boolean`                    | `false`    | Disable field                |
| `validate`       | `boolean \| ValidateOptions` | -          | Enable validation            |
| `labelLeft`      | `boolean`                    | `false`    | Label on left (see below)    |
| `labelLeftWidth` | `"normal" \| "wide"`         | `"normal"` | Left label width             |
| `useTrim`        | `boolean`                    | `true`     | Auto-trim whitespace         |
| `class`          | `string`                     | -          | Container CSS                |
| `classInput`     | `string`                     | -          | Input element CSS            |
| `classLabel`     | `string`                     | -          | Label CSS                    |

`labelLeftBreakpoint` (`number`, default `480`) decides where the label sits from the field's
own width: on the left of the input when the field is at least that many pixels wide, above
it when narrower. A non-zero breakpoint overrides `labelLeft`, so by default a field is
left-labelled from 480px whatever `labelLeft` says. Pass `labelLeftBreakpoint={0}` to let
`labelLeft` decide. A field without a `label` never gets the left layout: its input
starts at the top of the field at any width.

## Slot Props

| Prop          | Type             | Description                           |
| ------------- | ---------------- | ------------------------------------- |
| `labelAfter`  | `Snippet \| THC` | Content after label                   |
| `inputBefore` | `Snippet \| THC` | Content before input (inside wrapper) |
| `inputAfter`  | `Snippet \| THC` | Content after input (inside wrapper)  |
| `inputBelow`  | `Snippet \| THC` | Content below input                   |
| `below`       | `Snippet \| THC` | Content below entire field            |

## Shared wrapper class props (`InputWrapClassProps`)

Every `Field*` component that uses the shared label/input/description scaffolding accepts **the same 9 class props**, exported as the `InputWrapClassProps` interface from `@marianmeres/stuic`. Each Field extends that interface in its own `Props`, so the shape stays in sync and new wrapper targets are added in one place.

| Prop                       | Target                                                     |
| -------------------------- | ---------------------------------------------------------- |
| `classLabel`               | `<label>` element                                          |
| `classLabelBox`            | Wrapper around the label area                              |
| `classInputBox`            | Wrapper around the whole input area                        |
| `classInputBoxWrap`        | Inner input wrap (sibling to description/validation/below) |
| `classInputBoxWrapInvalid` | Added to `classInputBoxWrap` when validation fails         |
| `classDescBox`             | Description/help text box                                  |
| `classDescBoxToggle`       | Collapsible description's toggle button                    |
| `classBelowBox`            | "Below" slot (rendered under the description)              |
| `classValidationBox`       | Validation message box                                     |

Component-specific targets (e.g. `classInput` for the inner `<input>`/`<select>`/`<textarea>`, `classFileList` on `FieldFile`, `classOption`/`classOptgroup` on `FieldOptions`, `classPrefixTrigger` on `FieldPhoneNumber`, etc.) live on the component itself alongside these shared props.

> `FieldCheckbox` and `FieldRadios` have bespoke inline layouts and don't use the shared wrapper — they declare only the class props relevant to their own layout.

## Usage

### Basic Text Input

```svelte
<script lang="ts">
	import { FieldInput } from "stuic";

	let name = $state("");
</script>

<FieldInput label="Name" bind:value={name} placeholder="Enter your name" required />
```

### With Validation

```svelte
<FieldInput label="Email" type="email" bind:value={email} validate required />
```

### Select Field

```svelte
<script lang="ts">
	import { FieldSelect } from "stuic";

	let country = $state("");
</script>

<FieldSelect
	label="Country"
	bind:value={country}
	options={[
		{ label: "United States", value: "us" },
		{ label: "Canada", value: "ca" },
		{ label: "Mexico", value: "mx" },
	]}
/>
```

### Grouped Select Options

```svelte
<FieldSelect
	label="City"
	options={[
		{ label: "New York", value: "ny", optgroup: "USA" },
		{ label: "Los Angeles", value: "la", optgroup: "USA" },
		{ label: "Toronto", value: "to", optgroup: "Canada" },
	]}
/>
```

### Textarea with Auto-grow

```svelte
<script lang="ts">
	import { FieldTextarea } from "stuic";

	let message = $state("");
</script>

<FieldTextarea label="Message" bind:value={message} useAutogrow rows={3} />
```

### Checkbox

```svelte
<script lang="ts">
	import { FieldCheckbox } from "stuic";

	let agreed = $state(false);
</script>

<FieldCheckbox label="I agree to the terms" bind:checked={agreed} required />
```

### Switch

`FieldSwitch` wraps a [`Switch`](../Switch/README.md) in the standard field scaffolding
(label, description, validation box) and forwards the switch's own props to it.

```svelte
<script lang="ts">
	import { FieldSwitch } from "stuic";

	let published = $state(false);
</script>

<FieldSwitch
	label="Published"
	description="Whether the public page resolves."
	intent="success"
	bind:checked={published}
/>
```

| Prop                                                                | Goes to                                                              |
| ------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `intent`, `dotClass`, `on`, `off`, `preHook`, `onclick`, `tabindex` | the inner `<Switch>`                                                 |
| `classInput`                                                        | the inner `<Switch>`'s class                                         |
| `switchSize`                                                        | the switch's own size (`"xs" \| "sm" \| "md" \| "lg"`, default `md`) |
| `renderSize`                                                        | the surrounding field shell only — it does **not** size the switch   |
| everything else unrecognized (`...rest`)                            | the inner `<Switch>`                                                 |

The visible label names the control via `aria-labelledby` (the switch is announced as
`switch, on/off` with that name). Clicking the label text does not toggle — the switch's
own root is a `<label>`, so an HTML `for` association is not possible; click the switch.

### Color Picker

`FieldColorPicker` wraps a [`ColorPicker`](../ColorPicker/README.md) in the standard field
scaffolding — visible label, description, validation box, `labelLeft*`, every
`InputWrapClassProps` member — the way `FieldSwitch` wraps `Switch`.

```svelte
<script lang="ts">
	import { FieldColorPicker } from "stuic";

	let accent = $state("");
</script>

<FieldColorPicker
	label="Page colour"
	description="Used for buttons and links on the public page."
	name="accent"
	required
	bind:value={accent}
/>
```

| Prop                                                                                      | Goes to                                                       |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `value` (bindable), `palette`, `columns`, `custom`, `allowClear`, `name`, `t`, `onchange` | the inner `<ColorPicker>` (same semantics, same defaults)     |
| `classSwatch`                                                                             | every swatch button                                           |
| `classInput`                                                                              | the inner `<ColorPicker>`'s root class                        |
| `required`, `disabled`, `validate`                                                        | both: the shell (asterisk, dimming, message) and the picker   |
| `renderSize`                                                                              | the surrounding field shell only — swatch size is a CSS token |
| everything else unrecognized (`...rest`)                                                  | the inner `<ColorPicker>` root                                |

- **Naming.** The visible label names the swatch radiogroup via `aria-labelledby` →
  `{id}-label`, with no competing `aria-label`. Without a `label` the group keeps the
  picker's own `t("color")` name. Clicking the label text focuses nothing (a radiogroup is
  not labelable by `for`) — same as `FieldSwitch`. With `palette={[]}` and
  `allowClear={false}` there is no radiogroup, so the label names nothing; the hex field
  keeps its own "Hex value" name.
- **Validation.** The picker's hidden input runs the `validate` action; the result renders
  in the field's validation box. `validate()`, `clearValidation()`, `getValidation()`,
  `focus()` (the checked swatch — the group's tab stop) and `scrollIntoView()` are
  available via `bind:this`, so `validateAllFields` / `scrollToFirstInvalidField` work.
- **Layout.** The input wrap is transparent (no border / focus ring — the picker draws its
  own swatches and hex field). A disabled field dims once (the shell), not twice.

### Input with Addons

```svelte
<FieldInput label="Price" type="number" bind:value={price}>
	{#snippet inputBefore()}
		<span class="px-3 text-gray-500">$</span>
	{/snippet}
	{#snippet inputAfter()}
		<span class="px-3 text-gray-500">.00</span>
	{/snippet}
</FieldInput>
```

### Money Input

`FieldMoney` edits a money amount whose canonical value is an **integer in minor
units** (e.g. cents), while the user sees and types a major-unit decimal
("12.34"). It wraps `FieldInput`, so all the common props (label, validation,
sizing, class props, the imperative API) work as usual.

```svelte
<script lang="ts">
	import { FieldMoney } from "stuic";

	// bound value is the integer amount of minor units (e.g. 1999 = $19.99)
	let priceCents = $state(1999);
</script>

<FieldMoney label="Price" name="price" bind:value={priceCents} min={0} />
```

The `name` is applied to a hidden input carrying the integer minor units — the
visible input stays name-less so a `<form>` never serializes the display string.
A built-in numeric guard rejects non-numeric input and enforces the optional
major-unit `min` / `max`. Use `scale` / `decimals` for non-cents currencies
(e.g. `scale={1000} decimals={3}`). The matching `formatMinorUnits`,
`parseToMinorUnits`, and `money` helpers are exported from `@marianmeres/stuic`
for display elsewhere.

### Left-aligned Label

```svelte
<!-- left from 480px of field width (the default breakpoint), above the input when narrower -->
<FieldInput label="Username" bind:value={username} labelLeftWidth="wide" />

<!-- always left, at any width -->
<FieldInput label="Username" bind:value={username} labelLeft labelLeftBreakpoint={0} />
```

### Key-Value Pairs

```svelte
<script lang="ts">
	import { FieldKeyValues } from "stuic";

	// Value is a JSON string of {key: value, key2: value2, ...}
	let headers = $state("{}");
</script>

<FieldKeyValues
	label="HTTP Headers"
	description="Add custom headers as key-value pairs"
	bind:value={headers}
	name="headers"
	required
/>
```

#### FieldKeyValues Props

| Prop               | Type                      | Default        | Description                                   |
| ------------------ | ------------------------- | -------------- | --------------------------------------------- |
| `value`            | `string`                  | `"{}"`         | JSON string of `{key: value, ...}` (bindable) |
| `name`             | `string`                  | -              | Form field name                               |
| `keyPlaceholder`   | `string`                  | `"Key"`        | Placeholder for key input                     |
| `valuePlaceholder` | `string`                  | `"Value"`      | Placeholder for value textarea                |
| `addLabel`         | `string`                  | `"Add"`        | Label for add button                          |
| `emptyMessage`     | `string`                  | `"No entries"` | Message when no entries                       |
| `classEntry`       | `string`                  | -              | CSS for each entry row                        |
| `classKeyInput`    | `string`                  | -              | CSS for key inputs                            |
| `classValueInput`  | `string`                  | -              | CSS for value textareas                       |
| `onChange`         | `(value: string) => void` | -              | Callback on value change                      |

Features:

- Add/remove key-value pairs with + and trash buttons
- Values support any JSON type (auto-detected): plain text → string, `42` → number, `true` → boolean, `{"a":1}` → object
- Duplicate keys are validated and rejected on form submission
- Value is serialized as plain object: `{key: value, key2: value2}`
- Validation at top level only (not individual pairs)

## Validation

Validation is handled by the `validate` action. Pass `validate={true}` for default HTML5 validation, or pass options:

```svelte
<FieldInput
	label="Custom"
	bind:value={val}
	validate={{
		validatorFn: (el) => {
			if (el.value.length < 3) {
				return { valid: false, message: "Min 3 characters" };
			}
			return { valid: true };
		},
	}}
/>
```

## CSS Variables

### Component Tokens

Override globally in `:root` or locally via `style` prop:

| Variable                     | Default                  | Description            |
| ---------------------------- | ------------------------ | ---------------------- |
| `--stuic-input-radius`       | `--radius-md`            | Border radius          |
| `--stuic-input-font-family`  | `--font-sans`            | Font family            |
| `--stuic-input-transition`   | `150ms`                  | Transition duration    |
| `--stuic-input-ring-width`   | `4px`                    | Focus ring width       |
| `--stuic-input-ring-color`   | `--stuic-color-ring`     | Focus ring color       |
| `--stuic-input-accent`       | `--stuic-color-primary`  | Accent color           |
| `--stuic-input-accent-error` | not declared (see below) | Error/validation color |

`--stuic-input-accent-error` is an override hook, read as a `var()` fallback, because its two
roles default differently. An invalid border or focus ring is a fill
(`--stuic-color-destructive`); a validation message is text
(`--stuic-color-surface-destructive-foreground`, which stays legible where the raw intent often
does not). Set the token and both follow it, as before. Since it is not declared, read it with
a fallback in your own CSS: `var(--stuic-input-accent-error, var(--stuic-color-destructive))`.

### Color Tokens

| Variable                     | Default                          | Description           |
| ---------------------------- | -------------------------------- | --------------------- |
| `--stuic-input-bg`           | `--stuic-color-input`            | Background color      |
| `--stuic-input-border`       | `--stuic-color-border`           | Border color          |
| `--stuic-input-border-focus` | `--stuic-input-accent`           | Border color on focus |
| `--stuic-input-text`         | `--stuic-color-foreground`       | Text color            |
| `--stuic-input-placeholder`  | `--stuic-color-muted-foreground` | Placeholder color     |

### Readonly Tokens

Any `Field*` control that reaches the DOM with a `readonly` attribute (via the
`readonly` prop passthrough) gets a muted wrapper — a "shown, but not yours to
change" treatment. Deliberately **not** the `disabled` treatment: `disabled`
fades the whole wrap to `opacity: 0.5` and leaves the tab order, while readonly
keeps full text contrast and stays focusable, selectable and copyable. Applies
to `<input>` and `<textarea>` only — `<select>` has no readonly counterpart.

| Variable                        | Default                                                                  | Description                      |
| ------------------------------- | ------------------------------------------------------------------------ | -------------------------------- |
| `--stuic-input-bg-readonly`     | `--stuic-color-input` mixed 10% toward `--stuic-color-muted-foreground`  | Wrapper background when readonly |
| `--stuic-input-border-readonly` | `--stuic-input-border` mixed 15% toward `--stuic-color-muted-foreground` | Wrapper border when readonly     |

Both are _mixed off_ the editable values rather than pointing at
`--stuic-color-muted`: in several themes (stone, for one) `muted` and `input`
sit ~2% apart, which is no visual cue at all. Mixing toward the muted
_foreground_ also reverses direction on its own in dark themes.

### Size Tokens

Each size (sm, md, lg) has corresponding tokens:

| Variable                          | sm                      | md                      | lg                    |
| --------------------------------- | ----------------------- | ----------------------- | --------------------- |
| `--stuic-input-padding-x-{size}`  | `calc(--spacing * 2.5)` | `calc(--spacing * 3)`   | `calc(--spacing * 4)` |
| `--stuic-input-padding-y-{size}`  | `calc(--spacing * 2)`   | `calc(--spacing * 2.5)` | `calc(--spacing * 3)` |
| `--stuic-input-font-size-{size}`  | `--text-sm`             | `--text-base`           | `--text-lg`           |
| `--stuic-input-min-height-{size}` | `2.5rem`                | `2.75rem`               | `3rem`                |

#### iOS zoom guard

iOS/iPadOS Safari zooms the whole page when a text control with a computed
font-size below 16px receives focus — which the `sm` size (14px) triggers. On
touch-capable Apple devices only, inputs, textareas and selects are therefore
raised to at least:

| Variable                            | Default | Description                                        |
| ----------------------------------- | ------- | -------------------------------------------------- |
| `--stuic-input-font-size-touch-min` | `16px`  | Minimum font-size on touch WebKit (iOS zoom guard) |

Desktop (including macOS Safari) and Android keep the original, smaller size —
neither zooms on focus. The guard never shrinks a control, so `md`/`lg` are
unaffected at their default sizes. Opt out with:

```css
:root {
	--stuic-input-font-size-touch-min: 0px;
}
```

### Checkbox/Radio Tokens

| Variable                          | Default                | Description            |
| --------------------------------- | ---------------------- | ---------------------- |
| `--stuic-checkbox-size`           | `1.25rem`              | Checkbox size          |
| `--stuic-checkbox-radius`         | `--radius-sm`          | Checkbox border radius |
| `--stuic-radio-size`              | `1rem`                 | Radio button size      |
| `--stuic-checkbox-bg`             | `--stuic-color-muted`  | Unchecked background   |
| `--stuic-checkbox-border`         | `--stuic-color-border` | Unchecked border       |
| `--stuic-checkbox-checked-bg`     | `--stuic-input-accent` | Checked background     |
| `--stuic-checkbox-checked-border` | `--stuic-input-accent` | Checked border         |

### Range Input Tokens

| Variable                           | Default               | Description         |
| ---------------------------------- | --------------------- | ------------------- |
| `--stuic-input-range-thumb-size`   | `18px`                | Slider thumb size   |
| `--stuic-input-range-track-height` | `4px`                 | Track height        |
| `--stuic-input-range-track-radius` | `18px`                | Track border radius |
| `--stuic-input-range-track-bg`     | `--stuic-color-muted` | Track background    |

### Customization Examples

```css
/* Global: Make all inputs have pill shape */
:root {
	--stuic-input-radius: 9999px;
}

/* Global: Custom accent color */
:root {
	--stuic-input-accent: var(--color-violet-600);
}
```

```svelte
<!-- Local: Custom radius for one input -->
<FieldInput label="Search" style="--stuic-input-radius: 9999px;" />
```

## Data Attributes

Components use data attributes for CSS styling:

- `data-size` - The size value ("sm", "md", "lg")

## Class Props

| Prop                       | Target                            |
| -------------------------- | --------------------------------- |
| `class`                    | Root container                    |
| `classInput`               | Input element                     |
| `classLabel`               | Label element                     |
| `classLabelBox`            | Label container                   |
| `classInputBox`            | Input container (outer)           |
| `classInputBoxWrap`        | Input wrapper (inner, has border) |
| `classInputBoxWrapInvalid` | Input wrapper when invalid        |
| `classDescBox`             | Description container             |
| `classBelowBox`            | Below slot container              |

---

## FieldOptions

A modal-based multi-select/single-select component with search functionality, typeahead support, and option grouping. The closed field can show the selection as inline removable chips (`chips`).

### Props

| Prop                | Type                                                       | Default    | Description                                                                              |
| ------------------- | ---------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------- |
| `value`             | `string`                                                   | `"[]"`     | JSON array of selected items (bindable)                                                  |
| `name`              | `string`                                                   | -          | Form field name                                                                          |
| `getOptions`        | `(q: string, current: Item[]) => Promise<{found: Item[]}>` | -          | Async function to fetch options                                                          |
| `cardinality`       | `number`                                                   | `Infinity` | Max selections (-1 for unlimited)                                                        |
| `allowUnknown`      | `boolean`                                                  | `false`    | Allow typing custom values                                                               |
| `ordered`           | `boolean`                                                  | `false`    | Opt-in: add an "Arrange" screen to manually order the selection (multi-select only)      |
| `chips`             | `boolean`                                                  | `false`    | Opt-in: show the selection as inline removable chips; picking still happens in the modal |
| `classChip`         | `string`                                                   | -          | Classes for each chip (`chips` mode)                                                     |
| `chipIntent`        | `IntentKey`                                                | -          | Pill intent of the chips (`chips` mode)                                                  |
| `renderOptionLabel` | `(item: Item) => string`                                   | -          | Custom option label renderer                                                             |
| `renderOptionGroup` | `(s: string) => string`                                    | -          | Custom optgroup label renderer                                                           |
| `renderValue`       | `(stringifiedItems: string) => string`                     | -          | Custom value display renderer                                                            |
| `showIconsCheckbox` | `boolean`                                                  | `true`     | Show checkbox icons in multi-select                                                      |
| `showIconsRadio`    | `boolean`                                                  | `false`    | Show radio icons in single-select                                                        |
| `searchPlaceholder` | `string`                                                   | -          | Custom search placeholder                                                                |
| `itemIdPropName`    | `string`                                                   | `"id"`     | Property name for item ID                                                                |
| `notifications`     | `NotificationsStack`                                       | -          | Notification handler for errors                                                          |

### Class Props

| Prop                | Target                           |
| ------------------- | -------------------------------- |
| `classOption`       | Option item (ListItemButton)     |
| `classOptionActive` | Active/selected option           |
| `classOptgroup`     | Option group label               |
| `classModalField`   | Modal field wrapper              |
| `classChip`         | Each chip (Pill) in `chips` mode |

### CSS Variables

#### Component Tokens

| Variable                                       | Default                          | Description                               |
| ---------------------------------------------- | -------------------------------- | ----------------------------------------- |
| `--stuic-field-options-divider`                | `--stuic-color-border`           | Divider/separator color                   |
| `--stuic-field-options-control-text`           | `--stuic-color-muted-foreground` | Control button text color                 |
| `--stuic-field-options-control-text-hover`     | `--stuic-color-foreground`       | Control button hover text color           |
| `--stuic-field-options-control-ring`           | `--stuic-color-ring`             | Control button focus ring                 |
| `--stuic-field-options-muted-text`             | `--stuic-color-muted-foreground` | Muted/secondary text color                |
| `--stuic-field-options-optgroup-text`          | `--stuic-color-muted-foreground` | Option group label color                  |
| `--stuic-field-options-chips-gap`              | `0.25rem`                        | Gap between chips (`chips` mode)          |
| `--stuic-field-options-chips-placeholder-text` | `--stuic-input-placeholder`      | Placeholder color of an empty `chips` row |

### Usage

```svelte
<script lang="ts">
	import { FieldOptions } from "stuic";

	let value = $state("[]");

	async function getOptions(query: string, current: any[]) {
		const response = await fetch(`/api/search?q=${query}`);
		const data = await response.json();
		return { found: data.items };
	}
</script>

<FieldOptions
	label="Select Tags"
	name="tags"
	bind:value
	{getOptions}
	cardinality={5}
	allowUnknown
/>
```

The modal works on its own copy of the selection. It is loaded from `value` when the modal
opens (and again if `value` changes from outside while it is open), and only **Submit**
writes it back, so searching never resets what was picked in the meantime. Every
`getOptions` call gets that copy as `current`, the one made on open included, so it can
keep the selected items in the list it returns. A selected item that a search returns is
refreshed with the server's data, and that is the shape `value` gets on Submit.

### Ordering the selection (`ordered`)

By default the selected items are serialized to `value` in alphabetical order. For
relations where the order matters, opt in with `ordered` (multi-select only). This adds a
`Pick | Arrange` tab header inside the modal. The **Arrange** screen shows the current
selection as a flat list where each row has **Move up / down** (and, on wider screens,
**Move to top / bottom**) plus **Remove** buttons — buttons only, no drag — and offers
**Sort A–Z** / **Reverse** shortcuts. The order you set is what gets serialized to `value`
on submit (and round-trips on reopen). Single-select fields ignore the prop.

```svelte
<FieldOptions
	label="Steps (in order)"
	name="steps"
	bind:value
	{getOptions}
	cardinality={-1}
	ordered
/>
```

> Note: with `ordered`, **Select all** appends in the options' (alphabetical) order as a
> starting point — use the per-row buttons or the Sort/Reverse shortcuts to arrange from
> there. The `value` must hold full item objects (with their label), which is already the
> default contract, so the Arrange list can render selected items even when they aren't in
> the current search results.

### Chips display (`chips`)

By default the closed field is a button showing the selection as comma-joined text. Opt in
with `chips` to show it as inline, individually removable `Pill` chips instead — the tags form
factor. Picking still happens in the same modal: open it with the trailing button, or by
clicking the empty part of the row. Each chip's × removes that item immediately (writes
`value`, fires `onChange`, re-runs validation) without opening the modal, and keyboard focus
stays in the field. Chips render in `value` order, so with `ordered` they mirror the arranged
order. `renderValue` is ignored in this mode; labels come from `renderOptionLabel`.

```svelte
<FieldOptions
	label="Tags"
	name="tags"
	bind:value
	{getOptions}
	cardinality={-1}
	allowUnknown
	chips
	chipIntent="primary"
/>
```

Each chip's × is a full-height 24px square (the Pill's own touch-target floor,
`--stuic-pill-dismiss-min-size`), so no extra hit-area padding is needed on touch devices.
Typing directly into the field (an inline combobox) is deliberately not part of this mode — the
modal remains the single place where options are searched and picked, which is what keeps the
field usable under a soft keyboard.

### i18n

All built-in texts go through the `t` prop. English is the built-in default; Slovak ships
bundled and opt-in (importing it is what pulls it into your bundle — English-only consumers
pay nothing).

```svelte
<script>
	import {
		FieldOptions,
		createFieldOptionsT,
		FIELD_OPTIONS_MESSAGES_SK,
	} from "@marianmeres/stuic";

	const t = createFieldOptionsT(FIELD_OPTIONS_MESSAGES_SK);
</script>

<FieldOptions name="tags" bind:value {getOptions} {t} />
```

`createFieldOptionsT(messages, fallbackMessages?)` falls back to
`FIELD_OPTIONS_MESSAGES_EN` for any key the catalog does not define, so a partial catalog is
fine and a raw key is never rendered — pass your own object to translate into a language
that is not bundled, or to override individual texts. This matters most with `chips`, where
`chips_placeholder`, `chips_open` and `chips_remove` end up in the **closed field**, on the
page, next to your own copy (a filter with nothing selected is not "nothing selected", it is
_everything_):

```ts
// reword two strings, keep English everywhere else
const t = createFieldOptionsT({ chips_placeholder: "Any tag", chips_open: "Edit tags" });

// or: full Slovak, plus a field specific tweak
const t = createFieldOptionsT({
	...FIELD_OPTIONS_MESSAGES_SK,
	chips_placeholder: "Bez štítkov",
});
```

Placeholders are mustache-style (`{{value}}`).

| Key                         | English                                                     | Used by                             |
| --------------------------- | ----------------------------------------------------------- | ----------------------------------- |
| `field_req_att`             | This field requires attention. Please review and try again. | Validation message                  |
| `chips_placeholder`         | Nothing selected                                            | Empty `chips` row                   |
| `chips_open`                | Choose...                                                   | `chips` trailing button (+ tooltip) |
| `chips_remove`              | Remove {{value}}                                            | Each chip's × accessible name       |
| `search_placeholder`        | Type to search...                                           | Modal search input                  |
| `search_submit_placeholder` | Type to search and submit...                                | Modal search input (`allowUnknown`) |
| `x_close`                   | Clear input or close [esc]                                  | Search input's × tooltip            |
| `close`                     | Close [esc]                                                 | Modal close button tooltip          |
| `submit`                    | Submit                                                      | Modal submit button                 |
| `select_all`                | Select all                                                  | Modal control                       |
| `clear_all` / `clear`       | Clear selected / Clear                                      | Modal control (multi / single)      |
| `cardinality_of`            | of max                                                      | Selection counter                   |
| `cardinality_selected`      | selected                                                    | Selection counter                   |
| `cardinality_full`          | Max selection reached                                       | Notification                        |
| `no_results`                | No results found.                                           | Empty options list                  |
| `add_new`                   | Add "{{value}}"...                                          | `allowUnknown` add row              |
| `click_add_new`             | You must add the value to continue                          | Notification                        |
| `select_from_list`          | Please select from the list only                            | Notification                        |
| `unknown_allowed`           | Select or type and submit                                   | Modal footer hint                   |
| `unknown_not_allowed`       | Select from the list                                        | Modal footer hint                   |
| `pick_tab` / `arrange_tab`  | Pick / Arrange ({{value}})                                  | `ordered` tab header                |
| `arrange_help`              | Reorder the selected items. Use the buttons to move them.   | `ordered` screen hint               |
| `sort_az`                   | Sort A–Z                                                    | `ordered` shortcut                  |
| `reverse`                   | Reverse                                                     | `ordered` shortcut                  |
| `shuffle`                   | Shuffle                                                     | `ordered` shortcut                  |
| `move_up` / `move_down`     | Move up / Move down                                         | `ordered` row buttons               |
| `move_to_top`               | Move to top                                                 | `ordered` row button                |
| `move_to_bottom`            | Move to bottom                                              | `ordered` row button                |
| `remove_item`               | Remove                                                      | `ordered` row button                |
| `moved_up` / `moved_down`   | Moved {{value}} up / Moved {{value}} down                   | Screen reader announcement          |
| `removed_item`              | Removed {{value}}                                           | Screen reader announcement          |
| `sorted_az`                 | Sorted A to Z                                               | Screen reader announcement          |
| `reversed`                  | Order reversed                                              | Screen reader announcement          |
| `shuffled`                  | Order shuffled                                              | Screen reader announcement          |

### Customization Examples

Intent-colored text reads `surface-{intent}-foreground`: the raw intent is a fill color and
often fails as text.

```css
/* Make optgroup labels more prominent */
:root {
	--stuic-field-options-optgroup-text: var(--stuic-color-surface-primary-foreground);
}

/* Custom control button colors */
:root {
	--stuic-field-options-control-text: var(--stuic-color-surface-primary-foreground);
	--stuic-field-options-control-text-hover: var(--stuic-color-foreground);
}
```

```svelte
<!-- Local customization -->
<FieldOptions style="--stuic-field-options-divider: var(--color-red-500);" ... />
```

---

## FieldAssets

Asset/image upload field with an inline thumbnail grid and a built-in lightbox preview
(`AssetsPreview`). Files are added via the picker button, by dragging them onto the field,
or (opt-in) by pasting from the clipboard; each shows as a thumbnail with its filename (and
an upload progress indicator while processing).

### Paste from the clipboard (`pasteable`)

Opt in with `pasteable` to let users paste image/file data from the clipboard (Ctrl/Cmd-V) —
a screenshot, a copied image, etc. Routing (via a single document-level listener shared by
all mounted pasteable fields):

- a paste is consumed while the field (or a control inside it) holds focus — clicking
  anywhere in the field focuses it, and a `:focus-within` ring on the input box signals the
  paste-ready state;
- a paste with **no focus anywhere** (fresh page — focus parked on `<body>`) is routed to
  the field as long as it is the _only_ pasteable (and visible) field on the page —
  `FieldAssets` and `FieldSingleAsset` share one registry — so a bare Ctrl/Cmd-V works
  with no prior click;
- focus elsewhere is respected: pasting while a text input, textarea, select,
  contenteditable (even one nested _inside_ the field via the `label`/`description`/`below`
  snippets) or any other widget holds focus is never hijacked. With several pasteable fields
  mounted, an unfocused paste is ambiguous and ignored — click (focus) a field to pick the
  destination;
- `disabled` and `isLoading` fields take no pastes.

Pasted files go through the same path as the picker and drag-and-drop, so `accept`,
`cardinality` and `processAssets` all apply. No-op unless `processAssets` is provided.

```svelte
<FieldAssets
	label="Screenshots"
	name="screenshots"
	bind:value
	{processAssets}
	accept="image/*"
	pasteable
/>
```

### Ordering the assets (`ordered`)

By default assets keep their upload order. Opt in with `ordered` to let users reorder them
manually: each thumbnail gains **Move earlier** / **Move later** controls (revealed on
hover/focus) that shift the asset one position in the sequence. Buttons only, no drag — the
field's drag gesture is reserved for file drops — with full keyboard support and aria-live
announcements. The chosen order is serialized to `value`.

```svelte
<FieldAssets
	label="Gallery (ordered)"
	name="gallery"
	bind:value
	{processAssets}
	ordered
/>
```

### Lazy / auth-gated download (`onDownload`)

By default the preview's **Download** button fetches `asset.url.original` with a plain
unauthenticated request. When the bytes live behind an authenticated route (a Bearer
token, a signed request, …), or you'd rather fetch them **only on download-click** instead
of pre-resolving an object URL for every asset up front, pass `onDownload`. It receives the
full `FieldAsset` (including `_raw`, so you can recover your own model id) plus its index,
and replaces the default download entirely. It may be async — the button shows a busy state
until it settles, and a rejection is caught so a failed download never breaks the preview.

```svelte
<FieldAssets
	label="Attachments"
	name="attachments"
	bind:value
	{processAssets}
	onDownload={async (asset) => {
		const id = (asset._raw as { model_id: string }).model_id;
		const res = await fetch(`/todo/attachment/${id}`, {
			headers: { Authorization: `Bearer ${token}` },
		});
		const objUrl = URL.createObjectURL(await res.blob());
		const a = document.createElement("a");
		a.href = objUrl;
		a.download = asset.name || "download";
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(objUrl), 10_000);
	}}
/>
```

> With this, non-image attachments need **no** pre-fetched object URL at all — they render
> as a file icon and only fetch bytes when the user actually clicks Download.

---

## FieldSingleAsset

One asset — a profile picture, a logo, a cover image, a single contract PDF. `FieldAssets`
with `cardinality={1}` keeps the "many" interaction model (an add button that errors once
the limit is hit, delete only inside the lightbox, a grid of small tiles). This field is
built around a single tile instead:

- **The tile is the picker and the drop target.** Click it, drop onto the field, or (opt-in)
  paste — every source _replaces_ what is there. Two files at once are refused.
- **Remove inline**, with an **Undo** offered for `undoTtl` ms (the asset is only unlinked
  from `value`, never deleted anywhere, so undo is lossless). Focus returns to the tile. An
  async `onBeforeRemove` gets a busy state for its round trip (spinner on the Remove
  control, tile inert, second click ignored) — so it may be the real server-side delete.
- **Shape / fit / size presets**: `shape="circle"` for avatars, `shape="wide"` (16:9) for
  banners, `fit="contain"` for logos that must never be cropped; `size` is `sm` / `md` / `lg`
  (5 / 8 / 12rem tall) or any CSS length.
- **Optimistic preview + progress** — a spinner, or a ring driven by `onProgress` with
  `withOnProgress`.
- **Rollback on failure.** `value` is only rewritten when the upload _resolves_. A rejection
  keeps the previous asset, shows the error on the tile with **Retry** (same file) and
  **Discard**, and reports through `notifications` — unless `onUploadError` returns `false`
  because the page shows that failure its own way. X during an upload cancels it (a late
  resolution is ignored).
- **Client-side checks** before any bytes move: `accept` (also for drops and pastes),
  `maxSize`, a custom async `validateFile`, and a `transformFile` seam for downscaling a
  photo — or plugging in a cropper later.
- **Preview** (the `AssetsPreview` lightbox: zoom, download, delete) as a secondary action.
- `disabled` really disables (no drop, no paste, no remove — preview stays); without
  `processAsset` the field is display-only; `isLoading` renders a skeleton in the tile's
  shape.

```svelte
<script lang="ts">
	import { FieldSingleAsset, type FieldAsset } from "@marianmeres/stuic";

	let value = $state("");

	async function processAsset(
		asset: FieldAsset,
		{ file, onProgress }: { file: File; onProgress: (p: number) => void }
	): Promise<FieldAsset> {
		const body = new FormData();
		body.append("file", file);
		const res = await fetch("/api/avatar", { method: "POST", body });
		if (!res.ok) throw new Error(`Upload failed (${res.status})`);
		const stored = await res.json();
		return { id: stored.id, url: stored.url, name: file.name, type: file.type };
	}
</script>

<FieldSingleAsset
	bind:value
	name="avatar"
	label="Profile picture"
	shape="circle"
	accept="image/*"
	capture="user"
	maxSize={2 * 1024 * 1024}
	{processAsset}
	withOnProgress
	pasteable
	required
/>
```

### Value

`value` is the JSON of **one** `FieldAsset` object, or `""` when empty — not an array. It
changes only when a user action settles: an upload that resolved, a remove, an undo. The
form never sees a blob asset, and `onChange` fires exactly on those changes.

For another shape — e.g. a backend that stores every relation as a list — pass
`parseValue` / `serializeValue`:

```svelte
<FieldSingleAsset
	bind:value
	name="logo"
	parseValue={(s) => JSON.parse(s || "[]")[0] ?? null}
	serializeValue={(a) => JSON.stringify(a ? [a] : [])}
/>
```

### Upload

`processAsset(asset, { file, onProgress })` receives the optimistic asset (its `id` and
every `url` are one blob URL of the file; `meta.size` is the byte size) plus the `file`
itself — already run through `transformFile` — and `onProgress(0–100)`. Resolve with the
stored asset: it becomes `value` as is (keep the blob URL as `url.thumb` if you like — it is
revoked only when the field unmounts).

Checks run in this order and the first failure stops with a message (via `notifications`,
or `alert` without one):

one file only → `accept` → `onBeforeReplace` → `transformFile` → `maxSize` → `validateFile`
→ `processAsset`

### When the failure is yours to show (`onUploadError`)

Some rejections are not failures but product states — a 402 "plan limit reached" that the
page already renders as an upgrade panel. Without a hook the field would stack its generic
toast on top of that panel. `onUploadError(error, { asset, file })` gets the raw rejection
first; return `false` to skip the toast. The tile still shows the error with Retry / Discard
(the user may come back to it after upgrading), so the override is deliberately that narrow:

```svelte
<script lang="ts">
	let gated = $state<string | null>(null);
</script>

{#if gated}
	<UpgradeNotice message={gated} />
{/if}

<FieldSingleAsset
	...
	onUploadError={(e) => {
		if ((e as any)?.status === 402) {
			gated = (e as Error).message;
			return false; // handled above — no toast
		}
	}}
/>
```

### Removing the server copy too (`onBeforeRemove`)

By default a remove only unlinks the asset from `value` (hence the lossless Undo). When the
field owns a file that must go away on the server as well, do the `DELETE` inside
`onBeforeRemove` and resolve with whether it succeeded — the field clears `value` only then.
The round trip gets a busy state (spinner on the Remove control, `data-state="removing"`,
tile and controls inert, a second Remove ignored). Pair it with `undoTtl={0}`: restoring the
local value would lie about a file that is already gone.

```svelte
<FieldSingleAsset
	...
	undoTtl={0}
	onBeforeRemove={async (asset) => {
		const res = await fetch(`/api/logo/${asset.id}`, { method: "DELETE" });
		return res.ok;
	}}
/>
```

### Downscale or crop before upload (`transformFile`)

```svelte
<FieldSingleAsset ... transformFile={(file) => downscale(file, 512)} />
```

Return the file to upload, or `null` / `undefined` to cancel silently (the user closed your
cropper). `maxSize` and `validateFile` see the transformed file, so a 12 MP phone photo
downscaled on the client passes a 2 MB cap. A cropper is just a `transformFile` that opens
a dialog and resolves with the cropped file.

### Props

| Prop                                                       | Type                                                   | Default            | Description                                                             |
| ---------------------------------------------------------- | ------------------------------------------------------ | ------------------ | ----------------------------------------------------------------------- |
| `value`                                                    | `string`                                               | required, bindable | JSON of one `FieldAsset`, or `""`                                       |
| `name`                                                     | `string`                                               | required           | The hidden input's name                                                 |
| `processAsset`                                             | `(asset, { file, onProgress }) => Promise<FieldAsset>` | -                  | The upload. Without it the field is display-only                        |
| `withOnProgress`                                           | `boolean`                                              | `false`            | Progress ring instead of a spinner                                      |
| `onUploadError`                                            | `(error, { asset, file }) => void \| boolean`          | -                  | On a rejected upload, before the toast; `false` skips the toast         |
| `accept`                                                   | `string`                                               | -                  | HTML `accept` tokens (MIME, `image/*`, `.pdf`); applied to drops/pastes |
| `capture`                                                  | `"user" \| "environment"`                              | -                  | Passed to the file input: phones open the camera directly               |
| `maxSize`                                                  | `number`                                               | -                  | Max bytes, checked after `transformFile`                                |
| `validateFile`                                             | `(file) => string \| void \| Promise<...>`             | -                  | Non-empty string rejects with that message                              |
| `transformFile`                                            | `(file) => File \| null \| Promise<...>`               | -                  | Pre-upload hook; `null` cancels                                         |
| `onBeforeRemove`                                           | `(asset) => boolean \| Promise<boolean>`               | -                  | `false` keeps the asset; busy state while a promise settles             |
| `onBeforeReplace`                                          | `(current, file) => boolean \| Promise<boolean>`       | -                  | `false` keeps the current asset                                         |
| `undoTtl`                                                  | `number`                                               | `6000`             | ms the inline Undo stays after a remove; `0` disables                   |
| `pasteable`                                                | `boolean`                                              | `false`            | Accept Ctrl/Cmd-V (same routing as `FieldAssets`)                       |
| `shape`                                                    | `"square" \| "circle" \| "wide"`                       | `"square"`         | Tile shape                                                              |
| `fit`                                                      | `"cover" \| "contain"`                                 | `"cover"`          | How an image fills the tile                                             |
| `size`                                                     | `"sm" \| "md" \| "lg" \| string`                       | `"md"`             | Tile height: preset or CSS length                                       |
| `placeholder`                                              | `THC`                                                  | -                  | Empty-tile content (e.g. an `Avatar` with initials)                     |
| `noPreview`, `noDownload`                                  | `boolean`                                              | `false`            | Hide the Preview action / the lightbox's Download                       |
| `noFilename`                                               | `boolean`                                              | `false`            | Never show the asset's name (hash filenames); name-less wording instead |
| `onDownload`                                               | `(asset) => void \| Promise<void>`                     | -                  | Replaces the lightbox's default download (auth-gated bytes)             |
| `onChange`                                                 | `(asset \| null) => void`                              | -                  | After every user-driven change of `value`                               |
| `parseValue`, `serializeValue`                             | see Value                                              | JSON               | Custom `value` shape                                                    |
| `isLoading`                                                | `boolean`                                              | `false`            | Skeleton while the initial value is fetched                             |
| `notifications`                                            | `NotificationsStack`                                   | -                  | Where rejections and upload failures are reported (else `alert`)        |
| `t`                                                        | `TranslateFn`                                          | English            | See i18n                                                                |
| `classWrap`, `classPreview`, `classControls`, `classInput` | `string`                                               | -                  | Drop zone / tile / action buttons / hidden file input                   |

Plus the usual field props: `label`, `description`, `labelAfter`, `below`, `id`, `tabindex`,
`renderSize`, `required`, `disabled`, `validate`, `labelLeft*`, `style`, `class`, and the
shared `InputWrapClassProps`. The imperative API is the standard one — `validate()`,
`clearValidation()`, `getValidation()`, `focus()` (the tile), `scrollIntoView()` — plus
`openFilePicker()`.

### i18n

All UI texts go through `t`. English is built in; Slovak ships bundled and opt-in:

```svelte
<script>
	import {
		FieldSingleAsset,
		createFieldSingleAssetT,
		FIELD_SINGLE_ASSET_MESSAGES_SK,
	} from "@marianmeres/stuic";
	const t = createFieldSingleAssetT(FIELD_SINGLE_ASSET_MESSAGES_SK);
</script>

<FieldSingleAsset bind:value name="avatar" {processAsset} {t} />
```

`createFieldSingleAssetT(messages, fallbackMessages?)` falls back to
`FIELD_SINGLE_ASSET_MESSAGES_EN` for any key the catalog does not define. The catalog also
carries the keys of the embedded `AssetsPreview`, so one `t` serves both.

### Accessibility

- The field's `<label>` targets the tile button; the tile's accessible description says what
  pressing it does ("Choose a file" / "Replace x.jpg").
- Remove / Preview / Retry / Discard are real named buttons, revealed on hover or focus,
  always visible on touch, and on a failed upload.
- Uploading, uploaded, failed, removed and restored are announced through a polite live
  region; a remove or undo moves focus back to the tile.

### CSS Variables

| Variable                                              | Default                                                        | Description                                         |
| ----------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------- |
| `--stuic-field-single-asset-size-{sm,md,lg}`          | `5rem` / `8rem` / `12rem`                                      | Tile height per `size` preset                       |
| `--stuic-field-single-asset-size`                     | (unset)                                                        | Explicit tile height, wins over the preset          |
| `--stuic-field-single-asset-wide-ratio`               | `16 / 9`                                                       | Aspect ratio of `shape="wide"`                      |
| `--stuic-field-single-asset-preview-bg`               | `--stuic-color-muted`                                          | Tile background (visible behind `fit="contain"`)    |
| `--stuic-field-single-asset-preview-border`           | `--stuic-color-border`                                         | Tile border (dashed while empty)                    |
| `--stuic-field-single-asset-preview-border-hover`     | `--stuic-color-ring`                                           | Tile border on hover                                |
| `--stuic-field-single-asset-placeholder-text`         | `--stuic-color-muted-foreground`                               | Empty-tile icon color                               |
| `--stuic-field-single-asset-meta-text`                | `--stuic-color-muted-foreground`                               | The meta line / hint / undo line                    |
| `--stuic-field-single-asset-control-bg` / `-bg-hover` | `rgb(0 0 0 / 0.6)` / `0.8`                                     | Action buttons                                      |
| `--stuic-field-single-asset-control-text`             | `#fff`                                                         | Action button icon color                            |
| `--stuic-field-single-asset-overlay-bg`               | `rgb(0 0 0 / 0.4)`                                             | Progress overlay                                    |
| `--stuic-field-single-asset-error-color`              | `--stuic-input-accent-error`, else `--stuic-color-destructive` | Failed-upload border + overlay tint                 |
| `--stuic-field-single-asset-radius`                   | `--stuic-radius`                                               | Tile radius (usage-site fallback; `circle` ignores) |
| `--stuic-field-single-asset-control-radius`           | `--stuic-radius-button`                                        | Action button radius (usage-site fallback)          |
| `--stuic-field-single-asset-border-width`             | `--stuic-border-width`                                         | Tile border width (usage-site fallback)             |
| `--stuic-field-single-asset-transition`               | `--stuic-transition`                                           | Hover / reveal transitions (usage-site fallback)    |

---

## Date and date range fields

`FieldDate` picks one calendar date, `FieldDateRange` an inclusive `start` … `end` pair.
Both wrap the [`Calendar`](../Calendar/README.md) component in the standard field
scaffolding (label, description, validation, sizes, the shared class props, the
imperative API) and come in two presentations:

- **dialog** (default) — a trigger button shows the formatted value (or a placeholder)
  and opens the calendar in a native `<dialog>`; a pick closes it (`closeOnSelect`), a
  trailing × clears. Focus moves into the grid on open and back to the trigger on close.
  On phones the dialog is a centered card with 44px day targets.
- **embedded** — the calendar sits inline inside the field card, no trigger, no dialog;
  "Clear" moves into the calendar's footer.

Values are ISO `YYYY-MM-DD` strings (`null` = empty). The `name` (`nameStart` /
`nameEnd` for the range) goes on **hidden inputs** carrying those ISO values, so a
`<form>` always submits `2026-09-02` no matter how the date is displayed — `locale`,
`formatOptions` and `format` only shape the trigger text.

```svelte
<script lang="ts">
	import { FieldDate, FieldDateRange, todayIso } from "@marianmeres/stuic";

	let delivery = $state<string | null>(null);
	let from = $state<string | null>(null);
	let to = $state<string | null>(null);
	let dob = $state<string | null>(null);
</script>

<FieldDate
	bind:value={delivery}
	label="Delivery date"
	name="delivery"
	min={todayIso()}
	required
/>

<FieldDateRange
	bind:start={from}
	bind:end={to}
	label="Stay"
	nameStart="from"
	nameEnd="to"
/>

<!-- at most 31 days: the picker stops offering days further from the first pick -->
<FieldDateRange bind:start={from} bind:end={to} label="Report period" maxDays={31} />

<!-- inline, with a dropdown caption to reach far-away years -->
<FieldDate
	bind:value={dob}
	label="Date of birth"
	name="dob"
	embedded
	captionLayout="dropdown"
	yearRange={[1920, 2026]}
	max={todayIso()}
/>
```

### Props

Field-specific:

| Prop            | `FieldDate`        | `FieldDateRange`                        | Description                                                  |
| --------------- | ------------------ | --------------------------------------- | ------------------------------------------------------------ |
| value           | `value` (bindable) | `start`, `end` (bindable)               | ISO `YYYY-MM-DD` or `null`                                   |
| form name       | `name`             | `nameStart`, `nameEnd`                  | Names of the hidden input(s)                                 |
| `onChange`      | `(value) => void`  | `({ start, end }) => void`              | After a pick / clear through the UI (not on external writes) |
| `format`        | `(iso) => string`  | `(start, end) => string`                | Custom trigger text (wins over `formatOptions`)              |
| `months`        | default `1`        | default `2` (collapses to 1 below `md`) | Months side by side in the calendar                          |
| `closeOnSelect` | close after a pick | close once the range is complete        | Default `true`; `false` keeps the dialog open + adds "Done"  |
| `maxDays`       | -                  | `number`                                | Longest range in days, both ends counted. Unset = no limit   |

Shared:

| Prop            | Type                         | Default                   | Description                                                                                           |
| --------------- | ---------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| `embedded`      | `boolean`                    | `false`                   | Inline calendar instead of trigger + dialog                                                           |
| `placeholder`   | `string`                     | `t("placeholder_…")`      | Trigger text while empty                                                                              |
| `clearable`     | `boolean`                    | `true`                    | The trailing × (dialog) / the footer "Clear" (embedded)                                               |
| `locale`        | `string`                     | browser                   | BCP 47 locale of the trigger text and the calendar's day / month names                                |
| `formatOptions` | `Intl.DateTimeFormatOptions` | `{ dateStyle: "medium" }` | Trigger text format                                                                                   |
| `calendarProps` | `Partial<CalendarProps>`     | -                         | Anything else for the inner `Calendar` (class hooks, `view`, …), applied last                         |
| `validate`      | `boolean \| ValidateOptions` | enabled                   | `false` disables the built-in guard; an object is merged with it (your validator runs after it)       |
| `classInput`    | `string`                     | -                         | Trigger button classes                                                                                |
| `classDialog`   | `string`                     | -                         | Dialog card classes                                                                                   |
| `noScrollLock`  | `boolean`                    | `false`                   | Don't lock body scroll while the dialog is open                                                       |
| `t`             | `TranslateFn`                | English                   | i18n — see the [Calendar README](../Calendar/README.md#i18n) (Slovak bundled: `CALENDAR_MESSAGES_SK`) |
| `input`         | `HTMLInputElement`           | -                         | The (first) hidden input (bindable)                                                                   |

Forwarded to the calendar unchanged (see its README): `min`, `max`, `isDateDisabled`,
`weekStartsOn`, `weekendDays`, `zone`, `captionLayout`, `yearRange`, `showWeekNumbers`,
`showOutsideDays`, `fixedWeeks`, `showToday`, `renderDay`. Plus the usual field props:
`label`, `description`, `labelAfter`, `below`, `id`, `tabindex`, `renderSize`,
`required`, `disabled`, `labelLeft*`, `style`, and the shared `InputWrapClassProps`.

### Validation

A hidden input is barred from native constraint validation, so both fields enforce
everything in their own validator (default-on, like the other hidden-input fields):
`required`, a valid ISO date, `min` / `max`, `isDateDisabled` — and the range field
rejects a half range (a start without an end) **whether or not** it is `required`. The
messages go through `t` and format the bound with the field's own display format
("Date must be on or after Feb 5, 2026."). A consumer `customValidator` runs after the
guard passes.

`maxDays` on the range field caps the range's length, in whole days with both ends
counted (so `GANTT_MAX_COLUMNS` can be passed straight through for a day chart). It
works in two places. The calendar, once the first end is picked, disables the days that
would make the range longer, so the picker cannot produce one. The validator refuses a
longer range that got into `start` / `end` some other way (a URL, a restored form) with
`range_too_long`. The range is never shortened for the user. Pass it as the field's own
prop: through `calendarProps` it would reach the calendar but not the validator.

Loose input is tolerated on the way in: `"2026-09-02T10:00:00Z"` or a `Date` are reduced
to their calendar date (the date portion **as written**, never shifted through a zone).
Unparseable input is displayed as empty but submitted as-is, so the validator flags it
instead of silently posting an empty value.

### Methods

Accessed via a `bind:this` reference — the imperative validate API (`validate()`,
`clearValidation()`, `getValidation()`, `focus()`, `scrollIntoView()`) plus `open()` /
`close()` for the dialog (no-ops when `embedded`).

### CSS Variables

The calendar inside is styled by the `--stuic-calendar-*` tokens (see its README); the
field shell adds:

| Variable                              | Default                          | Description                          |
| ------------------------------------- | -------------------------------- | ------------------------------------ |
| `--stuic-field-date-icon-text`        | `--stuic-color-muted-foreground` | Trigger calendar icon color          |
| `--stuic-field-date-placeholder-text` | `--stuic-input-placeholder`      | Trigger placeholder color            |
| `--stuic-field-date-embedded-padding` | `0.5rem`                         | Padding around the embedded calendar |
| `--stuic-field-date-dialog-padding`   | `1rem`                           | Dialog card padding                  |
| `--stuic-field-date-dialog-radius`    | `--stuic-radius-container`       | Dialog card radius                   |
| `--stuic-field-date-dialog-shadow`    | `--stuic-shadow-dialog`          | Dialog card shadow                   |

The trigger follows the `--stuic-input-*` size tokens (`renderSize`), the dialog card the
`--stuic-modal-dialog-bg` / `-text` tokens.

## FieldTable

A form control whose value is **a list of records with a fixed, typed set of columns** —
a bill of materials, a price list, opening hours, contacts. Each row is a line of typed
inputs; the bound `value` is a live array of plain row objects, no string round trip:

```ts
[
	{ part: "M6 bolt", qty: 12, material: "steel", rohs: true, since: "2026-01-15" },
	{ part: "Washer", qty: 24, material: "brass", rohs: false, since: "" },
];
```

It follows the hidden-input `Field*` contract (like `FieldKeyValues` and `FieldsBuilder`):
one `<input type="hidden" name>` carries `JSON.stringify(value)`, every inner control is
nameless, and `required` plus the per-cell rules are enforced by the component's own
validator. Columns are declared by data:

```svelte
<script lang="ts">
	import {
		FieldTable,
		type FieldTableColumn,
		type FieldTableRow,
	} from "@marianmeres/stuic";

	const columns: FieldTableColumn[] = [
		{ key: "part", type: "text", label: "Part", maxLength: 60 },
		{ key: "qty", type: "number", label: "Qty", unit: "pcs" },
		{
			key: "material",
			type: "select",
			label: "Material",
			options: [
				{ value: "steel", label: "Steel" },
				{ value: "brass", label: "Brass" },
			],
		},
		{ key: "rohs", type: "checkbox", label: "RoHS" },
		{ key: "since", type: "date", label: "Since" },
		{ key: "sheet", type: "url", label: "Datasheet" },
	];

	let bom = $state<FieldTableRow[]>([]);
</script>

<FieldTable
	bind:value={bom}
	name="bom"
	label="Bill of materials"
	{columns}
	maxRows={100}
/>
```

### Column shape

```ts
type FieldTableCellType =
	"text" | "number" | "select" | "checkbox" | "date" | "url" | "country";

interface FieldTableColumn {
	key: string; // the row-object key this cell reads and writes
	type: FieldTableCellType | (string & {}); // a built-in type, or anything for `cell`
	label: MaybeLocalized; // resolved through `tr()` with `displayLanguage`
	options?: { value: string; label: MaybeLocalized }[]; // `select`
	unit?: string; // `number`: shown in the header ("Qty (pcs)") and after the input
	placeholder?: MaybeLocalized;
	maxLength?: number; // `text` / `url`: the input's maxlength, re-checked by validation
	countryList?: string[]; // `country`: ISO alpha-2 codes to offer (default: all)
	preferredCountries?: string[]; // `country`: pinned at the top of the list
	countryNames?: Record<string, string>; // `country`: display-name overrides by ISO code
	flags?: boolean; // `country`: flag emoji in the list (default true)
	validate?: (value: unknown, row: Record<string, unknown>) => string | undefined | void;
}
```

The cells are the same typed controls `FieldStruct` renders for a single record — one
shared implementation, so a column and a struct field with the same `type` behave
identically.

### The built-in cells

| type       | Control                                          | Writes                                                 | Blank   | A stored value that does not fit                                              |
| ---------- | ------------------------------------------------ | ------------------------------------------------------ | ------- | ----------------------------------------------------------------------------- |
| `text`     | `<input type="text">` (+ `maxlength`)            | string; trimmed on commit (`change`), not while typing | `""`    | over `maxLength` → `err_maxlength`                                            |
| `number`   | `<input type="text" inputmode="decimal">` + unit | `number`                                               | `null`  | unparseable text is **kept as typed** and flagged `err_number`                |
| `select`   | `<select>` with a blank first entry              | the option value                                       | `""`    | shown as its own entry, round-trips, flagged `err_select_unknown`             |
| `checkbox` | `<input type="checkbox">`                        | boolean                                                | `false` | checked iff `=== true`; rewritten only when toggled                           |
| `date`     | `<input type="date">`                            | `YYYY-MM-DD`                                           | `""`    | input shows empty, value untouched until a date is picked, flagged `err_date` |
| `url`      | `<input type="text" inputmode="url">`            | string; trimmed on commit                              | `""`    | not an absolute `http:` / `https:` URL → `err_url`                            |
| `country`  | `FieldCountry` (searchable list)                 | the ISO alpha-2 code, e.g. `SK`                        | `""`    | an unknown code shows the placeholder, round-trips, flagged `err_country`     |

Why no `type="number"` / `type="url"`: a number input defaults to `step=1`, so a decimal
fails **native** constraint validation and the browser refuses the whole form's submit —
silently, when the bubble belongs to a control the user cannot see. A url input accepts
`mailto:` while refusing a bare domain, which matches nobody's rule. Both stay text
inputs (with the numeric / url keypad) and are validated by the component.

**Number parsing is locale-aware and never guesses.** Whitespace (incl. NBSP) is
stripped, so `1 000` gives `1000`; `.` is always the decimal separator; `,` is one only
when `locale` uses it (`Intl.NumberFormat(locale)`), so `4,2` under `sk` is `4.2` and
under `en` an error — never silently read as grouping. Display uses the locale's decimal
separator without grouping, so a Slovak user sees `4,2`. While a cell is being typed in,
the input shows exactly the typed text; blur re-formats it. The two helpers,
`parseCellNumber(raw, locale)` and `formatCellNumber(n, locale)`, are exported.

**`country` names follow `locale`** (`"sk"` or `"sk-SK"` both resolve to the Slovak
names of `@marianmeres/countries`; register the locale at startup to avoid a one-frame
English flash, as the `FieldCountry` docs describe). A chosen country cannot be cleared
from the list; clear the cell by reassigning the value.

**Unknown types** render through the `cell` snippet, which receives
`{ column, row, rowIndex, value, setValue, id, disabled, invalid, describedby }` — put
`id` on your control so the row's `<label for>` reaches it. Without the snippet the cell
shows the raw value read-only and round-trips it.

```svelte
{#snippet cell(ctx)}
	{#if ctx.column.type === "color"}
		<input
			type="color"
			id={ctx.id}
			value={ctx.value}
			oninput={(e) => ctx.setValue(e.currentTarget.value)}
		/>
	{/if}
{/snippet}

<FieldTable bind:value name="items" {columns} {cell} />
```

### Value semantics

- **Row objects never gain a key the component invented.** Row identity lives in an
  internal index-aligned list, so a backend with `additionalProperties: false` on the row
  never sees a stray id.
- **Keys not in `columns` are preserved, untouched and unrendered.** The library never
  silently drops data; a consumer whose backend is closed prunes at its save boundary.
- **"Add row"** inserts `newRow?.()`, or else one empty value per column (`""` / `null` /
  `false` as in the table), and focuses the new row's first cell.
- **A loaded row missing a cell** renders that control empty and writes nothing until the
  cell is edited.
- **Change → emit.** `value` is replaced by a JSON copy of the rows, then `onChange`
  fires, then a bubbling `change` on the hidden input. **External reassignment** is
  detected by a JSON comparison and rebuilds the rows.
- **A non-array `value`** (`""`, `null`, `undefined`) renders as zero rows and is not
  rewritten on mount — a mount never dirties the host form. The first edit emits an array.
- **A non-object entry** renders as a degraded read-only row (`unknown_row_warning`). It
  can be moved and removed, is never edited, and round-trips.
- **Duplicate column keys**: the first occurrence wins, later ones are skipped with a
  `console.warn`. **An empty column label** falls back to the key.

### Layout

One DOM for both modes — a real `<table>` — restyled by CSS. `layout="auto"` (default)
switches on the **component's own width** through a container query, not the viewport's:
a 480px table inside a side panel of a 1440px window stacks. `tableFrom` picks the
threshold on a fixed scale (`sm` 32rem, `md` 40rem (default), `lg` 48rem, `xl` 56rem);
`layout="table"` / `"stacked"` are static.

- **table**: `<th scope="col">` headings (with the unit), one row per record, an actions
  cell (move up / down, remove). Each cell type has a `min-width` token; the table
  scrolls horizontally inside its own wrapper instead of squashing inputs.
- **stacked**: each row is a card titled "Row N" with the actions on top, each cell a
  label + control line.

Every cell carries a real `<label for>` in both modes — "Qty (pcs), row 3" — visually
hidden in table mode (the heading is visible there), visible and clickable in stacked
mode. Crossing the breakpoint keeps focus and caret, because nothing remounts.

### Validation and the host `validate()` rule

The validator runs, in order: `required` with zero rows (`err_rows_required`), `maxRows`
exceeded (`err_max_rows` — a seeded list above the cap is an error, never truncated),
the first invalid cell in row-major order (`err_cell`: "Row 3, Qty: not a number" —
built-in rule, then `column.maxLength`, then `column.validate`), then your
`validate.customValidator`. Each invalid cell is `aria-invalid` with its message inline
once `validate()` has run or once that cell was blurred; `validate()` scrolls to and
focuses the first offender.

No cell control carries `required`, `pattern`, `min` / `max` or a validating `type`, so
a cell scrolled out of view can never make the browser refuse a submit without a
message. The flip side — the rule for every hidden-input `Field*` — is that **a host that
submits natively must call `validate()`** (or use `use:onSubmitValidityCheck`) before
saving.

### Props

| Prop                       | Type                               | Default            | Description                                                       |
| -------------------------- | ---------------------------------- | ------------------ | ----------------------------------------------------------------- |
| `value`                    | `FieldTableRow[]`                  | required, bindable | The rows                                                          |
| `name`                     | `string`                           | required           | The hidden input's name                                           |
| `columns`                  | `FieldTableColumn[]`               | required           | One entry per cell, in order                                      |
| `maxRows`                  | `number`                           | -                  | Cap; shows an `n / max` counter                                   |
| `required`                 | `boolean`                          | `false`            | At least one row                                                  |
| `displayLanguage`          | `string \| string[]`               | -                  | `tr()` fallback chain for column / option labels                  |
| `locale`                   | `string`                           | browser            | Decimal separator of number cells                                 |
| `layout`                   | `"auto" \| "table" \| "stacked"`   | `"auto"`           | See Layout                                                        |
| `tableFrom`                | `"sm" \| "md" \| "lg" \| "xl"`     | `"md"`             | Container width at which `auto` renders the table                 |
| `reorderable`              | `boolean`                          | `true`             | Move up / down buttons                                            |
| `newRow`                   | `() => FieldTableRow`              | per-column empties | What "Add row" inserts                                            |
| `cell`                     | `Snippet<[FieldTableCellContext]>` | -                  | Renders columns whose `type` is not built in                      |
| `addLabel`, `emptyMessage` | `string`                           | `t(...)`           | Text overrides                                                    |
| `onChange`                 | `(value: FieldTableRow[]) => void` | -                  | After every change                                                |
| `t`                        | `TranslateFn`                      | English            | See i18n                                                          |
| `renderSize`               | `"sm" \| "md" \| "lg"`             | `"sm"`             | Control size (the cells follow the `--stuic-input-*` size tokens) |

Plus the usual field props: `label`, `description`, `labelAfter`, `below`, `id`,
`tabindex`, `disabled`, `validate`, `labelLeft*`, `style`, `class`, and the shared
`InputWrapClassProps`. The imperative API is the standard one: `validate()`,
`clearValidation()`, `getValidation()`, `focus()` (first cell, or "Add row"),
`scrollIntoView()`.

### i18n

All UI texts go through `t`. English is built in; Slovak ships bundled and opt-in
(importing it is what pulls it into your bundle):

```svelte
<script>
	import {
		FieldTable,
		createFieldTableT,
		FIELD_TABLE_MESSAGES_SK,
	} from "@marianmeres/stuic";
	const t = createFieldTableT(FIELD_TABLE_MESSAGES_SK);
</script>

<FieldTable bind:value name="items" {columns} displayLanguage="sk" locale="sk" {t} />
```

`createFieldTableT(messages, fallbackMessages?)` falls back to `FIELD_TABLE_MESSAGES_EN`
for any key the catalog does not define, so a partial catalog is fine and a raw key is
never rendered. Column and option labels are consumer data: pass them as
`{ en: "...", sk: "..." }` records and set `displayLanguage`.

### Accessibility

- Every cell has an accessible name of the form "Column, row N", in both layouts.
- The actions are real buttons ("Move row 3 up", "Remove row 3"); a move keeps focus on
  the moved row's button, a remove focuses the row now at that index (else the previous
  one, else "Add row"); add, move and remove are announced through a polite live region.
- "Enter" in a cell submits the host form, like any `FieldInput` in it — there is no
  "Enter adds a row".

### CSS Variables

Cell controls reuse the `--stuic-input-*` colour and size tokens, so a themed `FieldInput`
and a themed cell look alike. The table adds:

| Variable                                                                     | Default                                                                            | Description                               |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------- |
| `--stuic-field-table-border-color`                                           | `--stuic-color-border`                                                             | Stacked card border                       |
| `--stuic-field-table-header-bg`                                              | `--stuic-color-muted`                                                              | `<th>` background                         |
| `--stuic-field-table-header-text`                                            | `--stuic-color-muted-foreground`                                                   | `<th>` and stacked cell-label color       |
| `--stuic-field-table-row-divider-color`                                      | `--stuic-color-border`                                                             | Line between rows / under a card's title  |
| `--stuic-field-table-cell-padding-x` / `-y`                                  | `0.375rem` / `0.25rem`                                                             | Cell padding in table mode                |
| `--stuic-field-table-card-bg`                                                | `transparent`                                                                      | Stacked card background                   |
| `--stuic-field-table-card-gap`                                               | `0.5rem`                                                                           | Gap between stacked cards                 |
| `--stuic-field-table-card-radius`                                            | `--stuic-radius`                                                                   | Stacked card radius (usage-site fallback) |
| `--stuic-field-table-invalid-color`                                          | not declared: falls back to `--stuic-input-accent-error` and its per-role defaults | Invalid cell border + inline message      |
| `--stuic-field-table-unit-text`                                              | `--stuic-color-muted-foreground`                                                   | The unit suffix                           |
| `--stuic-field-table-col-min-{text,number,select,checkbox,date,url,country}` | `10 / 6 / 8 / 3 / 9.5 / 12 / 10rem`                                                | Minimum cell width per type in table mode |

## FieldStruct

A form control whose value is **one plain object with a fixed, typed set of keys** — an
address, a venue, a set of dimensions, a contact block. Each key is a labelled, typed
input; the bound `value` is a live plain object, no string round trip. It is the
**one-record, vertical sibling of `FieldTable`**: the same "fields declared by data" idea,
the same built-in cells (one shared implementation), the same `cell` escape hatch, the
same hidden-input `Field*` contract and validation rule.

```svelte
<script lang="ts">
	import { FieldStruct, type FieldStructField } from "@marianmeres/stuic";

	const fields: FieldStructField[] = [
		{ key: "street", type: "text", label: { en: "Street", sk: "Ulica" }, required: true },
		{ key: "zip", type: "text", label: { en: "ZIP", sk: "PSČ" }, maxLength: 10 },
		{ key: "city", type: "text", label: { en: "City", sk: "Mesto" } },
		{ key: "country", type: "country", label: { en: "Country", sk: "Krajina" } },
	];

	let address = $state<Record<string, unknown>>({});
</script>

<FieldStruct
	bind:value={address}
	name="address"
	label="Adresa"
	{fields}
	displayLanguage="sk"
/>
```

An address is a _declaration_, not a component — there is no `FieldAddress`.

### Which object field when

| The value is…                             | Component        |
| ----------------------------------------- | ---------------- |
| free keys the user names, any JSON values | `FieldKeyValues` |
| fixed keys, one record                    | `FieldStruct`    |
| fixed columns, many records               | `FieldTable`     |
| anything, edited raw                      | `FieldObject`    |

The component knows nothing about JSON Schema. Compiling a schema's `properties` block
into a `fields` declaration is the consumer's job.

### Field shape

```ts
type FieldStructCellType =
	"text" | "number" | "select" | "checkbox" | "date" | "url" | "country";

interface FieldStructField {
	key: string; // the record key this field reads and writes
	type: FieldStructCellType | (string & {}); // a built-in type, or anything for `cell`
	label: MaybeLocalized; // resolved through `tr()` with `displayLanguage`
	description?: MaybeLocalized; // a hint line under the control (`aria-describedby`)
	placeholder?: MaybeLocalized;
	required?: boolean; // this field must be non-blank
	options?: { value: string; label: MaybeLocalized }[]; // `select`
	unit?: string; // `number`: shown after the input (and in the accessible name)
	maxLength?: number; // `text` / `url`: the input's maxlength, re-checked by validation
	countryList?: string[]; // `country`: ISO alpha-2 codes to offer (default: all)
	preferredCountries?: string[]; // `country`: pinned at the top of the list
	countryNames?: Record<string, string>; // `country`: display-name overrides by ISO code
	flags?: boolean; // `country`: flag emoji (default true)
	validate?: (
		value: unknown,
		record: Record<string, unknown>
	) => string | undefined | void;
}
```

### The built-in fields

The same controls as [`FieldTable`'s cells](#the-built-in-cells) — same inputs, same
locale-aware number parsing, same "a stored value that does not fit is kept and flagged"
rule. What differs is the **blank** value:

| type       | Writes                          | When cleared                      |
| ---------- | ------------------------------- | --------------------------------- |
| `text`     | string, trimmed on commit       | the key is **removed**            |
| `number`   | `number`                        | the key is removed                |
| `select`   | the option value                | the key is removed                |
| `checkbox` | boolean                         | `false` (a checkbox has no blank) |
| `date`     | `YYYY-MM-DD`                    | the key is removed                |
| `url`      | string                          | the key is removed                |
| `country`  | the ISO alpha-2 code, e.g. `SK` | (cannot be cleared from the list) |

A `checkbox` field renders its box beside its label; every other field stacks the label
above the control, one field per line.

**Unknown types** render through the `cell` snippet, which receives
`{ field, record, value, setValue, id, disabled, invalid, describedby }` — put `id` on
your control so the field's `<label for>` reaches it. Without the snippet the field shows
the raw value read-only and round-trips it.

### Value semantics

- **The record never gains a key the component invented.** Blank is absence: an untouched
  or emptied struct is `{}`, never four empty strings, so a backend with
  `additionalProperties: false` and no `required` is happy. The one caveat: the struct is
  a **whole-value replacement**. A PATCH-merge backend reads a missing key as "unchanged",
  so there clearing a loaded street would not clear it — prune or null at your save
  boundary if that is your API.
- **Keys not in `fields` are preserved, untouched and unrendered.** The library never
  silently drops data.
- **A loaded record missing a field** renders that control empty and writes nothing until
  the field is edited.
- **Change → emit.** `value` is replaced by a JSON copy of the record, then `onChange`
  fires, then a bubbling `change` on the hidden input. **External reassignment** is
  detected by a JSON comparison and rebuilds the record.
- **A non-object `value`** (`""`, `null`, `undefined`) renders every field empty and is not
  rewritten on mount — a mount never dirties the host form. The first edit emits an object.
- **Duplicate field keys**: the first occurrence wins, later ones are skipped with a
  `console.warn`. **An empty field label** falls back to the key.

### Read-only

`readonly` renders the record as a [`DescriptionList`](../DescriptionList/README.md)
inside the field's box (with the readonly surface tokens): the localized field label as
the term, the formatted value as the details — numbers through `formatCellNumber` with
the unit (`4,5 pcs` under `sk`), `select` as the option's label, `checkbox` as `t("yes")`
/ `t("no")`, `country` as the flag and the localized country name, `url` as a link,
blank as a dash. No inputs, no edit affordance; the hidden input still posts the value
and `validate()` still runs. It never shows a key where a label exists. `disabled` keeps
its usual meaning (faded, inputs present).

### Validation and the host `validate()` rule

The validator runs, in order: **each field in declaration order** (its `required`, then
the built-in rule for its type, then `maxLength`, then `field.validate`), then the
component-level `required` (every field blank → `err_struct_required`), then your
`validate.customValidator`. The summary reads "Street is required" or
"ZIP: too long (max 10 characters)"; each invalid field is `aria-invalid` with its
message inline once `validate()` has run or once that field was blurred; `validate()`
scrolls to and focuses the first offender. A per-field `required` message always wins
over the component-level one, which is reachable only when no field is required on its
own.

No control carries `required`, `pattern`, `min` / `max` or a validating `type`, so a
control scrolled out of view can never make the browser refuse a submit without a
message. The flip side — the rule for every hidden-input `Field*` — is that **a host that
submits natively must call `validate()`** (or use `use:onSubmitValidityCheck`) before
saving.

### Props

| Prop              | Type                                       | Default            | Description                                                            |
| ----------------- | ------------------------------------------ | ------------------ | ---------------------------------------------------------------------- |
| `value`           | `Record<string, unknown>`                  | required, bindable | The record                                                             |
| `name`            | `string`                                   | required           | The hidden input's name                                                |
| `fields`          | `FieldStructField[]`                       | required           | One entry per field, in order                                          |
| `required`        | `boolean`                                  | `false`            | At least one field is non-blank (per-field `required` is on the field) |
| `readonly`        | `boolean`                                  | `false`            | Description-list rendering, no inputs                                  |
| `displayLanguage` | `string \| string[]`                       | -                  | `tr()` fallback chain for field / option / hint texts                  |
| `locale`          | `string`                                   | browser            | Decimal separator of number fields; language of country names          |
| `cell`            | `Snippet<[FieldStructCellContext]>`        | -                  | Renders fields whose `type` is not built in                            |
| `onChange`        | `(value: Record<string, unknown>) => void` | -                  | After every change                                                     |
| `t`               | `TranslateFn`                              | English            | See i18n                                                               |
| `renderSize`      | `"sm" \| "md" \| "lg"`                     | `"md"`             | Control size (the fields follow the `--stuic-input-*` size tokens)     |

Plus the usual field props: `label`, `description`, `labelAfter`, `below`, `id`,
`tabindex`, `disabled`, `validate`, `labelLeft*`, `style`, `class`, and the shared
`InputWrapClassProps`. The imperative API is the standard one: `validate()`,
`clearValidation()`, `getValidation()`, `focus()` (first control), `scrollIntoView()`.

### i18n

All UI texts go through `t`. English is built in; Slovak ships bundled and opt-in:

```svelte
<script>
	import {
		FieldStruct,
		createFieldStructT,
		FIELD_STRUCT_MESSAGES_SK,
	} from "@marianmeres/stuic";
	const t = createFieldStructT(FIELD_STRUCT_MESSAGES_SK);
</script>

<FieldStruct bind:value name="address" {fields} displayLanguage="sk" locale="sk" {t} />
```

`createFieldStructT(messages, fallbackMessages?)` falls back to `FIELD_STRUCT_MESSAGES_EN`
for any key the catalog does not define. The per-type rules (`err_number`, `err_url`,
`err_date`, `err_select_unknown`, `err_maxlength`, `err_country`) share `FieldTable`'s
wording; the struct adds `err_required` (inline), `err_field_required` and `err_field`
(the summary), `err_struct_required`, and `yes` / `no` for the read-only checkbox. Field,
option and hint texts are consumer data: pass them as `{ en: "...", sk: "..." }` records
and set `displayLanguage`.

### Accessibility

- Every control has a visible `<label for>`; a number field's unit is part of the
  accessible name ("Qty (pcs)"); a `description` is an `aria-describedby` hint, and an
  invalid field's message id joins it.
- Enter in a control submits the host form, like any `FieldInput` in it.
- Labels, hints, values and messages are `text-sm` or larger.

### CSS Variables

Controls reuse the `--stuic-input-*` colour and size tokens, so a themed `FieldInput` and a
struct field look alike. The struct adds:

| Variable                             | Default                                                                            | Description                             |
| ------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------- |
| `--stuic-field-struct-gap`           | `1rem`                                                                             | Gap between fields                      |
| `--stuic-field-struct-padding`       | `0.75rem`                                                                          | Padding inside the box                  |
| `--stuic-field-struct-label-text`    | `--stuic-color-foreground`                                                         | Per-field label color                   |
| `--stuic-field-struct-hint-text`     | `--stuic-color-muted-foreground`                                                   | The `description` hint line             |
| `--stuic-field-struct-invalid-color` | not declared: falls back to `--stuic-input-accent-error` and its per-role defaults | Invalid control border + inline message |
| `--stuic-field-struct-unit-text`     | `--stuic-color-muted-foreground`                                                   | The unit suffix                         |

The read-only box uses `--stuic-input-bg-readonly` / `--stuic-input-border-readonly`
(see _Readonly Tokens_ above).

## Honeypot & TimeTrap (anti-bot primitives)

Two small, **client-side, server-less** primitives for cheap spam mitigation. They produce **signals** — they do not block anything. Read the signal, then enforce on your server (the only place enforcement is trustworthy). Both are reusable on any form; [`ContactUsForm`](../ContactUsForm/README.md) composes them by default.

> These stop a large share of commodity drive-by spam (no UX friction, no external dependency, no privacy/GDPR concern). They do **not** stop a targeted or headless-browser bot — for that you still want a real challenge (Cloudflare Turnstile / hCaptcha) verified server-side.

### `Honeypot`

A visually-hidden, `aria-hidden`, off-screen text input that real users and assistive tech never reach, but naive bots fill. A non-empty value is a strong bot signal. The hiding styles are applied **inline** so the trap stays hidden even without the library stylesheet. The input uses `autocomplete="new-password"` (the value browsers actually honor as do-not-autofill — `autocomplete="off"` is ignored on text fields) so browser/profile autofill won't write into the trap and flag a real user.

```svelte
<script lang="ts">
	import { Honeypot } from "@marianmeres/stuic";

	let trap = $state("");
	// On submit: if trap.trim() !== "" treat as a bot (server-side).
</script>

<form onsubmit={...}>
	<!-- ...your real fields... -->
	<Honeypot bind:value={trap} />
</form>
```

| Prop                 | Type          | Default                    | Description                                                                                               |
| -------------------- | ------------- | -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `value`              | `string`      | `""`                       | Trap value (bindable). Non-empty ⇒ likely a bot.                                                          |
| `name`               | `string`      | `"link"`                   | Field name. Default avoids autofill tokens (`url`/`name`/`email`/…). Pick one your real form doesn't use. |
| `label`              | `string`      | `"Leave this field empty"` | Screen-reader fallback (wrapper is `aria-hidden`).                                                        |
| `el` / `input`       | `HTMLElement` | -                          | Bindable wrapper / input refs.                                                                            |
| `unstyled` / `class` | -             | -                          | Drop / extend the `stuic-honeypot` class (hiding is always applied).                                      |

**Method:** `isFilled(): boolean` (via `bind:this`).

> **Naming caveat:** keep the field name tempting to bots but **not** a token browser autofill recognizes. Names like `url`/`website`/`email`/`name`/`phone`/`address` get autofilled into the off-screen trap from the user's saved profile, producing false positives. The default `"link"` and `autocomplete="new-password"` avoid this.

### `TimeTrap`

Records form mount time and flags submits that arrive faster than `minMs`. Renders a single hidden timestamp input (handy for native form POSTs) and exposes reactive `isTooFast` / `elapsedMs` bindings plus a `check()` snapshot for exact submit-time reads.

```svelte
<script lang="ts">
	import { TimeTrap } from "@marianmeres/stuic";

	let tooFast = $state(true);
	let trap = $state<TimeTrap>();
	// On submit: const { elapsedMs, isTooFast } = trap.check();
</script>

<TimeTrap bind:this={trap} bind:isTooFast={tooFast} minMs={2000} />
```

| Prop        | Type      | Default | Description                                                     |
| ----------- | --------- | ------- | --------------------------------------------------------------- |
| `minMs`     | `number`  | `2000`  | Minimum plausible human fill time (ms).                         |
| `enabled`   | `boolean` | `true`  | When false, `isTooFast` stays `false` and no timer runs.        |
| `isTooFast` | `boolean` | `true`  | Bindable, reactive; `true` until `minMs` elapses.               |
| `elapsedMs` | `number`  | `0`     | Bindable; updated on the flip and on `check()`.                 |
| `startedAt` | `number`  | -       | Bindable; epoch ms captured at mount; also in the hidden input. |
| `name`      | `string`  | `"_ts"` | Name of the rendered hidden timestamp input.                    |

**Methods:** `check(): { elapsedMs, isTooFast, startedAt }`, `reset()` (via `bind:this`).

> The timestamp is a client clock and is **not** tamper-proof. Treat `isTooFast` as a heuristic and pair it with real server-side rate limiting.
