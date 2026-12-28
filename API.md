# API

Complete API reference for `@marianmeres/stuic`.

---

## Components

All components support these universal props:

| Prop       | Type          | Default     | Description                                   |
| ---------- | ------------- | ----------- | --------------------------------------------- |
| `unstyled` | `boolean`     | `false`     | Skip all default styling                      |
| `class`    | `string`      | `undefined` | Additional CSS classes (merged via `twMerge`) |
| `el`       | `HTMLElement` | `undefined` | Bindable element reference                    |

### Intent + Variant System

Components that support `intent` and `variant` props (Button, DismissibleMessage, etc.):

**Intent** (semantic color):

| Value         | Purpose            |
| ------------- | ------------------ |
| `primary`     | Main actions       |
| `accent`      | Secondary emphasis |
| `destructive` | Dangerous actions  |
| `warning`     | Caution states     |
| `success`     | Positive states    |

**Variant** (visual treatment):

| Value     | Purpose                             |
| --------- | ----------------------------------- |
| `solid`   | Filled background, contrasting text |
| `outline` | Transparent bg, colored border/text |
| `ghost`   | Transparent bg, subtle hover        |
| `soft`    | Muted tinted background             |
| `link`    | Minimal, text decoration only       |

```svelte
<Button intent="destructive" variant="outline">Delete</Button>
```

### Layout & Overlays

#### `AppShell`

Page layout with header, sidebar, and content areas.

```svelte
<AppShell>
	{#snippet header()}<nav>Header</nav>{/snippet}
	{#snippet sidebar()}<aside>Sidebar</aside>{/snippet}
	<main>Content</main>
</AppShell>
```

#### `Modal`

Modal with an optional header and footer around a scrolling body. Built on `ModalDialog` (native `<dialog>`): it has its backdrop, focus trap and scroll lock, and returns the focus to the opener on close.

| Prop                  | Type                                                | Default | Description                                                        |
| --------------------- | --------------------------------------------------- | ------- | ------------------------------------------------------------------ |
| `visible`             | `boolean`                                           | `false` | Bindable. `true` opens the modal and `false` closes it             |
| `onEscape`            | `() => void \| boolean \| Promise<void \| boolean>` | —       | Called on Escape. Return or resolve `false` to keep the modal open |
| `noClickOutsideClose` | `boolean`                                           | `false` | Disable close on outside click                                     |
| `noScrollLock`        | `boolean`                                           | `false` | Disable body scroll lock when open                                 |
| `class`               | `string`                                            | —       | CSS class for the modal box                                        |
| `classInner`          | `string`                                            | —       | CSS class for the container that sets the size                     |
| `classHeader`         | `string`                                            | —       | CSS class for the header                                           |
| `classMain`           | `string`                                            | —       | CSS class for the scrolling body                                   |
| `classFooter`         | `string`                                            | —       | CSS class for the footer                                           |
| `classDialog`         | `string`                                            | —       | CSS class for `ModalDialog`'s content box                          |
| `labelledby`          | `string`                                            | —       | Element id for `aria-labelledby`                                   |
| `describedby`         | `string`                                            | —       | Element id for `aria-describedby`                                  |
| `el`                  | `HTMLDivElement`                                    | —       | Bindable reference to the size container                           |

**Snippets:** `header`, `children` (the body), `footer`

**Methods:** `open(openerOrEvent?)`, `close()`, `setOpener(el)`, `visibility()`

```svelte
<script lang="ts">
	let modal: Modal;
</script>

<Button onclick={(e) => modal.open(e)}>Open</Button>

<Modal bind:this={modal}>
	{#snippet header()}<h2>Title</h2>{/snippet}
	<p>Content</p>
	{#snippet footer()}<Button onclick={() => modal.close()}>Close</Button>{/snippet}
</Modal>
```

#### `ModalDialog`

The unstyled base of `Modal`: a native `<dialog>` opened with `showModal()`, with a backdrop, a focus trap and scroll lock. The content and its layout are yours.

| Prop                  | Type        | Default | Description                                         |
| --------------------- | ----------- | ------- | --------------------------------------------------- |
| `class`               | `string`    | —       | CSS class for the content box                       |
| `classDialog`         | `string`    | —       | CSS class for the dialog element                    |
| `type`                | `string`    | —       | Optional UI hint (set as `data-type`)               |
| `noClickOutsideClose` | `boolean`   | `false` | Disable close on outside click                      |
| `noEscapeClose`       | `boolean`   | `false` | Disable close on Escape key                         |
| `noScrollLock`        | `boolean`   | `false` | Disable body scroll lock when open                  |
| `noAutoFocus`         | `boolean`   | `false` | Focus the content box on open, not a control        |
| `preEscapeClose`      | `() => any` | —       | Pre-close hook for Escape. Return false to prevent. |
| `preClose`            | `() => any` | —       | Pre-close hook. Return false to prevent.            |
| `ariaLabelledby`      | `string`    | —       | Element id for `aria-labelledby`                    |
| `ariaDescribedby`     | `string`    | —       | Element id for `aria-describedby`                   |

**Methods:** `open(openerOrEvent?)`, `close()`, `setOpener(el)`, `visibility()`

#### `Drawer`

Panel that slides in from an edge, on a `Backdrop` (focus trap, scroll lock). On close the focus returns to what opened it, by `open()` or by `visible`.

| Prop        | Type                                     | Default  | Description                                          |
| ----------- | ---------------------------------------- | -------- | ---------------------------------------------------- |
| `visible`   | `boolean`                                | `false`  | Bindable visibility                                  |
| `position`  | `"left" \| "top" \| "right" \| "bottom"` | `"left"` | Edge the panel slides in from                        |
| `focusTrap` | `boolean \| FocusTrapOptions`            | —        | Focus trap of the `Backdrop` (on unless `false`)     |
| `onEscape`  | `() => void`                             | —        | Called on Escape. The drawer does not close itself   |
| `onOutside` | `() => void`                             | —        | Called on a press on the backdrop, outside the panel |

**Methods:** `open(openerOrEvent?)`, `close()`, `setOpener(el)`

#### `Backdrop`

Semi-transparent overlay with escape key handling, focus trap, and body scroll locking. On close the focus returns to the opener: the one passed to `open()` or `setOpener()`, else the element that had the focus or was pressed as it opened.

#### `Accordion`

Expandable sections (`Accordion` with `AccordionItem` children), with exclusive or multi-open modes.

| Prop        | Type      | Default | Description                                  |
| ----------- | --------- | ------- | -------------------------------------------- |
| `exclusive` | `boolean` | `false` | On `Accordion`: only one item open at a time |
| `open`      | `boolean` | `false` | On `AccordionItem`: bindable expanded state  |

#### `WithSidePanel`

Responsive two-column layout with collapsible side panel, resizable width, and mobile-aware slide transitions.

#### `SplitPane`

Two panes with a draggable, keyboard-operable separator (ARIA window splitter) — `horizontal` (side by side, a width) or `vertical` (stacked, a height); nestable. Built on the `resizable` attachment.

| Prop            | Type                         | Default        | Description                                                               |
| --------------- | ---------------------------- | -------------- | ------------------------------------------------------------------------- |
| `start` / `end` | `Snippet`                    | —              | The two panes' content                                                    |
| `orientation`   | `"horizontal" \| "vertical"` | `"horizontal"` | Resize a width (side by side) or a height (stacked)                       |
| `primary`       | `"start" \| "end"`           | `"start"`      | Which pane carries the size; the other one fills the rest                 |
| `size`          | `number`                     | `50`           | Bindable size of the primary pane in `units`; a stored size wins on mount |
| `units`         | `"%" \| "px"`                | `"%"`          | Of the container, or px                                                   |
| `min` / `max`   | `number`                     | `0`            | Bounds in `units` (`0` = none)                                            |
| `key`           | `string \| number`           | —              | Persist the size (`storage`: `"session"` default, or `"local"`)           |
| `disabled`      | `boolean`                    | `false`        | Inert separator, layout kept                                              |
| `label` / `t`   | `string` / `TranslateFn`     | `"Resize"`     | Accessible name of the separator (Slovak catalog bundled)                 |
| `onResize`      | `(info) => void`             | —              | Every applied size                                                        |

Imperative `reset()` restores the mount size. Class slots `startClass` / `endClass` / `separatorClass`.

#### `Collapsible`

Expandable/collapsible content sections.

| Prop   | Type      | Default | Description         |
| ------ | --------- | ------- | ------------------- |
| `open` | `boolean` | `false` | Bindable open state |

#### `SlidingPanels`

Panel-based navigation with slide transitions.

#### `Nav`

Navigation wrapper component.

#### `Header`

Responsive navigation header with leading slot, logo, nav items, locale switcher, action icon buttons, avatar, and configurable responsive collapse (`"hamburger"` fold or `"hide"` for app-like shells). Renders as `<header>`.

| Prop                    | Type                                             | Default               | Description                                                                                                                                                                                                                     |
| ----------------------- | ------------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `leading`               | `Snippet<[{ isCollapsed }]>`                     | —                     | Leading (left-side) slot. Overrides `leadingHamburger`.                                                                                                                                                                         |
| `leadingHamburger`      | `boolean \| "collapsed"`                         | `false`               | Built-in hamburger in the leading slot (`"collapsed"` = only below threshold). Ignored when `leading` is provided.                                                                                                              |
| `onLeadingHamburger`    | `() => void`                                     | —                     | Click handler for the built-in leading hamburger (typically opens a drawer).                                                                                                                                                    |
| `leadingHamburgerIcon`  | `THC`                                            | menu icon             | Icon override for the built-in leading hamburger.                                                                                                                                                                               |
| `leadingHamburgerLabel` | `string`                                         | `"Open menu"`         | Aria-label for the leading hamburger.                                                                                                                                                                                           |
| `logo`                  | `Snippet`                                        | —                     | Logo/brand snippet.                                                                                                                                                                                                             |
| `projectName`           | `string`                                         | —                     | Simple text logo alternative.                                                                                                                                                                                                   |
| `navVariant`            | `ButtonVariant`                                  | `"ghost"`             | Button variant for nav items and the locale switcher trigger.                                                                                                                                                                   |
| `items`                 | `HeaderNavItem[]`                                | `[]`                  | Navigation items — inline when expanded, dropdown when collapsed (hamburger mode).                                                                                                                                              |
| `actions`               | `HeaderActionItem[]`                             | `[]`                  | Action icon buttons between the locale switcher and the avatar. Always visible — never fold into the dropdown.                                                                                                                  |
| `onActionSelect`        | `(action) => void`                               | —                     | Called after the per-item `onclick`.                                                                                                                                                                                            |
| `avatar`                | `Snippet`                                        | —                     | Avatar snippet (far right).                                                                                                                                                                                                     |
| `avatarOnClick`         | `() => void`                                     | —                     | Makes the avatar interactive. In `"hamburger"` collapse mode it moves into the dropdown.                                                                                                                                        |
| `avatarLabel`           | `THC`                                            | `"Account"`           | Label for the avatar entry inside the collapsed dropdown.                                                                                                                                                                       |
| `locales`               | `HeaderLocaleItem[]`                             | `[]`                  | Locale items. Switcher only renders when 2+.                                                                                                                                                                                    |
| `activeLocale`          | `string`                                         | —                     | Current locale id.                                                                                                                                                                                                              |
| `onLocaleChange`        | `(localeId) => void`                             | —                     | Locale selection callback.                                                                                                                                                                                                      |
| `localeLabel`           | `THC`                                            | `"Language"`          | Section header inside the collapsed dropdown.                                                                                                                                                                                   |
| `contentMaxWidth`       | `string \| number`                               | —                     | Max-width of the inner content row (outer header stays 100%). Accepts any CSS length. Maps to `--stuic-header-content-max-width`.                                                                                               |
| `collapseThreshold`     | `number`                                         | `768`                 | Width (px) to collapse; 0 disables.                                                                                                                                                                                             |
| `collapseMode`          | `"hamburger" \| "hide"`                          | `"hamburger"`         | Collapse behavior. `"hide"` keeps avatar/actions visible and renders no trailing hamburger (app-shell pattern).                                                                                                                 |
| `keepLocaleOnCollapse`  | `boolean`                                        | `true`                | Keep the locale switcher inline (next to the hamburger) when collapsed — in **both** collapse modes, and without duplicating it inside the dropdown. `false` folds it into the dropdown (`"hamburger"`) or hides it (`"hide"`). |
| `fixed`                 | `boolean`                                        | `false`               | Fixed positioning at the top.                                                                                                                                                                                                   |
| `safeArea`              | `boolean`                                        | `false`               | PWA: when installed/standalone, offset the **top app bar** below the device safe-area insets (top + side notch). No-op in a browser tab. Set only on the top bar — not in-page/detail/drawer headers. See Header README.        |
| `isCollapsed`           | `boolean`                                        | —                     | Bindable: collapsed state.                                                                                                                                                                                                      |
| `isMenuOpen`            | `boolean`                                        | —                     | Bindable: hamburger menu open.                                                                                                                                                                                                  |
| `dropdownPosition`      | `DropdownMenuPosition`                           | `"bottom-span-right"` | Position of the collapsed dropdown.                                                                                                                                                                                             |
| `iconSize`              | `number`                                         | `24`                  | Hamburger/X icon size in px.                                                                                                                                                                                                    |
| `onSelect`              | `(item) => void`                                 | —                     | Item selection callback (both modes).                                                                                                                                                                                           |
| `children`              | `Snippet<[{ isCollapsed, items, offsetWidth }]>` | —                     | Escape hatch: override the entire inner layout.                                                                                                                                                                                 |

Class slots: `class`, `classContent`, `classLeading`, `classLeadingHamburger`, `classLogo`, `classNav`, `classNavItem`, `classNavItemActive`, `classActions`, `classAction`, `classActionActive`, `classEnd`, `classAvatar`, `classLocale`, `classHamburger`, `classDropdown`.

```svelte
<Header
	projectName="My App"
	items={[
		{ id: "home", label: "Home", href: "/", active: true },
		{ id: "about", label: "About", href: "/about" },
	]}
>
	{#snippet avatar()}
		<Avatar src="/me.jpg" alt="User" />
	{/snippet}
</Header>

<!-- App-shell pattern: avatar + actions stay visible in collapsed mode,
     nav items hide, leading hamburger opens a drawer. -->
<Header
	projectName="App"
	items={navItems}
	actions={[
		{ id: "search", icon: { html: iconSearch() }, label: "Search", onclick: openSearch },
		{ id: "cart", icon: { html: iconCart() }, label: "Cart", onclick: openCart },
	]}
	collapseMode="hide"
	leadingHamburger="collapsed"
	onLeadingHamburger={() => (drawerOpen = true)}
	avatarOnClick={() => goto("/me")}
>
	{#snippet avatar()}<Avatar initials="MM" autoColor />{/snippet}
</Header>
```

**HeaderNavItem:** `{ id, label, href?, target?, onclick?, icon?, active?, disabled?, class? }`

**HeaderActionItem:** `{ id, icon?, label, onclick?, href?, target?, active?, disabled?, class?, render? }` — `render` is an optional `Snippet<[{ action, class, isCollapsed, onclick }]>` that replaces the default `<Button>` for that action (useful for wrapping in a popover/tooltip directive or adding a count badge while keeping default positioning).

**HeaderLocaleItem:** `{ id, label, shortLabel? }` — `shortLabel` replaces `label` on the inline trigger **in collapsed mode only** (keeps a long name like "Slovenčina" from crowding a narrow header); the dropdown list always shows the full `label`.

CSS tokens: `--stuic-header-padding-x`, `--stuic-header-padding-y`, `--stuic-header-gap`, `--stuic-header-end-gap-collapsed`, `--stuic-header-min-height`, `--stuic-header-nav-gap`, `--stuic-header-content-max-width`, `--stuic-header-bg`, `--stuic-header-text`, `--stuic-header-border-width`, `--stuic-header-border-color`, `--stuic-header-nav-item-bg-active`, `--stuic-header-nav-item-text-active`, `--stuic-header-z-index`.

---

### Interactive

#### `Button`

Action button with intent/variant/size system.

| Prop        | Type                                                                         | Default     | Description          |
| ----------- | ---------------------------------------------------------------------------- | ----------- | -------------------- |
| `intent`    | `"primary" \| "accent" \| "destructive" \| "warning" \| "success" \| "info"` | `"primary"` | Semantic color       |
| `variant`   | `"solid" \| "outline" \| "ghost" \| "soft" \| "link"`                        | `"solid"`   | Visual treatment     |
| `size`      | `"xs" \| "sm" \| "md" \| "lg" \| "xl"`                                       | `"md"`      | Button size          |
| `icon`      | `IconRenderFn`                                                               | `undefined` | Icon render function |
| `iconRight` | `IconRenderFn`                                                               | `undefined` | Right-side icon      |
| `loading`   | `boolean`                                                                    | `false`     | Show loading spinner |
| `disabled`  | `boolean`                                                                    | `false`     | Disable button       |

```svelte
<Button intent="primary" variant="solid" size="lg">Click me</Button>

<Button intent="destructive" variant="outline" icon={iconTrash}>Delete</Button>
```

#### `ButtonGroupRadio`

Toggle button group for single selection.

| Prop      | Type                              | Default | Description             |
| --------- | --------------------------------- | ------- | ----------------------- |
| `value`   | `string`                          | -       | Bindable selected value |
| `options` | `(string \| FieldRadiosOption)[]` | -       | Options                 |
| `size`    | `"sm" \| "md" \| "lg"`            | `"md"`  | Size                    |

The options sit at an even distance from the group's edge on all sides. A text option is at
least as wide as it is tall, so a single character is a circle. All props
and tokens: [ButtonGroupRadio](./src/lib/components/ButtonGroupRadio/README.md).

```svelte
<ButtonGroupRadio
	bind:value={selected}
	options={[
		{ value: "a", label: "Option A" },
		{ value: "b", label: "Option B" },
	]}
/>
```

#### `Switch`

Boolean toggle switch.

| Prop      | Type      | Default | Description            |
| --------- | --------- | ------- | ---------------------- |
| `checked` | `boolean` | `false` | Bindable checked state |

```svelte
<Switch bind:checked={enabled} />
```

#### `TwCheck`

Styled checkbox/radio replacement.

#### `DropdownMenu`

Popover-based dropdown menu.

#### `CommandMenu`

Keyboard-driven command palette (Ctrl+K style).

#### `TypeaheadInput`

Autocomplete input with async search support.

#### `ListItemButton`

Styled list item with interactive states.

---

### Form Fields

The `Field*` inputs below share these props, apart from `FieldCheckbox` and `FieldRadios` (see
after the table):

| Prop                  | Type                         | Default    | Description                                        |
| --------------------- | ---------------------------- | ---------- | -------------------------------------------------- |
| `label`               | `Snippet \| THC`             | —          | Visible field label                                |
| `description`         | `Snippet \| THC`             | —          | Help text below the control                        |
| `required`            | `boolean`                    | `false`    | Required (marks the label with `*`)                |
| `disabled`            | `boolean`                    | `false`    | Disables the field                                 |
| `validate`            | `boolean \| ValidateOptions` | on         | `false` turns validation off; an object tunes it   |
| `renderSize`          | `"sm" \| "md" \| "lg"`       | `"md"`     | Visual size                                        |
| `labelLeft`           | `boolean`                    | `false`    | Label left of the control (see below)              |
| `labelLeftWidth`      | `"normal" \| "wide"`         | `"normal"` | Width of the left label column                     |
| `labelLeftBreakpoint` | `number`                     | `480`      | Field width (px) from which the label goes left    |
| `labelAfter`          | `Snippet \| THC`             | —          | Content after the label                            |
| `below`               | `Snippet \| THC`             | —          | Content below the whole field                      |
| `id`                  | `string`                     | generated  | Id of the control                                  |
| `class`, `style`      | `string`                     | —          | Classes and inline style of the `.stuic-input` box |

Plus the nine `InputWrapClassProps` (`classLabel`, `classLabelBox`, `classInputBox`, …). There
is no `error` or `hint` prop: a validation message comes from `validate` (its `customValidator`,
or the browser's constraint message), and help text is `description`. A non-zero
`labelLeftBreakpoint` overrides `labelLeft`, so by default the label goes left from 480px of
field width; pass `labelLeftBreakpoint={0}` to let `labelLeft` decide. A field without a `label`
never gets the left layout. `FieldCheckbox` takes `label`, `description`, `required`, `disabled`,
`validate`, `renderSize`, `id`, `class` and `style`, but no `labelLeft*`; `FieldRadios`
labels each option rather than the group.

#### `FieldInput`

Single-line input of any `type`. `inputBefore` / `inputAfter` / `inputBelow` render inside the
input card; other attributes go to the `<input>`.

| Prop      | Type               | Default  | Description                      |
| --------- | ------------------ | -------- | -------------------------------- |
| `value`   | `string \| number` | —        | Bindable input value             |
| `type`    | `string`           | `"text"` | Input type                       |
| `useTrim` | `boolean`          | `true`   | Trim surrounding space on change |

```svelte
<FieldInput bind:value={name} label="Name" required />
```

#### `FieldMoney`

Money input whose canonical bindable `value` is an **integer in minor units** (e.g. cents); the visible input shows/accepts a major-unit decimal (e.g. `"19.99"`). Wraps `FieldInput`. The `name` is applied to a hidden input carrying the integer minor units (the visible input stays name-less so a form never serializes the display string). A built-in numeric guard rejects non-numeric input and enforces the optional major-unit `min` / `max`.

| Prop       | Type                         | Default | Description                                           |
| ---------- | ---------------------------- | ------- | ----------------------------------------------------- |
| `value`    | `number \| string \| null`   | —       | Bindable amount in integer minor units (e.g. `1999`)  |
| `scale`    | `number`                     | `100`   | Minor units per major unit (cents per dollar/euro)    |
| `decimals` | `number`                     | `2`     | Fraction digits shown in the visible input            |
| `name`     | `string`                     | —       | Hidden input name for form submission (integer minor) |
| `min`      | `number`                     | —       | Optional minimum, in major units                      |
| `max`      | `number`                     | —       | Optional maximum, in major units                      |
| `validate` | `boolean \| ValidateOptions` | —       | `false` disables the built-in guard; object merges it |

```svelte
<FieldMoney bind:value={priceCents} label="Price" name="price" min={0} />
```

The `formatMinorUnits`, `parseToMinorUnits`, and `money` helpers are exported for display elsewhere.

#### `Calendar`

Accessible month grid for picking a single date (`value`) or an inclusive range (`start` + `end`) — every value an ISO `YYYY-MM-DD` string. Roving-tabindex keyboard grid (arrows, Home/End, PageUp/PageDown ± Shift, Enter), `min` / `max` / `isDateDisabled`, a longest range (`maxDays`: while the first pick waits, days further away are disabled like days outside `min` / `max`), several `months` side by side, `captionLayout="dropdown"` (native month + year selects), ISO week numbers, fixed 6-week height, a `renderDay` snippet, `locale` for the Intl day/month names and `t` for the UI texts (Slovak bundled). Date math from `@marianmeres/calendar-utils`. Used inside `FieldDate` / `FieldDateRange`; usable inline on its own.

| Prop                     | Type                                 | Default    | Description                                                            |
| ------------------------ | ------------------------------------ | ---------- | ---------------------------------------------------------------------- |
| `mode`                   | `"single" \| "range"`                | `"single"` | Bind `value`, or `start` + `end`                                       |
| `value`                  | `string \| null`                     | `null`     | Bindable selected date (single)                                        |
| `start`, `end`           | `string \| null`                     | `null`     | Bindable range ends (range)                                            |
| `view`                   | `{ year, month }`                    | selection  | Bindable first displayed month                                         |
| `months`                 | `number`                             | `1`        | Consecutive months side by side                                        |
| `min`, `max`             | `string \| null`                     | —          | Selectable window (inclusive); days and navigation beyond are disabled |
| `isDateDisabled`         | `(iso, cell) => boolean`             | —          | Blackout individual days                                               |
| `maxDays`                | `number`                             | —          | Range mode: longest range in days, both ends counted                   |
| `weekStartsOn`           | `1..7`                               | `1`        | First day of the week (ISO, 1 = Monday)                                |
| `locale`, `zone`         | `string`                             | browser    | Intl names / which day is "today"                                      |
| `captionLayout`          | `"label" \| "dropdown"`              | `"label"`  | Caption text, or month + year selects                                  |
| `showWeekNumbers`        | `boolean`                            | `false`    | ISO week column                                                        |
| `fixedWeeks`             | `boolean`                            | `false`    | Always 6 rows                                                          |
| `showToday`, `showClear` | `boolean`                            | `false`    | Footer buttons                                                         |
| `onSelect`               | `(value) => void`                    | —          | Single mode pick / clear                                               |
| `onRangeChange`          | `({ start, end, complete }) => void` | —          | Range mode pick / clear                                                |
| `onViewChange`           | `(view) => void`                     | —          | Displayed month changed                                                |

```svelte
<Calendar mode="range" bind:start bind:end months={2} min={todayIso()} />
```

Exports: `Calendar`, `CalendarProps`, `CalendarMode`, `CalendarCaptionLayout`, `CalendarDayState`, `CalendarRangeChange`, `CalendarDayCell`, `CalendarWeekday`, `createCalendarT`, `CALENDAR_MESSAGES_EN`, `CALENDAR_MESSAGES_SK`, and the ISO date helpers `isIsoDate`, `parseIsoDate`, `normalizeIsoDate`, `toIsoDate`, `todayIso`, `addDaysIso`, `addMonthsIso`, `compareIso`, `daysBetweenIso`, `rangeLengthIso`, `formatIsoDate`, `formatIsoDateRange` (types `IsoDate`, `IsoDateParts`, `YearMonth`).

#### `FieldDate`

Single-date field around `Calendar`: a trigger button showing the formatted date opens the calendar in a native dialog (default), or the calendar renders inline (`embedded`). The bound `value` is an ISO `YYYY-MM-DD` string; `name` goes on a hidden input carrying it, so the form submits the ISO date regardless of the display format. `required` / valid ISO / `min` / `max` / `isDateDisabled` are enforced by the field's validator (hidden inputs never validate natively).

| Prop            | Type                         | Default                   | Description                                                 |
| --------------- | ---------------------------- | ------------------------- | ----------------------------------------------------------- |
| `value`         | `string \| null`             | `null`                    | Bindable ISO date                                           |
| `name`          | `string`                     | —                         | Hidden input name                                           |
| `embedded`      | `boolean`                    | `false`                   | Inline calendar instead of trigger + dialog                 |
| `closeOnSelect` | `boolean`                    | `true`                    | Close the dialog after a pick; `false` adds a "Done" button |
| `placeholder`   | `string`                     | `t("placeholder_date")`   | Trigger text while empty                                    |
| `clearable`     | `boolean`                    | `true`                    | Trailing × (dialog) / footer "Clear" (embedded)             |
| `locale`        | `string`                     | browser                   | Display text + calendar names                               |
| `formatOptions` | `Intl.DateTimeFormatOptions` | `{ dateStyle: "medium" }` | Display text format                                         |
| `format`        | `(iso) => string`            | —                         | Custom display text                                         |
| `months`        | `number`                     | `1`                       | Months side by side                                         |
| `calendarProps` | `Partial<CalendarProps>`     | —                         | Anything else for the inner calendar                        |
| `validate`      | `boolean \| ValidateOptions` | enabled                   | `false` disables the built-in guard; object merges          |
| `t`             | `TranslateFn`                | English                   | i18n (see `createCalendarT`)                                |
| `onChange`      | `(value) => void`            | —                         | After a pick / clear through the UI                         |

Also forwards `min`, `max`, `isDateDisabled`, `weekStartsOn`, `weekendDays`, `zone`, `captionLayout`, `yearRange`, `showWeekNumbers`, `showOutsideDays`, `fixedWeeks`, `showToday`, `renderDay` to the calendar, and takes the usual field props (`label`, `description`, `renderSize`, `required`, `disabled`, `labelLeft`, class props, …). Methods: the imperative validate API plus `open()` / `close()`.

```svelte
<FieldDate
	bind:value={delivery}
	label="Delivery date"
	name="delivery"
	min={todayIso()}
	required
/>
```

Exports: `FieldDate`, `FieldDateProps`, `FieldDateCalendarProps`.

#### `FieldDateRange`

Date-range field around a range-mode `Calendar`: same trigger + dialog / `embedded` presentations as `FieldDate`, binding `start` + `end` and submitting two hidden inputs (`nameStart`, `nameEnd`). First pick anchors, second completes (either order), a complete range closes the dialog (`closeOnSelect`). A half range fails validation whether or not the field is `required`. The default `months={2}` collapses to one below the `md` breakpoint.

| Prop                   | Type                       | Default | Description                              |
| ---------------------- | -------------------------- | ------- | ---------------------------------------- |
| `start`, `end`         | `string \| null`           | `null`  | Bindable ISO range ends                  |
| `nameStart`, `nameEnd` | `string`                   | —       | Hidden input names                       |
| `format`               | `(start, end) => string`   | —       | Custom display text for a complete range |
| `months`               | `number`                   | `2`     | Months side by side (1 below `md`)       |
| `maxDays`              | `number`                   | —       | Longest range in days, both ends counted |
| `onChange`             | `({ start, end }) => void` | —       | After a pick / clear through the UI      |

With `maxDays` the calendar stops offering days too far from the first pick, and the validator refuses a longer range that arrives some other way (`range_too_long`). Everything else as `FieldDate`.

```svelte
<FieldDateRange
	bind:start={from}
	bind:end={to}
	label="Stay"
	nameStart="from"
	nameEnd="to"
/>
```

Exports: `FieldDateRange`, `FieldDateRangeProps`, `FieldDateRangeValue`.

#### `FieldTextarea`

Multi-line text input.

#### `FieldSelect`

Dropdown select field.

| Prop      | Type                              | Default | Description                                   |
| --------- | --------------------------------- | ------- | --------------------------------------------- |
| `value`   | `string \| number`                | —       | Bindable selected value                       |
| `options` | `(string \| FieldSelectOption)[]` | —       | `{ label, value?, optgroup? }` or bare labels |

#### `FieldCheckbox`

Checkbox field with label.

#### `FieldRadios`

Radio button group.

#### `FieldFile`

File upload input.

#### `FieldSwitch`

Form-wrapped switch toggle.

#### `FieldColorPicker`

Form-wrapped `ColorPicker`: visible label (names the swatch group via `aria-labelledby`), description, validation box, label-left layout.

#### `FieldOptions`

Multi-select options field.

#### `FieldAssets`

File/asset management field with preview.

#### `FieldKeyValues`

Key-value pair editor.

#### `FieldInputLocalized`

Multi-language input field.

#### `FieldLikeButton`

Toggle button styled as a "like" action.

#### `FieldPhoneNumber`

International phone number input with country dial code picker. Parses and composes full phone numbers (e.g. `+421905123456`), handles paste with international prefix detection, supports country filtering and preferred countries.

| Prop                 | Type                         | Default | Description                                         |
| -------------------- | ---------------------------- | ------- | --------------------------------------------------- |
| `value`              | `string`                     | `""`    | Bindable full phone number (e.g. `"+421905123456"`) |
| `country`            | `string`                     | `""`    | Bindable selected country ISO code (e.g. `"SK"`)    |
| `dialCode`           | `string`                     | `""`    | Bindable dial code with `+` (e.g. `"+421"`)         |
| `localNumber`        | `string`                     | `""`    | Bindable local number part                          |
| `defaultCountry`     | `string`                     | —       | ISO code for initial country selection              |
| `flags`              | `boolean`                    | `true`  | Show country flag emoji                             |
| `countries`          | `string[]`                   | all     | Filtered list of country ISO codes to show          |
| `preferredCountries` | `string[]`                   | —       | ISO codes pinned at top of dropdown                 |
| `name`               | `string`                     | —       | Hidden input name for form submission               |
| `validate`           | `boolean \| ValidateOptions` | —       | Enable phone validation                             |

Exports: `FieldPhoneNumber`, `FieldPhoneNumberProps`, `validatePhoneNumber`, `Country`.

#### `FieldCountry`

Country picker dropdown with searchable, optionally flag-prefixed list. Submits a country ISO alpha-2 code via a hidden input. Pairs naturally with `FieldPhoneNumber` and with checkout/address forms.

| Prop                 | Type                         | Default | Description                                                      |
| -------------------- | ---------------------------- | ------- | ---------------------------------------------------------------- |
| `value`              | `string`                     | `""`    | Bindable ISO alpha-2 code (e.g. `"SK"`). Empty = unselected.     |
| `onChange`           | `(iso: string) => void`      | —       | Called when selection changes.                                   |
| `countryList`        | `Country[] \| string[]`      | all     | Restrict the list to specific countries (objects or ISO codes).  |
| `preferredCountries` | `string[]`                   | —       | ISO codes pinned at the top of the dropdown.                     |
| `countryNames`       | `Record<string, string>`     | English | Override displayed country names (keyed by ISO code).            |
| `flags`              | `boolean`                    | `true`  | Show country flag emoji.                                         |
| `name`               | `string`                     | —       | Hidden input name (enables form submission + native validation). |
| `placeholder`        | `string`                     | —       | Trigger placeholder text when nothing is selected.               |
| `required`           | `boolean`                    | `false` | Required indicator + validation.                                 |
| `disabled`           | `boolean`                    | `false` | Disable the trigger and dropdown.                                |
| `validate`           | `boolean \| ValidateOptions` | enabled | Validation behavior (default-on, see Imperative validate API).   |

Integrates with `InputWrap` — supports `label`, `description`, `renderSize`, `labelLeft`, `labelLeftWidth`, `labelLeftBreakpoint`, `inputBefore`, `inputAfter`, `inputBelow`, `below`, `classInput`, `classDropdown`.

```svelte
<FieldCountry
	bind:value={address.country}
	name="country"
	label="Country"
	preferredCountries={["SK", "CZ", "AT", "DE"]}
	required
/>
```

Exports: `FieldCountry`, `FieldCountryProps`, `Country`, `COUNTRIES`, `ISO_MAP`.

#### `FieldObject`

Dual-mode JSON object editor with pretty-print and raw edit modes. Validates JSON syntax, supports recursive depth display, auto-grow textarea, and form submission via hidden input.

| Prop       | Type                         | Default  | Description                    |
| ---------- | ---------------------------- | -------- | ------------------------------ |
| `value`    | `string`                     | `""`     | Bindable JSON string           |
| `name`     | `string`                     | required | Input name for form submission |
| `label`    | `SnippetWithId \| THC`       | —        | Label content                  |
| `required` | `boolean`                    | `false`  | Required indicator             |
| `disabled` | `boolean`                    | `false`  | Disable editing                |
| `validate` | `boolean \| ValidateOptions` | —        | Enable validation              |

```svelte
<FieldObject bind:value={jsonStr} name="metadata" label="Metadata" />
```

#### `CronInput`

Cron expression editor with preset selector, manual 5-field editor, raw expression input, human-readable descriptions, and next-run calculation.

| Prop              | Type                                     | Default       | Description                     |
| ----------------- | ---------------------------------------- | ------------- | ------------------------------- |
| `value`           | `string`                                 | `"* * * * *"` | Bindable cron expression        |
| `mode`            | `CronInputMode`                          | —             | Bindable; predefined or manual  |
| `showPresets`     | `boolean`                                | `true`        | Show preset selector            |
| `showFields`      | `boolean`                                | `true`        | Show 5-column field editor      |
| `showRawInput`    | `boolean`                                | `true`        | Show raw expression input       |
| `showDescription` | `boolean`                                | `true`        | Show human-readable description |
| `showNextRun`     | `boolean`                                | `true`        | Show next run time              |
| `presets`         | `CronPreset[]`                           | default set   | Custom presets                  |
| `onchange`        | `(expr: string, valid: boolean) => void` | —             | Change callback                 |

Integrates with `InputWrap` — supports `label`, `description`, `renderSize`, `required`, `disabled`, `validate`, `labelLeft`, `below`.

```svelte
<CronInput bind:value={cronExpr} label="Schedule" showNextRun />
```

Exports: `CronInput`, `CronInputProps`, `CronPreset`, `CronInputMode`, `CRON_DEFAULT_PRESETS`, `CronNextRun`.

**CronNextRun** — reactive helper class for standalone next-run calculations:

```ts
const next = new CronNextRun("0 9 * * 1-5");
next.nextRun; // Date | null
next.nextRunFormatted; // "YYYY-MM-DD HH:MM"
next.valid; // boolean
next.destroy(); // cleanup timer
```

CSS tokens: `--stuic-cron-input-fields-gap`, `--stuic-cron-input-section-gap`, `--stuic-cron-input-field-label-text`, `--stuic-cron-input-summary-text`, `--stuic-cron-input-error-text`, `--stuic-cron-input-field-bg`, `--stuic-cron-input-field-border`, `--stuic-cron-input-field-border-focus`.

#### `Fieldset`

Form field grouping with legend.

#### `LoginForm`

Standalone login form with email/password fields, social login support, forgot password link, remember me checkbox, and client+server validation. Supports i18n via 14 `login_form.*` keys.

i18n exports: `createLoginFormT`, `LOGIN_FORM_MESSAGES_EN`, `LOGIN_FORM_MESSAGES_SK`, `LoginFormMessageKey`, `LoginFormMessages`. `createLoginFormT(messages)` falls back to English per key, so a partial catalog (or the app's whole dictionary) is safe. The other auth/contact forms follow the same pattern: `createContactFormT` / `CONTACT_FORM_MESSAGES_*`, `createRegisterFormT` / `REGISTER_FORM_MESSAGES_*`, `createEmailVerifyFormT` / `EMAIL_VERIFY_FORM_MESSAGES_*`, and `createLoginOrRegisterFormT` / `LOGIN_OR_REGISTER_FORM_MESSAGES_*` (spans all four namespaces — the composite forwards its `t` to the inner forms).

| Prop               | Type                         | Default  | Description                                |
| ------------------ | ---------------------------- | -------- | ------------------------------------------ |
| `formData`         | `LoginFormData`              | empty    | Bindable form data                         |
| `onSubmit`         | `(data) => void`             | required | Submit callback                            |
| `isSubmitting`     | `boolean`                    | `false`  | Disables CTA during submission             |
| `errors`           | `LoginFormValidationError[]` | `[]`     | Field-specific server errors               |
| `error`            | `string`                     | —        | General error (renders alert above form)   |
| `onForgotPassword` | `() => void`                 | —        | Forgot password link (hidden if undefined) |
| `showRememberMe`   | `boolean`                    | `true`   | Show remember me checkbox                  |
| `compact`          | `boolean`                    | `false`  | Compact layout variant                     |
| `submitButton`     | `Snippet`                    | —        | Custom CTA section                         |
| `socialLogins`     | `Snippet`                    | —        | Social/OAuth buttons below form            |
| `footer`           | `Snippet`                    | —        | Content below form (e.g., sign-up links)   |
| `notifications`    | `NotificationsStack`         | —        | Route errors to notification system        |
| `t`                | `TranslateFn`                | English  | i18n (see `createLoginFormT`)              |

```svelte
<LoginForm
	onSubmit={(data) => login(data)}
	onForgotPassword={() => goto("/forgot-password")}
>
	{#snippet socialLogins()}
		<Button variant="outline" onclick={loginWithGoogle}>Google</Button>
	{/snippet}
	{#snippet footer()}
		<p>Don't have an account? <a href="/register">Sign up</a></p>
	{/snippet}
</LoginForm>
```

#### `LoginFormModal`

Modal-wrapped login form with trigger support. Inherits all `LoginForm` props plus modal-specific options.

| Prop         | Type                  | Default    | Description               |
| ------------ | --------------------- | ---------- | ------------------------- |
| `title`      | `string`              | `"Log In"` | Modal title               |
| `visible`    | `boolean`             | `false`    | Bindable modal visibility |
| `trigger`    | `Snippet<[{ open }]>` | —          | Optional trigger element  |
| `classModal` | `string`              | —          | CSS class for Modal box   |
| `noXClose`   | `boolean`             | `false`    | Hide close button         |

**Methods:** `open(openerOrEvent?)`, `close()`

```svelte
<LoginFormModal onSubmit={handleLogin}>
	{#snippet trigger({ open })}
		<Button onclick={open}>Log In</Button>
	{/snippet}
</LoginFormModal>
```

---

### Feedback & Notifications

#### `Notifications`

Toast notification system. Auto-dismiss timers pause while a notification is hovered or
focused (`noPauseOnHover` to opt out).

```svelte
<script>
	import { Notifications, NotificationsStack } from "@marianmeres/stuic";
	const notifications = new NotificationsStack();
</script>

<Notifications {notifications} />

<Button onclick={() => notifications.success("Saved!")}>Notify</Button>
```

#### `AlertConfirmPrompt`

Dialog factory for alert, confirm, and prompt dialogs.

#### `DismissibleMessage`

Closeable message banner with intent styling.

| Prop        | Type                                                | Default | Description                                    |
| ----------- | --------------------------------------------------- | ------- | ---------------------------------------------- |
| `message`   | `THC \| Error \| null \| undefined`                 | -       | Message content; empty renders nothing         |
| `intent`    | `"destructive" \| "warning" \| "success" \| "info"` | -       | Semantic color; none is the neutral look       |
| `onDismiss` | `(() => void) \| null \| false`                     | -       | Dismiss callback; `null` / `false` hide the X  |
| `withIcon`  | `boolean`                                           | -       | Show the default icon for the current `intent` |

```svelte
<DismissibleMessage message="Please review your changes." intent="warning" />
```

#### `Progress`

Progress bar or circle.

| Prop       | Type                | Default | Description                       |
| ---------- | ------------------- | ------- | --------------------------------- |
| `progress` | `number`            | `0`     | Current progress (0-100, clamped) |
| `type`     | `"bar" \| "circle"` | `"bar"` | Rendering variant                 |
| `classBar` | `string`            | -       | Classes for the inner fill (bar)  |

#### `Spinner`

Loading spinner indicator (default SVG spinner).

#### `SpinnerCircle`

CSS-only circular spinner.

| Prop        | Type                            | Default    | Description             |
| ----------- | ------------------------------- | ---------- | ----------------------- |
| `duration`  | `number`                        | `750`      | One loop duration in ms |
| `thickness` | `"normal" \| "thin" \| "thick"` | `"normal"` | Border thickness preset |
| `direction` | `"cw" \| "ccw"`                 | `"cw"`     | Rotation direction      |

#### `SpinnerCircleOscillate`

Animated Circle-based spinner with oscillating arc completeness.

| Prop             | Type      | Default | Description                  |
| ---------------- | --------- | ------- | ---------------------------- |
| `bgStrokeColor`  | `string`  | —       | Background circle stroke     |
| `strokeWidth`    | `number`  | —       | SVG stroke width             |
| `noOscillate`    | `boolean` | —       | Fixed completeness (no anim) |
| `rotateDuration` | `string`  | —       | CSS animation duration       |

#### `SpinnerUnicode`

Unicode character frame animation with 17 built-in variants.

| Prop       | Type                    | Default             | Description                |
| ---------- | ----------------------- | ------------------- | -------------------------- |
| `speed`    | `number`                | `100`               | Frame interval in ms       |
| `variant`  | `SpinnerUnicodeVariant` | `"braille_bar_dot"` | Built-in animation variant |
| `reversed` | `boolean`               | `false`             | Reverse frame order        |
| `frames`   | `string[]`              | —                   | Custom animation frames    |

Variants: `braille_bar`, `braille_bar_dot`, `braille_dot_circle`, `braille_dot_bounce`, `half_circle`, `quarter_circle`, `ascii`, `bar_v`, `bar_h`, `shade`, `arrows`, `arrows2`, `asterix`, `asterix2`, `asterix3`, `asterix4`, `asterix5`.

Helper: `spinnerCreateBackAndForthCharFrames(width, hiChar, loChar, glue?)` — create custom back-and-forth animation frames.

#### `Skeleton`

Loading placeholder with animation.

---

### E-commerce

#### `Cart`

Shopping cart component with quantity controls, pricing, and summary. Supports interactive (full cart), readonly (checkout summary), and compact (popover preview) modes.

| Prop               | Type                                | Default                       | Description                                                         |
| ------------------ | ----------------------------------- | ----------------------------- | ------------------------------------------------------------------- |
| `items`            | `CartComponentItem[]`               | required                      | Cart items to display                                               |
| `variant`          | `"default" \| "compact"`            | `"default"`                   | Layout variant. Compact is smaller, scrollable, implicitly readonly |
| `formatPrice`      | `(value: number) => string`         | `(v) => (v / 100).toFixed(2)` | Format numeric price for display                                    |
| `onQuantityChange` | `(id: string, qty: number) => void` | —                             | Called when quantity changes                                        |
| `onRemove`         | `(id: string) => void`              | —                             | Called when remove is clicked                                       |
| `noThumbnails`     | `boolean`                           | `false`                       | Hide all thumbnails                                                 |
| `readonly`         | `boolean`                           | `false`                       | Hide interactive controls                                           |
| `loading`          | `boolean`                           | `false`                       | Show loading skeleton                                               |
| `updatingItems`    | `Set<string>`                       | `new Set()`                   | Item IDs currently being updated (reduced opacity)                  |
| `t`                | `TranslateFn`                       | built-in                      | Translation function for i18n                                       |

**Snippets:**

| Snippet     | Params                                        | Description                  |
| ----------- | --------------------------------------------- | ---------------------------- |
| `thumbnail` | `{ item }`                                    | Override thumbnail rendering |
| `itemRow`   | `{ item, isUpdating, readonly, formatPrice }` | Override entire item row     |
| `summary`   | `{ items, total, itemCount, formatPrice }`    | Override summary section     |
| `empty`     | —                                             | Custom empty state           |
| `footer`    | `{ items, total, itemCount }`                 | Content after summary (CTAs) |

```svelte
<Cart
	{items}
	formatPrice={(v) => `$${(v / 100).toFixed(2)}`}
	onQuantityChange={handleQuantityChange}
	onRemove={handleRemove}
/>

<!-- Readonly mode (checkout summary) -->
<Cart {items} readonly formatPrice={(v) => `$${(v / 100).toFixed(2)}`} />

<!-- Compact variant (for popovers) -->
<Cart {items} variant="compact" formatPrice={(v) => `$${(v / 100).toFixed(2)}`}>
	{#snippet footer({ total, itemCount })}
		<a href="/cart">View Cart</a>
	{/snippet}
</Cart>
```

#### Checkout

Multi-step checkout flow with 14 sub-components: 10 atomic building blocks and 4 composite step pages.

**Atomic Components:**

##### `CheckoutProgress`

Step indicator with navigation for past steps.

| Prop          | Type                           | Default     | Description              |
| ------------- | ------------------------------ | ----------- | ------------------------ |
| `steps`       | `CheckoutStep[]`               | 4-step flow | Step definitions         |
| `currentStep` | `string`                       | required    | Active step ID           |
| `onNavigate`  | `(step: CheckoutStep) => void` | —           | Past step click callback |
| `separator`   | `Snippet \| string`            | `"→"`       | Step separator           |
| `t`           | `TranslateFn`                  | built-in    | Translation function     |

##### `CheckoutOrderSummary`

Price totals display (subtotal, shipping, tax, discount, total).

| Prop          | Type                        | Default              | Description                |
| ------------- | --------------------------- | -------------------- | -------------------------- |
| `totals`      | `CheckoutOrderTotals`       | required             | Price totals               |
| `hasShipping` | `boolean`                   | `true`               | Show shipping row          |
| `formatPrice` | `(value: number) => string` | `defaultFormatPrice` | Price formatter            |
| `row`         | `Snippet`                   | —                    | Custom row rendering       |
| `extraRows`   | `Snippet`                   | —                    | Extra content before total |

##### `CheckoutCartReview`

Readonly cart display with summary.

| Prop          | Type                        | Default              | Description        |
| ------------- | --------------------------- | -------------------- | ------------------ |
| `items`       | `CartComponentItem[]`       | required             | Cart items         |
| `formatPrice` | `(value: number) => string` | `defaultFormatPrice` | Price formatter    |
| `onEditCart`  | `() => void`                | —                    | Edit cart callback |
| `thumbnail`   | `Snippet`                   | —                    | Custom thumbnail   |
| `title`       | `Snippet \| string`         | `"Order Summary"`    | Header title       |

##### `CheckoutGuestForm`

Guest checkout form with email, name, phone, and optional B2B fields.

| Prop            | Type                                       | Default     | Description                |
| --------------- | ------------------------------------------ | ----------- | -------------------------- |
| `formData`      | `CheckoutCustomerFormData`                 | empty       | Bindable form data         |
| `onSubmit`      | `(data: CheckoutCustomerFormData) => void` | required    | Submit callback            |
| `isSubmitting`  | `boolean`                                  | `false`     | Disables CTA               |
| `errors`        | `CheckoutValidationError[]`                | `[]`        | Server validation errors   |
| `showB2bFields` | `boolean`                                  | `true`      | Show B2B section           |
| `fields`        | `object`                                   | all visible | Field visibility overrides |
| `validate`      | `(data) => CheckoutValidationError[]`      | —           | Custom validator           |

##### `CheckoutLoginForm`

Login form for checkout context. Wraps the standalone `LoginForm` component with checkout-specific i18n key mapping (`checkout.login.*` prefix).

| Prop               | Type                                    | Default  | Description              |
| ------------------ | --------------------------------------- | -------- | ------------------------ |
| `formData`         | `CheckoutLoginFormData`                 | empty    | Bindable login data      |
| `onSubmit`         | `(data: CheckoutLoginFormData) => void` | required | Submit callback          |
| `isSubmitting`     | `boolean`                               | `false`  | Disables CTA             |
| `errors`           | `CheckoutValidationError[]`             | `[]`     | Field errors             |
| `error`            | `string`                                | —        | General error message    |
| `onForgotPassword` | `() => void`                            | —        | Forgot password callback |
| `socialLogins`     | `Snippet`                               | —        | Social/OAuth buttons     |
| `footer`           | `Snippet`                               | —        | Content below form       |

##### `CheckoutGuestOrLoginForm`

Composite component combining guest and login forms with multiple display modes and optional modal login.

| Prop            | Type                                                    | Default    | Description                                |
| --------------- | ------------------------------------------------------- | ---------- | ------------------------------------------ |
| `guestForm`     | `object`                                                | —          | Guest form config (pass-through)           |
| `loginForm`     | `object`                                                | —          | Login form config (pass-through)           |
| `formMode`      | `"guest-only" \| "login-only" \| "tabbed" \| "stacked"` | `"tabbed"` | Display mode                               |
| `activeTab`     | `"guest" \| "login"`                                    | `"guest"`  | Bindable active tab                        |
| `loginModal`    | `object`                                                | —          | Open LoginFormModal instead of inline form |
| `heading`       | `Snippet \| string`                                     | —          | Heading above forms                        |
| `notifications` | `NotificationsStack`                                    | —          | Notifications integration                  |

When `loginModal` is provided, clicking the login tab opens a `LoginFormModal` instead of showing an inline login form. Accepts config: `title`, `classModal`, `classInner`, `classForm`, `noXClose`, `onClose`, `showRememberMe`.

##### `CheckoutAddressForm`

Address input fieldset with configurable required fields.

| Prop             | Type                        | Default                                  | Description                                |
| ---------------- | --------------------------- | ---------------------------------------- | ------------------------------------------ |
| `address`        | `CheckoutAddressData`       | empty                                    | Bindable address data                      |
| `label`          | `string`                    | `"address"`                              | Prefix for field IDs                       |
| `errors`         | `CheckoutValidationError[]` | `[]`                                     | Validation errors                          |
| `requiredFields` | `string[]`                  | name, street, city, postal_code, country | Required fields                            |
| `countryField`   | `Snippet`                   | —                                        | Custom country field (replaces text input) |

##### `CheckoutDeliveryOptions`

Delivery method radio selection with free shipping threshold logic.

| Prop          | Type                         | Default              | Description                             |
| ------------- | ---------------------------- | -------------------- | --------------------------------------- |
| `options`     | `CheckoutDeliveryOption[]`   | required             | Available delivery options              |
| `selectedId`  | `string`                     | —                    | Bindable selected option ID             |
| `onSelect`    | `(optionId: string) => void` | —                    | Selection callback                      |
| `subtotal`    | `number`                     | `0`                  | Order subtotal (for free shipping calc) |
| `isUpdating`  | `boolean`                    | `false`              | Reduced opacity during API calls        |
| `formatPrice` | `(value: number) => string`  | `defaultFormatPrice` | Price formatter                         |
| `option`      | `Snippet`                    | —                    | Custom option card                      |

##### `CheckoutOrderReview`

Full order review display with per-section edit callbacks.

| Prop                    | Type                        | Default              | Description            |
| ----------------------- | --------------------------- | -------------------- | ---------------------- |
| `order`                 | `CheckoutOrderData`         | required             | Order data             |
| `formatPrice`           | `(value: number) => string` | `defaultFormatPrice` | Price formatter        |
| `onEditItems`           | `() => void`                | —                    | Edit items callback    |
| `onEditShippingAddress` | `() => void`                | —                    | Edit shipping callback |
| `onEditBillingAddress`  | `() => void`                | —                    | Edit billing callback  |
| `onEditDelivery`        | `() => void`                | —                    | Edit delivery callback |

##### `CheckoutOrderConfirmation`

Order success screen with details and continue shopping CTA.

| Prop                 | Type                        | Default              | Description                |
| -------------------- | --------------------------- | -------------------- | -------------------------- |
| `order`              | `CheckoutOrderData`         | required             | Completed order            |
| `orderId`            | `string`                    | required             | Order ID for display       |
| `emailSent`          | `boolean`                   | `false`              | Show email confirmation    |
| `formatPrice`        | `(value: number) => string` | `defaultFormatPrice` | Price formatter            |
| `onContinueShopping` | `() => void`                | —                    | Continue shopping callback |

**Composite Step Components:**

##### `CheckoutReviewStep`

Cart review + guest/login forms in 2-column layout.

| Prop          | Type                                                    | Default              | Description                                                                              |
| ------------- | ------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| `items`       | `CartComponentItem[]`                                   | required             | Cart items                                                                               |
| `guestForm`   | `object`                                                | —                    | Guest form config (`formData`, `onSubmit`, `isSubmitting`, `errors`)                     |
| `loginForm`   | `object`                                                | —                    | Login form config (`formData`, `onSubmit`, `isSubmitting`, `errors`, `onForgotPassword`) |
| `formMode`    | `"guest-only" \| "login-only" \| "tabbed" \| "stacked"` | `"tabbed"`           | Form display mode                                                                        |
| `onEditCart`  | `() => void`                                            | —                    | Edit cart callback                                                                       |
| `formatPrice` | `(v: number) => string`                                 | `defaultFormatPrice` | Price formatter                                                                          |
| `leftColumn`  | `Snippet`                                               | —                    | Override left column                                                                     |
| `rightColumn` | `Snippet`                                               | —                    | Override right column                                                                    |

##### `CheckoutShippingStep`

Shipping/billing addresses + delivery selection with sidebar summary.

| Prop                    | Type                       | Default  | Description                 |
| ----------------------- | -------------------------- | -------- | --------------------------- |
| `order`                 | `CheckoutOrderData`        | required | Order data for totals       |
| `deliveryOptions`       | `CheckoutDeliveryOption[]` | required | Available delivery options  |
| `shippingAddress`       | `CheckoutAddressData`      | —        | Bindable shipping address   |
| `billingAddress`        | `CheckoutAddressData`      | —        | Bindable billing address    |
| `billingSameAsShipping` | `boolean`                  | `true`   | Bindable toggle             |
| `selectedDeliveryId`    | `string`                   | —        | Bindable delivery selection |
| `onContinue`            | `() => void`               | —        | Continue callback           |
| `onBack`                | `() => void`               | —        | Back callback               |
| `countryField`          | `Snippet`                  | —        | Custom country field        |

##### `CheckoutConfirmStep`

Order review + place order CTA with sidebar summary.

| Prop                    | Type                        | Default  | Description                |
| ----------------------- | --------------------------- | -------- | -------------------------- |
| `order`                 | `CheckoutOrderData`         | required | Order to confirm           |
| `validationErrors`      | `CheckoutValidationError[]` | `[]`     | Validation errors          |
| `isValid`               | `boolean`                   | `true`   | Enable/disable place order |
| `isSubmitting`          | `boolean`                   | `false`  | Processing state           |
| `onPlaceOrder`          | `() => void`                | —        | Place order callback       |
| `onBack`                | `() => void`                | —        | Back callback              |
| `onEditItems`           | `() => void`                | —        | Edit items callback        |
| `onEditShippingAddress` | `() => void`                | —        | Edit shipping callback     |

##### `CheckoutCompleteStep`

Order confirmation with loading/error/success states.

| Prop                 | Type                | Default  | Description                   |
| -------------------- | ------------------- | -------- | ----------------------------- |
| `order`              | `CheckoutOrderData` | required | Completed order               |
| `orderId`            | `string`            | required | Order ID                      |
| `emailSent`          | `boolean`           | `false`  | Email confirmation flag       |
| `isLoading`          | `boolean`           | `false`  | Show loading skeleton         |
| `error`              | `string \| null`    | —        | Error message                 |
| `onContinueShopping` | `() => void`        | —        | Continue shopping callback    |
| `onReturnToCheckout` | `() => void`        | —        | Return callback (error state) |

All composite step components also accept `currentStep`, `steps`, `onStepNavigate` (for CheckoutProgress), and `t` (TranslateFn).

**Checkout Utilities:**

```ts
import {
	defaultFormatPrice, // (cents: number) => string — "12.99"
	validateEmail, // (email, t) => string | null
	validateAddress, // (address, prefix, t) => CheckoutValidationError[]
	validateCustomerForm, // (data, t) => CheckoutValidationError[]
	validateLoginForm, // (data, t) => CheckoutValidationError[]
	createEmptyAddress, // () => CheckoutAddressData
	createEmptyCustomerFormData, // () => CheckoutCustomerFormData
	createEmptyLoginFormData, // () => CheckoutLoginFormData
} from "@marianmeres/stuic";
```

**Checkout Types:**

```ts
import type {
	CheckoutStep,
	CheckoutAddressData,
	CheckoutCustomerFormData,
	CheckoutLoginFormData,
	CheckoutOrderLineItem,
	CheckoutOrderTotals,
	CheckoutDeliveryOption,
	CheckoutDeliverySnapshot,
	CheckoutOrderData,
	CheckoutValidationError,
} from "@marianmeres/stuic";
```

---

### Display

#### `Avatar`

User avatar with fallback to initials or icon.

| Prop   | Type     | Default     | Description                           |
| ------ | -------- | ----------- | ------------------------------------- |
| `src`  | `string` | `undefined` | Image source                          |
| `alt`  | `string` | `""`        | Alt text / name for initials fallback |
| `size` | `number` | `40`        | Size in pixels                        |

```svelte
<Avatar src="/photo.jpg" alt="John Doe" size={48} />
<Avatar alt="John Doe" />
<!-- Shows "JD" initials -->
```

#### `UserAvatarMenu`

Thin wrapper around `Avatar` + `DropdownMenu` for the "user avatar in the header → small menu" pattern. Renders sensibly in both authenticated (header tile, View profile, color-scheme toggle, Logout) and unauthenticated (Login, Register) states from the same trigger position. Built-in color-scheme item calls `ColorScheme.toggle()`; all other actions are consumer callbacks. No auth/router/i18n ownership.

| Prop             | Type                                          | Default | Description                                                                                                 |
| ---------------- | --------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| `identity`       | `UserAvatarMenuIdentity \| null`              | `null`  | `{ email, name?, src?, roles? }`. `null` → unauth mode.                                                     |
| `actions`        | `UserAvatarMenuActions`                       | `{}`    | `onProfile`, `onSettings`, `onLogout`, `onLoginOrRegister`, `onLogin`, `onRegister`. Missing → item hidden. |
| `labels`         | `UserAvatarMenuLabels`                        | English | Translated strings for built-in items.                                                                      |
| `colorScheme`    | `boolean \| { enabled?, onToggle?, isDark? }` | `true`  | Built-in dark/light toggle. `false` to disable.                                                             |
| `showHeaderTile` | `boolean`                                     | `true`  | Render the avatar+email tile (auth only).                                                                   |
| `compact`        | `boolean`                                     | `false` | Opt-in: header tile without its avatar (name / email only), tighter padding.                                |
| `showRoles`      | `boolean`                                     | `false` | Render `identity.roles` under the email.                                                                    |
| `extraItems`     | `DropdownMenuItem[]`                          | —       | Appended to the standard item set.                                                                          |
| `items`          | `DropdownMenuItem[]`                          | —       | Full override of the item list (trigger + shell still render).                                              |
| `avatar`         | `Partial<AvatarProps>`                        | —       | Forwarded to the trigger Avatar (and header-tile Avatar).                                                   |
| `position`       | `DropdownMenuPosition`                        | —       | Forwarded to `DropdownMenu`.                                                                                |
| `classDropdown`  | `string`                                      | —       | Forwarded.                                                                                                  |
| `trigger`        | `Snippet<[{ isOpen, toggle, triggerProps }]>` | —       | Custom trigger snippet (replaces default `Avatar`).                                                         |
| `headerTile`     | `Snippet<[{ identity }]>`                     | —       | Custom header-tile snippet.                                                                                 |

```svelte
<!-- Authenticated -->
<UserAvatarMenu
	identity={{ email: user.email }}
	actions={{
		onProfile: () => goto("/me"),
		onLogout: () => goto("/logout"),
	}}
/>

<!-- Unauthenticated -->
<UserAvatarMenu
	actions={{
		onLogin: () => openLoginModal(),
		onRegister: () => openRegisterModal(),
	}}
/>
```

CSS tokens: `--stuic-user-avatar-menu-trigger-{radius,opacity-hover,outline-color}`, `--stuic-user-avatar-menu-header-{gap,padding,margin-bottom,bg,color,radius}`, `--stuic-user-avatar-menu-header-email-{font-size,color}`, `--stuic-user-avatar-menu-header-roles-{font-size,color,opacity}`. Header tile defaults to `--stuic-color-muted` bg + `--stuic-color-muted-foreground` text; long email/name/roles truncate with ellipsis.

#### `Pill`

Inline rounded badge/tag/chip with intent + variant + size system. Polymorphic: renders as `<span>` (default), `<a>` (when `href` set), or `<button>` (when `onclick` set).

| Prop             | Type                                                                         | Default  | Description                                      |
| ---------------- | ---------------------------------------------------------------------------- | -------- | ------------------------------------------------ |
| `intent`         | `"primary" \| "accent" \| "destructive" \| "warning" \| "success" \| "info"` | -        | Semantic color                                   |
| `variant`        | `"solid" \| "outline" \| "ghost" \| "soft" \| "link"`                        | `"soft"` | Visual treatment                                 |
| `size`           | `"sm" \| "md" \| "lg"`                                                       | `"md"`   | Pill size                                        |
| `roundedFull`    | `boolean`                                                                    | `true`   | Fully rounded (9999px). `false` → element radius |
| `block`          | `boolean`                                                                    | `false`  | Block-level flex (full width)                    |
| `dot`            | `boolean`                                                                    | `false`  | Status dot before content                        |
| `dismissible`    | `boolean`                                                                    | `false`  | Built-in X dismiss button                        |
| `ondismiss`      | `(e: MouseEvent) => void`                                                    | -        | Called when X clicked (stops propagation)        |
| `active`         | `boolean`                                                                    | `false`  | Selected state (filter-chip)                     |
| `muted`          | `boolean`                                                                    | `false`  | Lower opacity                                    |
| `href`, `target` | `string`                                                                     | -        | Render as `<a>`                                  |
| `onclick`        | `(e: MouseEvent) => void`                                                    | -        | Render as `<button>`                             |
| `contentBefore`  | `THC`                                                                        | -        | Content before children                          |
| `contentAfter`   | `THC`                                                                        | -        | Content after children                           |

```svelte
<Pill intent="success" dot>Online</Pill>
<Pill intent="primary" dismissible ondismiss={() => removeTag()}>tag</Pill>
<Pill intent="accent" href="/profile">Profile</Pill>
<Pill intent="warning" variant="outline" active onclick={toggle}>Filter</Pill>
```

CSS tokens: `--stuic-pill-radius`, `--stuic-pill-font-family`, `--stuic-pill-font-weight`, `--stuic-pill-gap`, `--stuic-pill-dot-size`, `--stuic-pill-ring-{width,color}`, `--stuic-pill-{padding-x,padding-y,font-size,min-height}-{sm,md,lg}`.

#### `KbdShortcut`

Keyboard shortcut display.

```svelte
<KbdShortcut keys={["Ctrl", "K"]} />
```

#### `Carousel`

Image/content slider with scroll snap, keyboard navigation, wheel scroll, optional arrows, and active item tracking via IntersectionObserver.

| Prop                 | Type                                          | Default     | Description                                     |
| -------------------- | --------------------------------------------- | ----------- | ----------------------------------------------- |
| `items`              | `CarouselItem[]`                              | required    | Array of carousel items                         |
| `itemsPerView`       | `number`                                      | `1`         | Number of items visible per view                |
| `peekPercent`        | `number`                                      | `0`         | Percentage of next item to show as peek (0-50)  |
| `gap`                | `number \| string`                            | `undefined` | Gap between items                               |
| `trackActive`        | `boolean`                                     | `false`     | Enable active item tracking                     |
| `syncActiveOnScroll` | `boolean`                                     | `false`     | Sync active item based on scroll position       |
| `activeIndex`        | `number`                                      | `0`         | Currently active item index (bindable)          |
| `value`              | `string \| number`                            | `undefined` | Currently active item ID (bindable)             |
| `snap`               | `boolean`                                     | `true`      | Enable scroll snap behavior                     |
| `snapAlign`          | `"start" \| "center" \| "end"`                | `"start"`   | Snap alignment                                  |
| `keyboard`           | `boolean`                                     | `true`      | Enable keyboard navigation (arrows, Home, End)  |
| `loop`               | `boolean`                                     | `false`     | Allow cycling from last to first and vice versa |
| `scrollBehavior`     | `ScrollBehavior`                              | `"smooth"`  | Scroll behavior for programmatic navigation     |
| `scrollbar`          | `boolean`                                     | `true`      | Show scrollbar on hover                         |
| `wheelScroll`        | `boolean`                                     | `true`      | Enable horizontal scrolling via mouse wheel     |
| `arrows`             | `boolean`                                     | `false`     | Show prev/next arrow buttons                    |
| `minItemWidth`       | `number`                                      | `undefined` | Minimum item width (px) for auto-fit            |
| `onActiveChange`     | `(item: CarouselItem, index: number) => void` | —           | Callback when active item changes               |
| `renderItem`         | `Snippet<[{ item, index, active }]>`          | —           | Custom render snippet for items                 |

**Methods:** `goTo(index)`, `goToId(id)`, `next()`, `previous()`

```svelte
<Carousel items={slides} itemsPerView={3} gap={16} arrows trackActive syncActiveOnScroll>
	{#snippet renderItem({ item, index, active })}
		<img src={item.data.src} alt={item.data.alt} />
	{/snippet}
</Carousel>
```

#### `AnimatedElipsis`

Animated loading dots ("...").

#### `IconSwap`

Swap visibility between N states with opacity transitions. Commonly used for hamburger/X icon toggle, but supports any content.

| Prop         | Type                       | Default  | Description                                       |
| ------------ | -------------------------- | -------- | ------------------------------------------------- |
| `states`     | `Array<string \| Snippet>` | required | Array of visual states (HTML strings or Snippets) |
| `active`     | `number`                   | `0`      | Index of the currently visible state (bindable)   |
| `duration`   | `number`                   | `300`    | Transition duration in ms                         |
| `easing`     | `string`                   | `"ease"` | CSS transition-timing-function                    |
| `stateClass` | `string`                   | —        | Additional CSS classes for each state wrapper     |

**CSS Variables:** `--stuic-icon-swap-duration`, `--stuic-icon-swap-easing`

```svelte
<script>
	import { IconSwap } from "@marianmeres/stuic";
	import { iconMenu, iconX } from "@marianmeres/stuic";
	let isOpen = $state(false);
</script>

<button onclick={() => (isOpen = !isOpen)}>
	<IconSwap active={isOpen ? 1 : 0} states={[iconMenu(), iconX()]} />
</button>
```

#### `DataTable`

Responsive data table with paging, row selection, batch actions, and mobile card view.

| Prop               | Type                                          | Default  | Description                                                  |
| ------------------ | --------------------------------------------- | -------- | ------------------------------------------------------------ |
| `columns`          | `DataTableColumn<T>[]`                        | required | Column definitions                                           |
| `data`             | `T[]`                                         | required | Row data objects                                             |
| `getRowId`         | `(row: T, index: number) => string \| number` | index    | Unique row ID extractor                                      |
| `paging`           | `PagingCalcResult`                            | —        | Paging calculation from `@marianmeres/paging-store`          |
| `onPageChange`     | `(offset: number) => void`                    | —        | Page navigation callback                                     |
| `showPager`        | `boolean`                                     | `true`   | Render the built-in pager (`false` keeps `paging` data only) |
| `selectable`       | `boolean`                                     | `false`  | Enable row selection checkboxes                              |
| `selected`         | `Set<string \| number>`                       | —        | Bindable set of selected row IDs                             |
| `selectOnRowClick` | `boolean`                                     | `false`  | Toggle selection on row click                                |
| `onRowClick`       | `(row: T, index: number) => void`             | —        | Row click callback                                           |
| `loading`          | `boolean`                                     | `false`  | Show loading overlay                                         |
| `t`                | `TranslateFn`                                 | built-in | Translation function for i18n                                |

**Snippets:** `cell`, `batchActions`, `empty`, `mobileRow`

```svelte
<DataTable
	columns={[
		{ key: "name", label: "Name" },
		{ key: "email", label: "Email" },
		{ key: "role", label: "Role", align: "center" },
	]}
	data={users}
	selectable
	bind:selected={selectedIds}
/>
```

#### `Gantt`

Horizontal schedule chart — project plans (task per row, progress, milestones) and resources (many bars per row, stacked where they overlap). Whole-day ranges, inclusive at both ends; day, week or month columns.

| Prop             | Type                            | Default    | Description                                                |
| ---------------- | ------------------------------- | ---------- | ---------------------------------------------------------- |
| `rows`           | `GanttRow[]`                    | required   | The rows, in display order                                 |
| `from` / `to`    | `IsoDate \| Date`               | bar extent | The window, inclusive at both ends                         |
| `unit`           | `"day" \| "week" \| "month"`    | `"day"`    | Column granularity                                         |
| `unitWidth`      | `number \| "fit"`               | `2.5rem`   | **Minimum** column width in px; `"fit"` drops the minimum  |
| `today`          | `IsoDate \| Date \| null`       | today      | The marker line's day; `null` removes it                   |
| `labels`         | `boolean`                       | auto       | Left label column — on when any row has a `label`          |
| `barLabels`      | `"inside" \| "after" \| "none"` | `"inside"` | Where a bar's own label is drawn                           |
| `overlap`        | `"line" \| "stack"`             | `"line"`   | `"stack"`: bars that share a day get lanes of their own    |
| `onSelect`       | `(detail) => void`              | —          | Bar click; also what turns bars into focusable `<button>`s |
| `onSelectRange`  | `(detail) => void`              | —          | Click or mouse drag on a row's track: the dates it covered |
| `onMoveBar`      | `(detail) => void`              | —          | A bar was dropped in a new place (mouse only)              |
| `moveAcrossRows` | `boolean \| "only"`             | `false`    | With `onMoveBar`: into other rows too, or `"only"` those   |
| `renderRowStrip` | `Snippet<[{ row, column, … }]>` | —          | One cell per column under every row's track                |
| `invalid`        | `Snippet<[GanttAxisProblem]>`   | message    | Replaces the chart when the window cannot be drawn         |
| `t`              | `TranslateFn`                   | English    | That built-in message (see `createGanttT`)                 |

```svelte
<Gantt
	rows={[
		{
			label: "Design",
			bars: [
				{
					from: "2026-09-07",
					to: "2026-09-18",
					label: "Wireframes",
					intent: "primary",
					progress: 0.65,
				},
			],
		},
		{
			label: "Launch",
			bars: [
				{ from: "2026-10-15", milestone: true, label: "Go live", intent: "success" },
			],
		},
	]}
	onSelect={(d) => console.log(d.row.label, d.bar.from)}
/>
```

`overlap="stack"` hands out lanes by the bars' dates, first free one first; two bars that only touch share one, and the row grows with its lanes. An `inset` bar stays on the lane of the bar it lies inside. Each bar has `data-lane`.

`renderRowStrip` (with `renderRowStripLabel` for the left column's cell beside it) is for numbers per column, such as "2 of 3 booked". It is inside the row but not a part of its track: a press there selects nothing, a bar dropped there lands in the row.

`onSelectRange` gets `{ from, to, days, row, rowIndex, via }`: whole columns, inclusive, in the row where the drag started, and whether it was a `"click"` (or a tap) or a `"drag"`. Bars with a click of their own keep it.

`onMoveBar` gets `{ bar, barIndex, row, rowIndex, toRow, toRowIndex, from, to, shiftDays }`. A bar moves by whole days at every `unit` and keeps its length. The chart never changes `rows`: update them in the callback (before saving, not after), or the bar is back where it was. `moveAcrossRows="only"` changes the row and never the days: `shiftDays` is `0`, and the row's `label` shows at the pointer in place of the dates. `bar.movable: false` pins one bar, `disabled` ones never move. Bars of a row with the same `bar.group` are drawn moving together, but the callback comes once, for the grabbed one: shift the others by `shiftDays`.

For both: Esc cancels, the chart scrolls at its edges, and only a mouse drags (a finger scrolls the chart, its tap still selects). There is no keyboard equivalent, so keep a button or a form for the same thing.

The geometry is exported separately for axis-aligned overlays: `buildGanttAxis`, `placeRange`, `placePoint`, `dayToFraction`, `boundsOf`.

A window that cannot be drawn (more than `GANTT_MAX_COLUMNS` = 2000 columns at the current `unit`, `from` after `to`, an end that is not a date) does not throw in the component: the frame stays and holds the `invalid` snippet, or a short message through `t`, with `data-invalid="<reason>"` on the root. `ganttAxisProblem(from, to, { unit, weekStartsOn })` answers the same question before rendering: `null`, or `{ reason: "too-many-columns", columns, limit }` / `{ reason: "backwards" }` / `{ reason: "invalid-date", which }`. `buildGanttAxis` itself still throws on all three. i18n: `createGanttT`, `GANTT_MESSAGES_EN`, `GANTT_MESSAGES_SK`.

#### `CodeBlock`

Copyable code sample: a bordered box with a header (the language or a file name, or tabs for several samples, + a borderless `CopyButton`) over a `<pre><code>`. Rendered as text; copies exactly what is shown. JSON, HTTP and shell are syntax-highlighted by default with the CSS Custom Highlight API (no markup, no dependency; plain text where unsupported). The root carries `not-prose`.

| Prop              | Type                              | Default | Description                                                                           |
| ----------------- | --------------------------------- | ------- | ------------------------------------------------------------------------------------- |
| `code`            | `string`                          | —       | The sample (ignored with `samples`)                                                   |
| `lang`            | `string`                          | —       | Header label, what is highlighted, `data-lang`, `language-{lang}` class               |
| `title`           | `THC`                             | —       | Header label in place of `lang`; with `samples`, shown before the tabs                |
| `samples`         | `CodeBlockSample[]`               | —       | `{ code, lang?, label?, id?, highlightLines?, copyText? }[]` behind tabs              |
| `active`          | `string`                          | —       | Shown sample's id (bindable) — share one bound value to sync blocks                   |
| `highlight`       | `boolean \| CodeBlockHighlighter` | `true`  | Built-in `highlightCode`, your own `(code, lang) => [start, end, type][]`, or off     |
| `lineNumbers`     | `boolean`                         | `false` | Line numbers (not selectable, not copied); `lineNumbersStart` offsets them            |
| `highlightLines`  | `number[] \| string`              | —       | Lines to mark, as positions in the sample (`"1, 3-5"`)                                |
| `collapsedLines`  | `number`                          | —       | Collapse longer samples to N lines with a "Show all N lines" toggle (`bind:expanded`) |
| `verbatim`        | `boolean`                         | `false` | Keep `code` as given (default: drop blank end lines and the shared indent)            |
| `wrap`            | `boolean`                         | `false` | Soft-wrap instead of scrolling horizontally                                           |
| `copy`            | `boolean`                         | `true`  | Render the copy button                                                                |
| `copyButtonProps` | `Partial<CopyButtonProps>`        | —       | Pass-through to the `CopyButton`; its `text` overrides what is copied                 |
| `t`               | `TranslateFn`                     | English | `createCodeBlockT(CODE_BLOCK_MESSAGES_SK)` — also localizes the copy button           |

Class slots: `class`, `classHeader`, `classTitle`, `classTabs`, `classTab`, `classPre`, `classCode`, `classLine`, `classFooter`, `classToggle`. Also exported: `highlightCode`, `highlightJson`, `highlightHttp`, `highlightShell`, `HIGHLIGHT_CODE_LANGS`, types `CodeBlockSample`, `CodeBlockToken`, `CodeBlockTokenType`, `CodeBlockHighlighter`.

```svelte
<CodeBlock lang="bash" code={quickstart} />
<CodeBlock lang="json" title="deno.json" code={config} lineNumbers highlightLines="2-3" />
<CodeBlock title="Create an item" {samples} bind:active={language} collapsedLines={15} />
```

#### `ListGroup`

Bordered, rounded box of rows split by hairlines, with an optional header (title + aside) and footer. Each row is one wrapping flex line of parts; `data-grow` on the part that should absorb the slack. Generic over the item type.

| Prop         | Type                                   | Default | Description                                                            |
| ------------ | -------------------------------------- | ------- | ---------------------------------------------------------------------- |
| `items`      | `T[]`                                  | —       | The rows (without `renderItem`, each renders as `THC`)                 |
| `renderItem` | `Snippet<[{ item, index }]>`           | —       | Row content                                                            |
| `children`   | `Snippet`                              | —       | Hand-written `<li>`s instead of `items` (styled identically)           |
| `getItemId`  | `(item, index) => string \| number`    | index   | Keyed identity                                                         |
| `itemProps`  | `(item, index) => ListGroupItemProps`  | —       | Attributes (`data-*`, `class`) on each `<li>`                          |
| `itemHref`   | `(item, index) => string \| undefined` | —       | Makes the whole row a link                                             |
| `title`      | `THC`                                  | —       | Header start side; labels the list                                     |
| `titleLevel` | `1…6`                                  | —       | Render the title as `<hN>` (semantics only)                            |
| `aside`      | `THC`                                  | —       | Header end side                                                        |
| `footer`     | `THC`                                  | —       | A line under the rows                                                  |
| `empty`      | `THC`                                  | —       | Replaces the list when there are no rows; without it, nothing renders  |
| `listProps`  | `ListGroupListProps`                   | —       | Attributes for the `<ul>` (e.g. `aria-label` when there is no `title`) |

```svelte
<ListGroup
	class="text-sm"
	items={lines}
	getItemId={(l) => l.id}
	itemProps={(l) => ({ "data-line": l.id })}
	title="Loose items"
	aside="70 pc"
	empty="Nothing booked yet."
>
	{#snippet renderItem({ item })}
		<span class="font-mono">{item.code}</span>
		<span data-grow>{item.name}</span>
		<span>×{item.qty}</span>
	{/snippet}
</ListGroup>
```

#### `ImageCycler`

Auto-cycling image carousel with fade transitions. Preloads next image before displaying. Supports custom title/description snippets.

| Prop                 | Type                     | Default   | Description                                        |
| -------------------- | ------------------------ | --------- | -------------------------------------------------- |
| `images`             | `ImageCyclerImage[]`     | required  | Array of images to cycle through                   |
| `fit`                | `ImageCyclerFit`         | `"cover"` | CSS object-fit: `"cover"`, `"contain"`, `"fill"`   |
| `minWait`            | `number`                 | `3000`    | Minimum wait (ms) before next image                |
| `transitionDuration` | `number`                 | `500`     | Fade transition duration (ms)                      |
| `onclick`            | `(image, index) => void` | —         | Click handler                                      |
| `title`              | `Snippet`                | —         | Custom title snippet `({ image, index, onclick })` |
| `description`        | `Snippet`                | —         | Custom description snippet                         |

```ts
interface ImageCyclerImage {
	src: string;
	alt?: string;
	title?: string;
	description?: string;
	[key: string]: unknown;
}
```

#### `PhoneFrame`

Phone-shaped bezel around a screenshot (`src`) or any content (`children`). Block-level, sized with `class`; the screen is locked to a `390 / 844` ratio unless `screenHeight` turns it into a fixed-height window showing the top of the content. With `href` the whole frame is a link.

| Prop            | Type                            | Default  | Description                                                                 |
| --------------- | ------------------------------- | -------- | --------------------------------------------------------------------------- |
| `src`           | `string`                        | —        | Screenshot URL (`object-fit: cover`, anchored to the top)                   |
| `alt`           | `string`                        | `""`     | Alt text; the link's accessible name with `href`                            |
| `width`         | `number \| string`              | —        | Intrinsic pixel width of the screenshot (`<img width>`), not the frame size |
| `height`        | `number \| string`              | —        | Intrinsic pixel height of the screenshot (`<img height>`)                   |
| `srcset`        | `string`                        | —        | `<img srcset>` pass-through                                                 |
| `sizes`         | `string`                        | —        | `<img sizes>` pass-through                                                  |
| `loading`       | `"lazy" \| "eager"`             | `"lazy"` | `eager` for a hero screenshot                                               |
| `fetchpriority` | `"high" \| "low" \| "auto"`     | —        | `<img fetchpriority>` pass-through                                          |
| `children`      | `Snippet`                       | —        | Custom screen content; takes precedence over `src`                          |
| `href`          | `string`                        | —        | Renders `<a>` instead of `<div>`                                            |
| `target`        | `string`                        | —        | Link target                                                                 |
| `rel`           | `string`                        | —        | Link rel; `"noopener"` by default when `target` is `"_blank"`               |
| `aspectRatio`   | `string \| number`              | token    | Screen `aspect-ratio` (`"390 / 844"`); ignored while `screenHeight` is set  |
| `screenHeight`  | `string`                        | —        | Fixed screen height: a clipped window of the top of the content             |
| `notch`         | `"none" \| "island" \| "notch"` | `"none"` | Camera cutout over the top of the screen                                    |
| `classScreen`   | `string`                        | —        | Classes for the screen (clipping window)                                    |
| `classImage`    | `string`                        | —        | Classes for the `<img>`                                                     |

#### `ThemePreview`

Theme token showcase, drawn as a mock page (header, sidebar, footer) around the token sections.

| Prop               | Type          | Default | Description                                                                 |
| ------------------ | ------------- | ------- | --------------------------------------------------------------------------- |
| `bare`             | `boolean`     | `false` | Only the token sections: no header / sidebar / footer, no border or padding |
| `highlightIntents` | `IntentKey[]` | all six | Which intents get a "Highlighted Content" box, in order; `[]` drops it      |
| `showLabels`       | `boolean`     | `true`  | Section labels                                                              |
| `showInputs`       | `boolean`     | `true`  | Input examples                                                              |
| `compact`          | `boolean`     | `false` | Reduced spacing around the mock page                                        |

Snippets `header`, `sidebar`, `footer` replace those parts (not rendered when `bare`).

---

### Utility Components

#### `Book`

Interactive book/flipbook reader with 3D CSS page flip animation, zoom, pan, swipe, clickable areas, and responsive single-page mode.

| Prop             | Type                                                       | Default       | Description                              |
| ---------------- | ---------------------------------------------------------- | ------------- | ---------------------------------------- |
| `pages`          | `BookPage[]`                                               | required      | Ordered array of book pages              |
| `baseUrl`        | `string`                                                   | `undefined`   | Fallback base URL for relative page src  |
| `activeSpread`   | `number`                                                   | `0`           | Currently active spread index (bindable) |
| `keyboard`       | `boolean`                                                  | `true`        | Enable keyboard navigation               |
| `swipe`          | `boolean`                                                  | `true`        | Enable swipe gesture navigation          |
| `duration`       | `number`                                                   | `500`         | Flip animation duration in ms            |
| `zoom`           | `boolean`                                                  | `true`        | Enable zoom capability                   |
| `zoomLevels`     | `readonly number[]`                                        | `[1,1.5,2,3]` | Discrete zoom levels                     |
| `clampPan`       | `boolean`                                                  | `false`       | Clamp panning within bounds              |
| `singlePage`     | `boolean`                                                  | `false`       | Force single-page layout                 |
| `responsive`     | `boolean`                                                  | `true`        | Auto-switch to single-page when narrow   |
| `onSpreadChange` | `(spread: BookSpread, index: number) => void`              | —             | Callback when active spread changes      |
| `onPageClick`    | `(data: { page: BookPage; x: number; y: number }) => void` | —             | Callback on page click (coordinates 0–1) |
| `onAreaClick`    | `(data: { area: BookPageArea; page: BookPage }) => void`   | —             | Callback when clickable area is clicked  |
| `renderPage`     | `Snippet<[{ page, position }]>`                            | —             | Custom page render snippet               |

**Exported helpers:** `buildSpreads(pages)`, `buildSinglePageSpreads(pages)`, `buildSheets(spreads)`, `computeBookPageSize(pages)`

**Types:** `BookPage`, `BookPageArea`, `BookSpread`, `BookSheet`, `BookCollection`

```svelte
<Book
	pages={[
		{ id: 1, src: "/cover.jpg", width: 800, height: 1100 },
		{ id: 2, src: "/page1.jpg", width: 800, height: 1100 },
		{ id: 3, src: "/page2.jpg", width: 800, height: 1100 },
	]}
	bind:activeSpread
/>
```

#### `BookResponsive`

Responsive wrapper around Book that intelligently switches between book mode (dual/single-page) and an inline asset preview mode based on container width. Inherits all Book props except `responsive` and `singlePage` (managed internally).

| Prop              | Type                 | Default     | Description                                                        |
| ----------------- | -------------------- | ----------- | ------------------------------------------------------------------ |
| `minPageWidth`    | `number`             | `150`       | Min page width (px) before switching to single-page                |
| `debounce`        | `number`             | `150`       | Resize debounce delay in ms                                        |
| `inlineThreshold` | `number`             | `480`       | Container width (px) below which switches to inline (0 = disabled) |
| `forceInline`     | `boolean`            | `false`     | Force inline asset preview mode                                    |
| `noPrevNext`      | `boolean`            | `false`     | Hide prev/next arrow buttons                                       |
| `classControls`   | `string`             | `undefined` | Custom class for prev/next buttons                                 |
| `noModeSwitch`    | `boolean`            | `false`     | Hide the book/inline toggle button                                 |
| `initialMode`     | `"book" \| "inline"` | `undefined` | Override auto-detection on mount                                   |

**Exported utility:** `bookPagesToAssets(pages)` — Converts `BookPage[]` to `AssetPreview[]` for inline mode.

```svelte
<BookResponsive pages={bookPages} inlineThreshold={600} onAreaClick={handleAreaClick} />
```

#### `Circle`

SVG-based circular progress indicator (a Svelte wrapper around the [`svgCircle`](#svgcircleoptions)
utility). The svg fills its container over a fixed `100x100` viewBox, so the container
sets the size and `strokeWidth` is in viewBox units. The stroke is `currentColor`.

| Prop                    | Type      | Default | Description                                                      |
| ----------------------- | --------- | ------- | ---------------------------------------------------------------- |
| `completeness`          | `number`  | `1`     | Progress from 0 to 1 (clamped)                                   |
| `strokeWidth`           | `number`  | `10`    | Stroke width in viewBox units (radius = `50 - strokeWidth / 2`)  |
| `strokeWidthRatio`      | `number`  | `0`     | Caps `strokeWidth` at this fraction of the radius (`0` = no cap) |
| `bgStrokeColor`         | `string`  | -       | CSS color of the background ring behind the arc                  |
| `roundedEdges`          | `boolean` | `true`  | Rounded (vs butt) stroke line caps                               |
| `rotate`                | `number`  | `0`     | Rotation in degrees (arc starts at 3 o'clock; `-90` = top)       |
| `animateCompletenessMs` | `number`  | `0`     | CSS transition duration on `stroke-dashoffset` (ms)              |
| `class` / `style`       | `string`  | -       | Container div class / inline style                               |
| `circleClass`           | `string`  | -       | Classes for the `<svg>` element                                  |
| `circleStyle`           | `string`  | -       | Inline styles for the `<circle>` element                         |

```svelte
<Circle completeness={0.75} rotate={-90} bgStrokeColor="#e5e5e5" class="size-16" />
```

#### `H`

Semantic heading element (h1-h6) with separate visual and semantic levels.

| Prop          | Type  | Default     | Description                                  |
| ------------- | ----- | ----------- | -------------------------------------------- |
| `level`       | `1-6` | `2`         | Semantic heading level                       |
| `renderLevel` | `1-6` | `undefined` | Visual heading level (overrides visual size) |

#### `Separator`

Horizontal or vertical separator line with optional decorative `aria-hidden` mode.

| Prop          | Type                         | Default        | Description           |
| ------------- | ---------------------------- | -------------- | --------------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | Separator orientation |

#### `ColorScheme`

Dark/light mode toggle management. Includes `ColorSchemeLocal` (localStorage-based) and `ColorSchemeSystemAware` (system preference sync — at first paint and live, while no preference is stored). Three-state support: reactive `ColorScheme.preference` (`"system" | "light" | "dark"`), `ColorScheme.setPreference()`, and `ColorScheme.configure({ followSystem })`.

`ColorSchemeSwitcher` is the ready-made control: a System / Light / Dark radiogroup, or with `variant="cycle"` one button that steps through them. Props: [ColorScheme](./src/lib/components/ColorScheme/README.md#colorschemeswitcher).

#### `Thc`

Flexible content renderer that accepts text, HTML, components, or snippets (THC = Text/Html/Component).

#### `HoverExpandableWidth`

Element that expands width on hover with delayed transitions and shadow effects.

#### `AssetsPreview`

Modal-based asset/file preview gallery with zoom, pan, pinch-zoom, swipe navigation, clickable area overlays, and download controls. Opens in a full-screen ModalDialog.

| Prop               | Type                                                                 | Default     | Description                               |
| ------------------ | -------------------------------------------------------------------- | ----------- | ----------------------------------------- |
| `assets`           | `string[] \| AssetPreview[]`                                         | required    | Asset URLs or asset objects               |
| `baseUrl`          | `string`                                                             | `undefined` | Fallback base URL for relative asset URLs |
| `modalClassDialog` | `string`                                                             | `undefined` | CSS class for the modal dialog            |
| `modalClass`       | `string`                                                             | `undefined` | CSS class for the modal container         |
| `classControls`    | `string`                                                             | `undefined` | CSS class for control buttons             |
| `t`                | `TranslateFn`                                                        | built-in    | Translation function                      |
| `onDelete`         | `(asset: AssetPreview, index: number, { close }) => void`            | —           | Delete handler (shows delete button)      |
| `onAreaClick`      | `(data: { area: AssetArea; asset: AssetPreviewNormalized }) => void` | —           | Callback for clickable area on image      |
| `noName`           | `boolean`                                                            | `false`     | Hide file name display                    |
| `clampPan`         | `boolean`                                                            | `true`      | Clamp panning within image bounds         |
| `noDownload`       | `boolean`                                                            | `false`     | Hide download button                      |
| `noPrevNext`       | `boolean`                                                            | `false`     | Hide prev/next arrows                     |
| `noZoom`           | `boolean`                                                            | `false`     | Disable all zooming                       |
| `noZoomButtons`    | `boolean`                                                            | `false`     | Hide zoom buttons (gestures still work)   |
| `noDots`           | `boolean`                                                            | `false`     | Never show pagination dots                |
| `noCurrentOfTotal` | `boolean`                                                            | `false`     | Never show "x / y" counter                |
| `prevNextBottom`   | `boolean`                                                            | `false`     | Render prev/next arrows at bottom         |

**Methods:** `open(index?)`, `close()`

**Types:** `AssetPreview`, `AssetPreviewUrlObj`, `AssetArea`

**Utility:** `getAssetIcon(ext)` — Returns icon function for file extension.

```svelte
<AssetsPreview
	assets={[
		{
			url: { full: "/photo.jpg", thumb: "/photo-thumb.jpg" },
			name: "Photo",
			type: "image/jpeg",
		},
		"/document.pdf",
	]}
	onDelete={(asset, i, { close }) => {
		deleteAsset(i);
		close();
	}}
/>
```

#### `AssetsPreviewInline`

Always-visible (non-modal) variant of AssetsPreview with the same zoom, pan, swipe, and area clicking features. For embedding asset galleries directly in layouts.

| Prop               | Type                                                                 | Default     | Description                               |
| ------------------ | -------------------------------------------------------------------- | ----------- | ----------------------------------------- |
| `assets`           | `string[] \| AssetPreview[]`                                         | required    | Asset URLs or asset objects               |
| `baseUrl`          | `string`                                                             | `undefined` | Fallback base URL for relative asset URLs |
| `initialIndex`     | `number`                                                             | `0`         | Starting asset index                      |
| `currentIndex`     | `number`                                                             | `0`         | Current display index (bindable)          |
| `class`            | `string`                                                             | `undefined` | Container CSS class                       |
| `classControls`    | `string`                                                             | `undefined` | CSS class for control buttons             |
| `t`                | `TranslateFn`                                                        | built-in    | Translation function                      |
| `onDelete`         | `(asset, index, { close }) => void`                                  | —           | Delete handler                            |
| `onAreaClick`      | `(data: { area: AssetArea; asset: AssetPreviewNormalized }) => void` | —           | Callback for clickable area on image      |
| `noName`           | `boolean`                                                            | `false`     | Hide file name display                    |
| `clampPan`         | `boolean`                                                            | `true`      | Clamp panning within bounds               |
| `noDownload`       | `boolean`                                                            | `false`     | Hide download button                      |
| `noPrevNext`       | `boolean`                                                            | `false`     | Hide prev/next arrows                     |
| `noZoom`           | `boolean`                                                            | `false`     | Disable all zooming                       |
| `noZoomButtons`    | `boolean`                                                            | `false`     | Hide zoom buttons (gestures still work)   |
| `noDots`           | `boolean`                                                            | `false`     | Never show pagination dots                |
| `noCurrentOfTotal` | `boolean`                                                            | `false`     | Never show "x / y" counter                |
| `prevNextBottom`   | `boolean`                                                            | `false`     | Render prev/next arrows at bottom         |

**Methods:** `goTo(index)`, `next()`, `previous()`

```svelte
<AssetsPreviewInline assets={imageUrls} bind:currentIndex />
```

#### `Card`

Flexible, responsive card with image, title, description, footer, and interactive states. Renders as `<a>`, `<button>`, or `<div>` depending on props.

| Prop                  | Type          | Default      | Description                                       |
| --------------------- | ------------- | ------------ | ------------------------------------------------- |
| `image`               | `string`      | —            | Image URL                                         |
| `imageAlt`            | `string`      | `""`         | Alt text                                          |
| `eyebrow`             | `THC`         | —            | Small label above title                           |
| `title`               | `THC`         | —            | Card title                                        |
| `description`         | `THC`         | —            | Short description                                 |
| `variant`             | `CardVariant` | `"vertical"` | `"vertical"` or `"horizontal"` layout             |
| `href`                | `string`      | —            | Renders as `<a>`                                  |
| `onclick`             | `(e) => void` | —            | Renders as `<button>`                             |
| `disabled`            | `boolean`     | `false`      | Disable interaction                               |
| `horizontalThreshold` | `number`      | `480`        | Width (px) to auto-switch to vertical; 0 disables |

```svelte
<Card
	image="/photo.jpg"
	eyebrow="New"
	title="Product Name"
	description="A brief description."
	href="/products/1"
>
	{#snippet renderFooter()}
		<Button variant="ghost" size="sm">Details</Button>
	{/snippet}
</Card>
```

Snippets: `children`, `renderImage({ image, imageAlt })`, `renderBadge`, `renderContent({ eyebrow?, title?, description? })`, `renderFooter`.

Exports: `Card`, `CardProps`, `CardVariant`.

CSS tokens: `--stuic-card-bg`, `--stuic-card-bg-hover`, `--stuic-card-border`, `--stuic-card-border-hover`, `--stuic-card-padding`, `--stuic-card-content-gap`, `--stuic-card-image-aspect-ratio`, `--stuic-card-image-object-fit`, `--stuic-card-image-width-horizontal`, `--stuic-card-radius`, `--stuic-card-shadow`, `--stuic-card-shadow-hover`, `--stuic-card-ring-width`, `--stuic-card-ring-color`, `--stuic-card-eyebrow-font-size`, `--stuic-card-title-font-size`, `--stuic-card-title-font-weight`, `--stuic-card-description-font-size`, `--stuic-card-opacity-disabled`.

#### `Tree`

Accessible, keyboard-navigable hierarchical tree view with optional drag-and-drop reordering, expand/collapse, and localStorage persistence.

| Prop              | Type                                      | Default  | Description                          |
| ----------------- | ----------------------------------------- | -------- | ------------------------------------ |
| `items`           | `TreeNodeDTO<T>[]`                        | required | Tree data                            |
| `renderItem`      | `Snippet<[item, depth, isExpanded]>`      | —        | Custom item content                  |
| `renderIcon`      | `Snippet<[item, depth, isExpanded]>`      | —        | Custom item icon                     |
| `activeId`        | `string`                                  | —        | Selected item ID                     |
| `isActive`        | `(item) => boolean`                       | —        | Custom active check                  |
| `onSelect`        | `(item) => void`                          | —        | Item selection callback              |
| `onToggle`        | `(item, expanded) => void`                | —        | Branch toggle callback               |
| `sort`            | `(a, b) => number`                        | —        | Sort comparator (per-level)          |
| `defaultExpanded` | `boolean`                                 | `false`  | Default expand state                 |
| `expandedIds`     | `Set<string>`                             | —        | Initially expanded IDs               |
| `persistState`    | `boolean`                                 | `false`  | Save expand state to localStorage    |
| `draggable`       | `boolean`                                 | `false`  | Enable drag-and-drop                 |
| `isDraggable`     | `(item) => boolean`                       | —        | Per-item drag control                |
| `isDropTarget`    | `(item) => boolean`                       | —        | Per-item drop target control         |
| `onMove`          | `(event: TreeMoveEvent) => void \| false` | —        | Drop handler; return false to reject |
| `dragExpandDelay` | `number`                                  | `800`    | Auto-expand delay (ms) on drag hover |

```svelte
<Tree
	items={treeData}
	activeId={selectedId}
	onSelect={(item) => (selectedId = item.id)}
	draggable
	onMove={handleMove}
>
	{#snippet renderItem(item, depth, isExpanded)}
		<span>{item.value}</span>
	{/snippet}
</Tree>
```

Keyboard: Arrow keys (up/down/left/right), Enter/Space, Home/End.

Exports: `Tree`, `TreeProps`, `TreeMoveEvent`, `TreeDropPosition`, `TreeNodeDTO`, `TREE_BASE_CLASSES`, `TREE_ITEM_CLASSES`, `TREE_CHILDREN_CLASSES`.

CSS tokens: `--stuic-tree-indent`, `--stuic-tree-item-padding-x`, `--stuic-tree-item-padding-y`, `--stuic-tree-item-height`, `--stuic-tree-item-font-size`, `--stuic-tree-item-gap`, `--stuic-tree-chevron-opacity`, `--stuic-tree-icon-opacity`, `--stuic-tree-item-opacity-dragging`, `--stuic-tree-item-bg`, `--stuic-tree-item-text`, `--stuic-tree-item-bg-hover`, `--stuic-tree-item-text-hover`, `--stuic-tree-item-bg-active`, `--stuic-tree-item-text-active`, `--stuic-tree-item-bg-focus`, `--stuic-tree-item-text-focus`, `--stuic-tree-drop-indicator-color`, `--stuic-tree-drop-indicator-height`, `--stuic-tree-item-bg-dragover`.

#### `X`

Styled SVG close/multiply icon with configurable stroke width.

---

## Actions

Svelte use-directives for reusable DOM behavior. Import from `@marianmeres/stuic`.

### `validate`

Form field validation with i18n support.

```svelte
<input
	use:validate={() => ({
		enabled: true,
		customValidator: (value) => {
			if (!value) return "Required";
			if (value.length < 3) return "Min 3 characters";
		},
		setValidationResult: (result) => {
			validationState = result;
		},
	})}
/>
```

### `focusTrap`

Keeps Tab and Shift+Tab inside an element (for modals/dialogs): from the last control the focus goes around to the first one, and back.

| Option           | Type      | Default | Description                                                        |
| ---------------- | --------- | ------- | ------------------------------------------------------------------ |
| `enabled`        | `boolean` | `true`  | Whether the trap is on                                             |
| `autoFocusFirst` | `boolean` | `true`  | Focus the first control on mount, and when the trap is switched on |

```svelte
<div use:focusTrap>
	<button>First</button>
	<button>Last</button>
</div>

<div use:focusTrap={{ enabled: isOpen, autoFocusFirst: false }}>...</div>
```

- The content is looked at when the key is pressed, so controls that are added, removed, enabled, disabled, shown or hidden later need nothing.
- Only controls that can take the focus count: not a disabled, hidden or inert one, and none with a negative `tabindex`. A radio group is one Tab stop.
- A scroll container with no control in it is part of the round where the browser makes it a Tab stop (Chromium does, so that the keyboard can scroll it). `tabindex="-1"` on the container leaves it out. Safari makes none a Tab stop: give such a container `tabindex="0"` (`Modal`, `ModalDialog`, `Drawer` and `AlertConfirmPrompt` do it for their own).
- A Tab that a control kept for itself with `event.preventDefault()` is left alone.
- The trap acts on the Tab key only, and only while the focus is inside the element. It does not hold the focus in an element with no control in it, and does not bring it back from outside.

### `autogrow`

Auto-resize textarea height to match content.

```svelte
<textarea use:autogrow />
```

### `autoscroll`

Auto-scroll a container to the bottom on content changes.

```svelte
<div use:autoscroll>
	{#each messages as msg}<p>{msg}</p>{/each}
</div>
```

### `dimBehind`

Dim everything behind a target element (simplified spotlight alternative).

```svelte
<div
	use:dimBehind={() => ({
		open: isDimmed,
		onHide: () => (isDimmed = false),
	})}
>
	Highlighted Element
</div>
```

### `fileDropzone`

Drag-and-drop file handling.

```svelte
<div
	use:fileDropzone={() => ({
		accept: "image/*",
		multiple: true,
		onDrop: (files) => handleFiles(files),
	})}
>
	Drop files here
</div>
```

### `highlightDragover`

Visual feedback (class toggle) on drag-over.

```svelte
<div use:highlightDragover>Drop target</div>
```

### `resizableWidth`

Make an element's width draggable. A thin wrapper over the `resizable` attachment (`axis: "x"`, see [Attachments](#attachments)) — the handle is a keyboard-operable `role="separator"`, `min` / `max` clamp, `key` persists.

```svelte
<div use:resizableWidth={() => ({ initial: 300, min: 200, max: 600, key: "sidebar" })}>
	Resizable
</div>
```

### `trim`

Auto-trim whitespace from input values.

```svelte
<input use:trim />
```

### `typeahead`

Advanced autocomplete behavior for inputs.

### `onSubmitValidityCheck`

Form-level submit validation.

```svelte
<form use:onSubmitValidityCheck>
	<input required />
	<button type="submit">Submit</button>
</form>
```

### `popover`

Anchored popover positioning.

```svelte
<button use:popover={{ content: "Popover text" }}> Hover me </button>
```

### `spotlight`

Spotlight/coach mark overlay that highlights a target element by dimming everything else behind a backdrop with a cutout hole. Includes built-in annotation support positioned next to the target.

**Options:**

| Option                 | Type                | Default     | Description                                                                                                                                                                            |
| ---------------------- | ------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`              | `boolean`           | `true`      | Whether the spotlight is enabled                                                                                                                                                       |
| `content`              | `THC \| null`       | `undefined` | Annotation content (string, {html}, {component, props}, snippet)                                                                                                                       |
| `position`             | `SpotlightPosition` | `"bottom"`  | Annotation placement relative to target                                                                                                                                                |
| `padding`              | `number`            | `8`         | Padding around target in the cutout (px)                                                                                                                                               |
| `borderRadius`         | `number`            | `8`         | Border radius of the cutout hole (px)                                                                                                                                                  |
| `class`                | `string`            | `undefined` | Custom class for annotation                                                                                                                                                            |
| `classBackdrop`        | `string`            | `undefined` | Custom class for backdrop                                                                                                                                                              |
| `offset`               | `string`            | `"0.5rem"`  | Annotation offset from target (CSS value)                                                                                                                                              |
| `closeOnEscape`        | `boolean`           | `true`      | Close on Escape key                                                                                                                                                                    |
| `closeOnBackdropClick` | `boolean`           | `true`      | Close on backdrop click                                                                                                                                                                |
| `scrollIntoView`       | `boolean`           | `true`      | Scroll target into view before showing                                                                                                                                                 |
| `open`                 | `boolean`           | `undefined` | Reactive programmatic control                                                                                                                                                          |
| `id`                   | `string`            | `undefined` | ID for registry-based control                                                                                                                                                          |
| `autoTrack`            | `boolean`           | `true`      | Per-frame rAF compare-loop that keeps the spotlight glued to its target through layout shifts caused by sibling/ancestor movement (not just resize/scroll). Set to `false` to opt out. |
| `onShow`               | `() => void`        | `undefined` | Callback when spotlight opens                                                                                                                                                          |
| `onHide`               | `() => void`        | `undefined` | Callback when spotlight hides                                                                                                                                                          |

**Registry functions:**

- `showSpotlight(id)` — Show a spotlight by ID
- `hideSpotlight(id)` — Hide a spotlight by ID
- `repositionSpotlight(id)` — Force re-measure and reposition the spotlight (use after layout shifts `autoTrack` can't observe, or when `autoTrack: false`)
- `isSpotlightOpen(id)` — Check if a spotlight is open

```svelte
<script>
	import { spotlight, showSpotlight } from "@marianmeres/stuic";
</script>

<!-- Attach to target, control via registry -->
<div
	use:spotlight={() => ({
		content: "Check out this feature!",
		position: "bottom",
		id: "intro",
	})}
>
	Target
</div>

<button onclick={() => showSpotlight("intro")}>Show</button>

<!-- Or control via reactive open prop -->
<div
	use:spotlight={() => ({
		content: { html: "<p>Step 1 of 3</p>" },
		open: tourStep === 1,
		onHide: () => {
			tourStep = 0;
		},
	})}
>
	Tour Target
</div>
```

### `tooltip`

Tooltip display from `aria-label`.

```svelte
<button use:tooltip aria-label="Save changes"> Save </button>
```

### `createTour` / `tourStep` (onboarding)

Multi-step onboarding tour built on the spotlight primitive. Define steps centrally, attach targets via `use:tourStep`.

**`createTour(options)`**

| Option           | Type                                | Default   | Description                                      |
| ---------------- | ----------------------------------- | --------- | ------------------------------------------------ |
| `steps`          | `TourStepDef[]`                     | required  | Tour step definitions                            |
| `waitForElement` | `number`                            | `500`     | Max wait (ms) for step element to appear         |
| `labels`         | `TourLabels`                        | defaults  | Default button labels (Next, Back, Skip, Finish) |
| `shell`          | `Snippet<[TourShellContext]>`       | —         | Custom shell snippet replacing default UI        |
| `closeOnEscape`  | `boolean`                           | `true`    | Press Escape to skip                             |
| `confirmSkip`    | `() => boolean \| Promise<boolean>` | —         | Guard before skipping (return `false` to cancel) |
| `storageKey`     | `string`                            | —         | Persist tour completion (skips on re-run)        |
| `storage`        | `"local" \| "session"`              | `"local"` | Storage backend for persistence                  |
| `onStart`        | `() => void`                        | —         | Called when tour starts                          |
| `onEnd`          | `() => void`                        | —         | Called when tour completes                       |
| `onSkip`         | `() => void`                        | —         | Called when tour is skipped                      |
| `onStepChange`   | `(step, index) => void`             | —         | Called on every step change                      |

**Returns:** `{ start(), next(), prev(), skip(), reset(), reposition(), active, currentStep, currentIndex, seen }`

`reposition()` forces the active step's spotlight to re-measure its target and re-apply the cutout/anchor. Useful after a layout shift the spotlight's auto-tracking can't observe (or when a step opted out of it).

`reset()` clears the `storageKey` result so `start()` will run the tour again; `seen` is that flag read back. Every `start()` re-resolves `selector` steps against the current DOM, so a tour whose targets remount between runs (a lazy tab, a route, a keyed block) points at the nodes that are on screen now. Targets registered through `use:tourStep` are left to the action, which already tracks their mount and unmount.

**`TourStepDef`:**

| Field          | Type                | Description                                                             |
| -------------- | ------------------- | ----------------------------------------------------------------------- |
| `id`           | `string`            | Unique ID (must match `use:tourStep`)                                   |
| `title`        | `string`            | Step title                                                              |
| `content`      | `THC`               | Step description (string/html/component)                                |
| `position`     | `SpotlightPosition` | Annotation placement                                                    |
| `padding`      | `number`            | Cutout padding (px)                                                     |
| `borderRadius` | `number`            | Cutout border radius (px)                                               |
| `onEnter`      | `() => void`        | Called when entering step                                               |
| `onLeave`      | `() => void`        | Called when leaving step                                                |
| `selector`     | `string`            | CSS selector to find the target element (alternative to `use:tourStep`) |

**`tourStep` action:** `use:tourStep={[tour, stepId]}`

```svelte
<script>
	import { createTour, tourStep } from "@marianmeres/stuic";

	const tour = createTour({
		steps: [
			{ id: "header", title: "Welcome", content: "This is the top." },
			{ id: "save-btn", title: "Save", content: "Click here to save." },
		],
		storageKey: "intro-tour",
		onEnd: () => console.log("Tour complete!"),
	});
</script>

<header use:tourStep={[tour, "header"]}>...</header>
<button use:tourStep={[tour, "save-btn"]}>Save</button>
<button onclick={tour.start}>Start Tour</button>
```

**Selector-based targeting:** Steps can target elements by CSS selector instead of `use:tourStep`. Useful when the target lives inside a reusable component that shouldn't know about the tour:

```svelte
<!-- Tour config -->
<script>
	const tour = createTour({
		steps: [
			{
				id: "dl-step",
				title: "Download",
				content: "Click here to download.",
				selector: '[data-tour-id="download"]',
			},
		],
	});
</script>

<!-- ReusableComponent.svelte — no tour knowledge -->
<button data-tour-id="download">Download</button>
```

When a step has `selector`, the tour uses `document.querySelector(selector)` to find the target element. If the element isn't in the DOM yet, the tour polls periodically until `waitForElement` ms elapse (same timeout as `use:tourStep`). Steps without `selector` continue to use `use:tourStep` as before — both mechanisms coexist freely.

---

## Attachments

Svelte `{@attach}` helpers — the preferred form for new DOM behavior (reactive, composable, forwardable through components). Imported from the package root like everything else.

### `autoHeight`

Animates the host's height to its single child's natural height (pair it with a CSS `height` transition).

```svelte
<div class="viewport" {@attach autoHeight}>
	<div>…variable-height content…</div>
</div>
```

### `longPress`

Factory: calls `onLongPress` when a touch / pen pointer stays down for `duration` ms (default 500) without moving beyond `moveTolerance` px.

```svelte
<div {@attach longPress({ onLongPress: (e) => openAt(e.clientX, e.clientY) })}>…</div>
```

### `resizable`

Factory: drag-resizable width (`axis: "x"`) or height (`axis: "y"`) with an ARIA window-splitter handle (arrows / Home / End / Enter), `min` / `max`, `px` or `%` of the parent, persisted under `key`; `handle` drives an element of your own, `onInit` hands out `set()` / `reset()`.

```svelte
<aside {@attach resizable({ initial: 300, min: 200, max: 600, key: "sidebar" })}>…</aside>
<div {@attach resizable({ axis: "y", units: "%", initial: 40 })}>…</div>
```

## Utilities

Import from `@marianmeres/stuic`.

### Reactive State

#### `localStorageState(key, initial)`

Persist reactive state to localStorage.

**Parameters:**

- `key` (string) — Storage key
- `initial` (T) — Initial value

**Returns:** `{ value: T }` — Reactive state object

```ts
import { localStorageState } from "@marianmeres/stuic";
let theme = localStorageState("theme", "light");
theme.value = "dark"; // Persisted and reactive
```

#### `sessionStorageState(key, initial)`

Same as `localStorageState` but uses sessionStorage.

#### `breakpoint()`

Reactive responsive breakpoint detection.

```ts
import { breakpoint } from "@marianmeres/stuic";
let bp = breakpoint();
// bp.current — "sm" | "md" | "lg" | "xl" | "2xl"
```

#### `devicePointer()`

Detect pointer type (mouse/touch).

#### `prefersReducedMotion()`

Detect user's reduced motion preference.

#### `observeExists(selector)`

Reactively observe whether a DOM element matching a selector exists.

#### `inputHistory(initial)`

Input undo/redo history manager.

#### `switchState(initial)`

Toggle state factory.

### DOM

#### `qsa(selector, parent?)`

Type-safe `querySelectorAll` wrapper.

**Parameters:**

- `selector` (string) — CSS selector
- `parent` (Element, optional) — Parent element. Default: `document`

**Returns:** `Element[]`

#### `bodyScrollLocker`

Lock/unlock body scroll (for modals).

```ts
import { bodyScrollLocker } from "@marianmeres/stuic";
bodyScrollLocker.lock();
bodyScrollLocker.unlock();
```

#### `anchorName(prefix?)`

Generate CSS anchor-positioning names.

#### `getId(prefix?)`

Generate unique DOM IDs.

### String & Data

#### `ucfirst(str)`

Capitalize first letter.

#### `nl2br(str)`

Convert newlines to `<br>` tags.

#### `unaccent(str)`

Remove diacritics from string.

#### `escapeRegex(str)`

Escape regex special characters.

#### `strHash(str)`

Simple string hash function.

#### `tr(key, translations, params?)`

Simple i18n translation helper.

```ts
import { tr } from "@marianmeres/stuic";
const t = tr("greeting", { en: "Hello {name}", sk: "Ahoj {name}" }, { name: "World" });
```

#### `replaceMap(str, map)`

Bulk string replacement.

### Functions

#### `debounce(fn, delay)`

Debounce function calls.

**Parameters:**

- `fn` (Function) — Function to debounce
- `delay` (number) — Delay in milliseconds

**Returns:** Debounced function with `.cancel()` method

```ts
import { debounce } from "@marianmeres/stuic";
const search = debounce((q: string) => fetchResults(q), 300);
```

#### `throttle(fn, delay)`

Throttle function calls.

#### `sleep(ms)`

Promise-based delay.

```ts
import { sleep } from "@marianmeres/stuic";
await sleep(1000);
```

#### `seconds(n)`

Convert seconds to milliseconds.

#### `eventEmitter()`

Pub/sub event pattern.

```ts
import { eventEmitter } from "@marianmeres/stuic";
const emitter = eventEmitter();
emitter.on("change", (data) => console.log(data));
emitter.emit("change", { value: 42 });
```

#### `eventModifiers`

Keyboard/mouse event helpers (e.g., `onEnter`, `onEscape`).

### Type Checks

#### `isNullish(value)`

Check if value is `null` or `undefined`.

#### `isPlainObject(value)`

Check if value is a plain object.

#### `isImage(file)`

Check if a file is an image (by MIME type or extension).

#### `isBrowser`

Boolean — `true` in browser environment.

#### `isMac`

Boolean — `true` on macOS.

### Data Handling

#### `maybeJsonParse(str)`

Safe `JSON.parse` — returns `undefined` on failure instead of throwing.

#### `maybeJsonStringify(value)`

Safe `JSON.stringify`.

#### `toInteger(value, fallback?)`

Safe integer conversion.

#### `omit(obj, keys)`

Omit keys from object.

#### `pick(obj, keys)`

Pick keys from object.

### Visual

#### `twMerge(...classes)`

Tailwind-aware class merging. Handles conflicts correctly.

```ts
import { twMerge } from "@marianmeres/stuic";
twMerge("px-4 py-2", "px-6"); // => "py-2 px-6"
```

#### `colors`

Color manipulation utilities.

#### `avatarColors(name)`

Generate deterministic avatar colors from a name string.

#### `paint(hue)`

HSL color generation.

#### `svgCircle(options?)`

Build an SVG ring as a plain DOM node, with setters to update it in place. Framework
agnostic - it returns the element, mounting it is up to the caller. Used by `Circle` and
`Progress` internally.

The svg is `width/height: 100%` over a fixed `100x100` viewBox, so the container decides
the rendered size; `strokeWidth` is in viewBox units and the radius is derived from it
(`50 - strokeWidth / 2`).

**Options** (all optional):

| Option             | Type      | Default | Description                                                      |
| ------------------ | --------- | ------- | ---------------------------------------------------------------- |
| `completeness`     | `number`  | `1`     | Arc length from 0 to 1 (clamped)                                 |
| `strokeWidth`      | `number`  | `10`    | Stroke width in viewBox units                                    |
| `strokeWidthRatio` | `number`  | `0`     | Caps `strokeWidth` at this fraction of the radius (`0` = no cap) |
| `rotate`           | `number`  | `0`     | Rotation in degrees, modulo 360 (arc starts at 3 o'clock)        |
| `roundedEdges`     | `boolean` | `true`  | Rounded (vs butt) line caps                                      |
| `bgStrokeColor`    | `string`  | -       | CSS color of a full background ring behind the arc               |
| `class`            | `string`  | -       | Classes for the `<svg>` element                                  |
| `circleStyle`      | `string`  | -       | Inline styles for the `<circle>` element                         |
| `radius`           | `number`  | -       | Currently ignored (derived from the viewBox and stroke width)    |

**Returns:** `{ svg: SVGSVGElement, setCompleteness(v: number): void, setRotate(deg: number): void }`

The setters mutate the existing element - reach for them instead of rebuilding when only
the progress or rotation changes.

```ts
import { svgCircle } from "@marianmeres/stuic";

const { svg, setCompleteness } = svgCircle({
	completeness: 0.75,
	strokeWidth: 8,
	rotate: -90,
	bgStrokeColor: "#e5e5e5",
});
container.appendChild(svg);

setCompleteness(0.9); // no rebuild
```

#### `oscillate(min, max, step)`

Value oscillation for animations.

### URL

#### `resolveUrl(url, baseUrl?)`

Resolve a possibly relative URL against an optional base URL. Returns the original URL if no baseUrl or on error.

**Parameters:**

- `url` (string) — URL to resolve
- `baseUrl` (string, optional) — Base URL to resolve against

**Returns:** `string`

```ts
import { resolveUrl } from "@marianmeres/stuic";
resolveUrl("images/photo.jpg", "https://example.com/books/1/");
// => "https://example.com/books/1/images/photo.jpg"
```

#### `resolveSrcset(srcset, baseUrl?)`

Resolve all URLs within a srcset string against an optional base URL.

**Parameters:**

- `srcset` (string) — Srcset string with relative URLs
- `baseUrl` (string, optional) — Base URL to resolve against

**Returns:** `string`

### Files

#### `fileFromBlobUrl(blobUrl, filename)`

Convert a blob URL to a File object.

#### `forceDownload(url, filename)`

Trigger browser file download.

#### `preloadImg(src)`

Preload an image and return a Promise.

#### `getFileTypeLabel(filename)`

Human-readable file type label from filename.

### Design Tokens

#### `generateThemeCss(schema, prefix?)`

Generate a complete CSS string for a theme, including both light and dark mode blocks.

**Parameters:**

- `schema` (ThemeSchema) — Theme definition with `light` and optional `dark` modes
- `prefix` (string, optional) — CSS variable prefix. Default: `"stuic-"`

**Returns:** `string` — Complete CSS with `:root {}` and `:root.dark {}` blocks

**Example:**

```ts
import type { ThemeSchema } from "@marianmeres/stuic";
import { generateThemeCss } from "@marianmeres/stuic";
import stone from "@marianmeres/stuic/themes/stone";

const custom: ThemeSchema = {
	light: {
		...stone.light,
		colors: {
			...stone.light.colors,
			intent: {
				...stone.light.colors.intent,
				primary: { DEFAULT: "#3b82f6", foreground: "#ffffff", hover: "#2563eb" },
			},
		},
	},
	dark: stone.dark,
};

const css = generateThemeCss(custom);
```

#### `generateCssTokens(schema, prefix?, mode?)`

Lower-level function: convert a single `TokenSchema` to a token record.

**Parameters:**

- `schema` (TokenSchema) — Single-mode schema (light or dark)
- `prefix` (string, optional) — CSS variable prefix. Default: `"stuic-"`
- `mode` (`"light" | "dark"`, optional) — Affects surface-intent derivation. Default: `"light"`

**Returns:** `GeneratedTokens` — `Record<string, string>` of CSS custom property names to values

#### `toCssString(tokens, selector?)`

Format a token record as a CSS selector block.

**Parameters:**

- `tokens` (GeneratedTokens) — Token record from `generateCssTokens`
- `selector` (string, optional) — CSS selector. Default: `":root"`

**Returns:** `string` — CSS block string

---

## Icons

Re-exported icon render functions from `@marianmeres/icons-fns`. Import from `@marianmeres/stuic`.

### File Type Icons

`iconFile`, `iconFileBinary`, `iconFileCode`, `iconFileImage`, `iconFileMusic`, `iconFilePdf`, `iconFileRichtext`, `iconFileSlides`, `iconFileSpreadsheet`, `iconFileText`, `iconFileWord`, `iconFileZip`

### Book Icons

`iconBookOpen`

### Alert Icons

`iconAlertSuccess`, `iconAlertInfo`, `iconAlertError`, `iconAlertWarning`, `iconRefresh`

### Action Icons

`iconArrowDown`, `iconArrowLeft`, `iconArrowRight`, `iconArrowUp`, `iconDownload`, `iconMinus`, `iconPlus`, `iconTrash`, `iconZoomIn`, `iconZoomOut`

### UI Control Icons

`iconCheck`, `iconChevronDown`, `iconChevronLeft`, `iconChevronRight`, `iconChevronUp`, `iconCircle`, `iconCircleCheckBig`, `iconDot`, `iconEllipsisVertical`, `iconGrip`, `iconGripHorizontal`, `iconGripVertical`, `iconLanguages`, `iconMenu`, `iconPencil`, `iconSearch`, `iconSettings`, `iconSquare`, `iconUser`, `iconX`

### Brand Icons

`iconApple`, `iconFacebook`, `iconGithub`, `iconGoogle`, `iconInstagram`, `iconMicrosoft`, `iconTwitterX`, `iconXbox`, `iconYoutube`

---

## Types

All components export their Props type:

```ts
import type {
	ButtonProps,
	ModalProps,
	FieldInputProps,
	ListItemButtonProps,
} from "@marianmeres/stuic";
```

Naming pattern: `{ComponentName}Props`

Additional exported types include:

- `BookPage`, `BookPageArea`, `BookSpread`, `BookSheet`, `BookCollection` — Book component types
- `AssetPreview`, `AssetPreviewUrlObj`, `AssetArea` — AssetPreview types
- `CarouselItem` — Carousel item type
- `LoginFormData`, `LoginFormValidationError` — Login form types
- `CartComponentItem`, `CartVariant` — Cart component types
- `CheckoutStep`, `CheckoutAddressData`, `CheckoutCustomerFormData`, `CheckoutLoginFormData`, `CheckoutOrderLineItem`, `CheckoutOrderTotals`, `CheckoutDeliveryOption`, `CheckoutDeliverySnapshot`, `CheckoutOrderData`, `CheckoutValidationError`, `CheckoutFormMode` — Checkout types
- `DataTableColumn` — DataTable column definition type
- `FieldAsset`, `FieldAssetUrlObj`, `FieldAssetWithBlobUrl` — Asset field types
- `FieldOption` — Option type for FieldOptions
- `KeyValueEntry` — Entry type for FieldKeyValues
- `ButtonVariant`, `ButtonSize` — Button enum types

### Theme Types

```ts
import type {
	ThemeSchema, // { light: TokenSchema; dark?: TokenSchema }
	TokenSchema, // Core schema for a single mode (light or dark)
	ColorPair, // { DEFAULT, foreground, hover?, active?, foregroundHover?, foregroundActive? }
	ColorValue, // { DEFAULT, hover?, active? }
	SingleColor, // string | ColorValue
	IntentColorKey, // "primary" | "accent" | "destructive" | "warning" | "success"
	IntentKey, // IntentColorKey | "info" — what a component's `intent` prop accepts
	RolePairedKey, // "background" | "surface" | "muted"
	RoleSingleKey, // "foreground" | "border" | "input" | "ring"
	GeneratedTokens, // Record<string, string>
} from "@marianmeres/stuic";
```

---

## Design Tokens

### Global Theme Tokens

Defined in theme CSS files (`@marianmeres/design-tokens/css/`). Override in `:root {}`.

#### Intent Colors

Each intent (`primary`, `accent`, `destructive`, `warning`, `success`, `info`) provides
the tokens below. `info` (neutral information) is optional in a theme schema: a theme
without it has none of its tokens, so read them with a fallback
(`var(--stuic-color-info, var(--stuic-color-primary))`).

| Token                                      | Purpose              |
| ------------------------------------------ | -------------------- |
| `--stuic-color-{intent}`                   | Base color           |
| `--stuic-color-{intent}-hover`             | Hover state          |
| `--stuic-color-{intent}-active`            | Active/pressed state |
| `--stuic-color-{intent}-foreground`        | Text on base         |
| `--stuic-color-{intent}-foreground-hover`  | Text on hover        |
| `--stuic-color-{intent}-foreground-active` | Text on active       |

#### Surface Intent Colors

Derived via `color-mix()` for callouts/alerts:

| Token                                       | Purpose                          |
| ------------------------------------------- | -------------------------------- |
| `--stuic-color-surface-{intent}`            | 15% tint of intent on background |
| `--stuic-color-surface-{intent}-foreground` | Contrast text                    |
| `--stuic-color-surface-{intent}-border`     | 30% tint border                  |

#### Role Colors

| Token                      | Purpose         | Variants                           |
| -------------------------- | --------------- | ---------------------------------- |
| `--stuic-color-background` | Page background | `-hover`, `-active`, `-foreground` |
| `--stuic-color-surface`    | Cards, modals   | `-hover`, `-active`, `-foreground` |
| `--stuic-color-surface-1`  | Deeper surface  | `-hover`, `-active`, `-foreground` |
| `--stuic-color-muted`      | De-emphasized   | `-hover`, `-active`, `-foreground` |
| `--stuic-color-foreground` | Default text    | `-hover`, `-active`                |
| `--stuic-color-border`     | Default borders | `-hover`, `-active`                |
| `--stuic-color-input`      | Form field bg   | `-hover`, `-active`                |
| `--stuic-color-ring`       | Focus ring      |                                    |

### Component Tokens

Each component defines customization tokens. Override globally in `:root {}` or locally via `style` attribute.

| Component          | Prefix                          | Key Tokens                                                                                                                                                                                                                    |
| ------------------ | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button             | `--stuic-button-*`              | `bg`, `text`, `border`, `ring-color`, `radius`, `padding-x-{size}`                                                                                                                                                            |
| Switch             | `--stuic-switch-*`              | `accent`                                                                                                                                                                                                                      |
| Slider             | `--stuic-slider-*`              | `track`, `fill`, `thumb`, `tick`, `tick-on-fill`, `thickness`, `length`, `radius`, `fill-radius`                                                                                                                              |
| RangeSlider        | `--stuic-range-slider-*`        | `track`, `fill`, `thumb`, `tick`, `tick-on-fill`, `thickness`, `length`, `radius`, `fill-radius`, `ring-width`, `ring-color`                                                                                                  |
| SplitPane          | `--stuic-split-pane-*`          | `separator-color`, `separator-color-hover`, `separator-thickness`, `separator-hit-area`, `grip-color`, `grip-color-hover`, `grip-border-color`, `grip-length`, `grip-thickness`, `grip-radius`, `ring-color`, `transition`    |
| Input              | `--stuic-input-*`               | `accent`, `accent-error`                                                                                                                                                                                                      |
| Progress           | `--stuic-progress-*`            | `bg`, `accent`                                                                                                                                                                                                                |
| ListItemButton     | `--stuic-list-item-button-*`    | `bg`, `text`, `border`, `bg-hover`, `text-hover`                                                                                                                                                                              |
| ButtonGroupRadio   | `--stuic-button-group-*`        | `bg`, `text`, `border`, `accent`, `bg-active`, `text-active`                                                                                                                                                                  |
| TabbedMenu         | `--stuic-tabbed-menu-*`         | `tab-bg`, `tab-text`, `tab-bg-active`, `tab-text-active`, `border`                                                                                                                                                            |
| DismissibleMessage | `--stuic-dismissible-message-*` | `bg`, `text`, `border`                                                                                                                                                                                                        |
| Notifications      | `--stuic-notification-*`        | `bg`, `text`, `border`                                                                                                                                                                                                        |
| Tooltip            | `--stuic-tooltip-*`             | `bg`, `text`                                                                                                                                                                                                                  |
| Popover            | `--stuic-popover-*`             | `bg`, `text`, `border`                                                                                                                                                                                                        |
| PhoneFrame         | `--stuic-phone-frame-*`         | `bg`, `padding`, `radius`, `border-color`, `shadow`, `screen-bg`, `screen-radius`, `screen-aspect-ratio`, `screen-height`, `island-width`, `island-top`, `notch-width`, `notch-radius`, `notch-bg`, `ring-color`              |
| Skeleton           | `--stuic-skeleton-*`            | `bg`, `bg-highlight`, `duration`                                                                                                                                                                                              |
| Spotlight          | `--stuic-spotlight-*`           | `backdrop-bg`, `annotation-bg`, `annotation-text`, `annotation-border`                                                                                                                                                        |
| Cart               | `--stuic-cart-*`                | `gap`, `item-padding`, `item-radius`, `item-border-color`, `item-bg`, `thumbnail-size`, `quantity-border-color`, `remove-color`, `summary-border-color`, `compact-max-height`, `transition`                                   |
| LoginForm          | `--stuic-login-form-*`          | `gap`, `gap-row`, `forgot-margin-y`, `forgot-margin-x`, `social-margin-top`, `social-gap`, `social-divider-color`, `social-divider-font-size`, `social-divider-margin-bottom`                                                 |
| Checkout           | `--stuic-checkout-*`            | `input-border`, `input-bg`, `input-focus-ring`, `input-radius`, `card-border`, `card-bg`, `card-radius`, `step-gap`, `progress-*`, `summary-*`, `guest-*`, `login-*`, `address-*`, `delivery-*`, `review-*`, `confirmation-*` |
| Frame (CSS preset) | `--stuic-frame-*`               | `aspect-ratio`, `width`, `height` — the ratio-locked frame / letterbox preset (see [CSS presets](docs/domains/css-presets.md))                                                                                                |

### CSS Variable Naming Convention

```
--stuic-{component}-{element?}-{property}-{state?}
```

| Segment   | Examples                                                             |
| --------- | -------------------------------------------------------------------- |
| component | `button`, `list-item-button`, `modal` (full names, no abbreviations) |
| element   | `track`, `thumb`, `icon` (optional)                                  |
| property  | `bg`, `text`, `border`, `ring`, `shadow`, `radius`, `padding`        |
| state     | `hover`, `active`, `focus`, `disabled`, `error`                      |

### Available Themes (42)

Default theme: `stone`. Theme definitions and pre-built CSS come from `@marianmeres/design-tokens`.

```ts
// Import pre-built CSS
import "@marianmeres/design-tokens/css/blue-orange.css";

// Import theme definition object
import { stone } from "@marianmeres/design-tokens/themes";
```

stone, gray, zinc, mauve, mist, olive, taupe, blue-orange, cyan-red, cyan-slate, emerald-amber-forest, emerald-pink, fuchsia-emerald, indigo-amber, lime-fuchsia-neon, mauve-lime-electric, mauve-teal, mist-indigo-fjord, mist-violet-aurora, monokai-cyan, monokai-green, monokai-pink, olive-amber-safari, orange-pink-sunset, pink-emerald, pink-teal, purple-yellow, rainbow, red-blue, red-cyan, red-sky, red-sky-slate, rose-teal, sky-amber, slate-cyan, slate-teal-ocean, stone-orange-earth, taupe-olive-clay, taupe-rose-blush, teal-rose, violet-lime, violet-rose-dusk

### Dark Mode

Dark mode is controlled by adding `class="dark"` to the `<html>` element. Theme tokens automatically switch values. No `dark:` Tailwind prefix needed.

The class also sets `color-scheme: dark` (`:root.dark` in `@layer base` of the library stylesheet), so what the browser paints itself — scrollbars, native controls, autofill, `light-dark()` — is dark too. Any unlayered rule overrides it. Details and side effects (iframes): [ColorScheme](./src/lib/components/ColorScheme/README.md#the-browsers-own-parts-color-scheme).

```css
/* Override dark mode tokens */
:root.dark {
	--stuic-color-background: var(--color-stone-900);
	--stuic-color-foreground: var(--color-stone-50);
}
```
