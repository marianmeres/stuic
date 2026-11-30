<script lang="ts">
	import { ItemCollection, type Item } from "@marianmeres/item-collection";
	import {
		AlertConfirmPrompt,
		AlertConfirmPromptStack,
		AssetsPreview,
		Backdrop,
		Button,
		CommandMenu,
		ContextMenu,
		Drawer,
		DropdownMenu,
		FieldDate,
		FieldOptions,
		Header,
		Modal,
		ModalDialog,
		X,
		dimBehind,
		popover,
		showDimBehind,
		showSpotlight,
		spotlight,
		stopPropagation,
		tooltip,
		type ContextMenuItem,
		type DropdownMenuItem,
		type HeaderLocaleItem,
		type HeaderNavItem,
	} from "#lib/index.js";
	import { dummySentence, dummyText } from "../../_utils/dummy-text.js";
	import { citiesByContinent } from "../../_utils/options.js";

	// --- sticky header: the original report's setup (a locale menu in a sticky header)
	let locale = $state("sk");
	const locales: HeaderLocaleItem[] = [
		{ id: "en", label: "EN" },
		{ id: "sk", label: "SK" },
		{ id: "de", label: "DE" },
	];
	const navItems: HeaderNavItem[] = [
		{ id: "features", label: "Features", href: "#features" },
		{ id: "pricing", label: "Pricing", href: "#pricing" },
		{ id: "docs", label: "Docs", href: "#docs" },
	];

	// --- overlays
	let modal = $state<Modal>();
	let modalDialog = $state<ModalDialog>();
	let drawer = $state<Drawer>();
	let drawerVisible = $state(false);
	let drawerPosition = $state<"left" | "right" | "bottom">("left");
	let backdrop = $state<Backdrop>();
	let backdropVisible = $state(false);
	let command = $state<CommandMenu>();
	let commandValue = $state<unknown>();
	let assetsPreview = $state<AssetsPreview>();
	let optionsValue = $state("");
	let dateValue = $state<string | null>(null);
	const acp = new AlertConfirmPromptStack();

	const longList = Array.from({ length: 60 }, (_, i) => `Item ${i + 1}`);
	const menuItems: DropdownMenuItem[] = longList
		.slice(0, 40)
		.map((label, i) => ({ type: "action", id: `item-${i}`, label }));
	const shortMenuItems: DropdownMenuItem[] = ["Copy", "Paste", "Rename", "Delete"].map(
		(label) => ({ type: "action", id: label.toLowerCase(), label })
	);
	const contextItems: ContextMenuItem[] = [
		...shortMenuItems,
		{ type: "divider", id: "d1" },
		...longList.slice(0, 12).map((label, i) => ({
			type: "action" as const,
			id: `ctx-${i}`,
			label,
		})),
	];

	const cities: Item[] = Object.entries(citiesByContinent).flatMap(([continent, list]) =>
		(list as string[]).map((city) => ({ id: city, optgroup: continent }))
	);
	const cityCollection = new ItemCollection(cities, {
		idPropName: "id",
		searchable: { getContent: (item) => `${item.id} ${item.optgroup}` },
	});
	const renderCity = (item: Item) => `${item.id}`;
	async function getCities(q: string): Promise<Item[]> {
		q = q.trim();
		return q ? cityCollection.search(q) : cityCollection.items;
	}
	async function getCityOptions(q: string) {
		return { found: await getCities(q) };
	}

	const assets = ["/assets/00.jpg", "/assets/01.jpg", "/assets/02.jpg", "/assets/03.jpg"];

	/** Runs the scroll lock stuic used before: fixes the body, then releases it. In
	 *  WebKit 27.2 that alone breaks CSS anchoring for the rest of the page's life. */
	function oldStyleLockOnce() {
		const b = document.body.style;
		const y = window.scrollY;
		b.position = "fixed";
		b.top = `-${y}px`;
		b.width = "100%";
		b.overflow = "hidden";
		void document.body.offsetHeight;
		for (const k of ["position", "top", "width", "overflow"]) b.removeProperty(k);
		window.scrollTo(0, y);
		oldStyleRuns++;
	}
	let oldStyleRuns = $state(0);

	// --- live status
	let canaryEl = $state<HTMLElement>();
	let canaryAnchorEl = $state<HTMLElement>();
	let status = $state({
		scrollY: 0,
		locks: "0",
		htmlOverflow: "",
		bodyPosition: "",
		canaryOff: 0,
		placed: "",
	});

	$effect(() => {
		const update = () => {
			const b = document.body;
			let canaryOff = 0;
			if (canaryEl && canaryAnchorEl) {
				// beside its anchor, vertically centered on it, when the browser got it
				// right (the WebKit bug moves it down by the scroll offset)
				const c = canaryEl.getBoundingClientRect();
				const a = canaryAnchorEl.getBoundingClientRect();
				canaryOff = Math.round((c.top + c.bottom) / 2 - (a.top + a.bottom) / 2);
			}
			const open = [
				...document.querySelectorAll<HTMLElement>(
					".stuic-dropdown-menu-dropdown, .stuic-popover, .stuic-tooltip.tt-block"
				),
			].at(-1);
			status = {
				scrollY: Math.round(window.scrollY),
				locks: b.dataset.scrollLockCount ?? "0",
				htmlOverflow: document.documentElement.style.overflow,
				bodyPosition: b.style.position,
				canaryOff,
				placed: open ? (open.dataset.placement ?? "anchor") : "",
			};
		};
		update();
		const id = setInterval(update, 150);
		return () => clearInterval(id);
	});
</script>

<!--
	Scroll lock and anchored overlays, on one long page. Every overlay below locks the
	page scroll while it is open (BodyScroll: `overflow: hidden` on <html>).
-->

<div class="scroll-lock-sticky">
	<Header
		items={navItems}
		{locales}
		activeLocale={locale}
		onLocaleChange={(id) => (locale = id)}
		projectName="Scroll lock"
		collapseThreshold={900}
	/>
	<div class="scroll-lock-toolbar">
		<button
			type="button"
			class="scroll-lock-chip"
			use:tooltip={() => ({
				content: "A tooltip (off on touch devices)",
				position: "bottom",
			})}
		>
			Tooltip
		</button>
		<button
			type="button"
			class="scroll-lock-chip"
			use:popover={() => ({
				content: "An anchored popover, right below its button.",
				position: "bottom",
			})}
		>
			Popover
		</button>
		<span bind:this={canaryAnchorEl} class="scroll-lock-chip scroll-lock-canary-anchor">
			Canary
		</span>
		<span class="scroll-lock-status" aria-live="off">
			scrollY {status.scrollY} · locks {status.locks} · html overflow: {status.htmlOverflow ||
				"–"} · body position: {status.bodyPosition || "–"}{status.placed
				? ` · open overlay placed: ${status.placed}`
				: ""}
		</span>
	</div>
</div>

<!-- Not stuic code: a plain CSS-anchored box, standing in for an app's own anchoring. -->
<div
	bind:this={canaryEl}
	class="scroll-lock-canary"
	data-ok={Math.abs(status.canaryOff) <= 1 ? "" : undefined}
>
	{Math.abs(status.canaryOff) <= 1 ? "attached" : `off by ${status.canaryOff}px`}
</div>

<section class="scroll-lock-intro">
	<h1>Scroll lock and anchored overlays</h1>
	<p>Every button below opens something that locks the page while it is open. Try:</p>
	<ol>
		<li>
			Scroll down a bit, open an overlay, and try to scroll the page behind it, also by
			swiping on the dimmed area. The page must not move (watch <b>scrollY</b> in the bar above).
			Scrolling inside the overlay works.
		</li>
		<li>
			Tap a text field inside an overlay (on a phone the keyboard comes up), then close
			the overlay: you are back exactly where you were.
		</li>
		<li>
			After closing, open the language menu (top right), the hamburger and the popovers:
			each opens next to its button. The <b>canary</b> next to the "Canary" chip, a box anchored
			with plain CSS, stays attached at every scroll position.
		</li>
		<li>
			<b>Run an old-style lock once</b> repeats what the scroll lock did before (<code>
				position: fixed
			</code> on the body). In Safari 27.2 the canary then comes off by the scroll offset until
			you reload, while stuic's own menus and popovers still land right, because they check
			where the browser put them.
		</li>
	</ol>
	<p>
		<Button size="sm" onclick={oldStyleLockOnce}>Run an old-style lock once</Button>
		{#if oldStyleRuns}
			<span class="scroll-lock-note">ran {oldStyleRuns}× — reload the page to undo</span>
		{/if}
	</p>
</section>

{#snippet launchers(copy: number)}
	<section class="scroll-lock-launchers" id={copy === 1 ? "features" : undefined}>
		<h2>Overlays (copy {copy} of 3)</h2>
		<div class="scroll-lock-grid">
			<Button size="sm" onclick={() => modal?.open()}>Modal</Button>
			<Button size="sm" onclick={() => modalDialog?.open()}>ModalDialog</Button>
			<Button
				size="sm"
				onclick={() => {
					drawerPosition = "left";
					drawer?.open();
				}}
			>
				Drawer left
			</Button>
			<Button
				size="sm"
				onclick={() => {
					drawerPosition = "bottom";
					drawer?.open();
				}}
			>
				Drawer bottom
			</Button>
			<Button size="sm" onclick={(e) => backdrop?.open(e)}>Backdrop</Button>
			<Button size="sm" onclick={() => acp.alert(dummySentence(2))}>Alert</Button>
			<Button
				size="sm"
				onclick={() => acp.confirm(() => acp.shift(), { content: dummyText(6) })}
			>
				Confirm (long)
			</Button>
			<Button
				size="sm"
				onclick={() =>
					acp.prompt(() => acp.shift(), { content: "Type something", value: "" })}
			>
				Prompt
			</Button>
			<Button size="sm" onclick={() => command?.open()}>CommandMenu</Button>
			<Button size="sm" onclick={() => assetsPreview?.open(0)}>AssetsPreview</Button>
			<DropdownMenu items={menuItems} forceFallback search>Menu as modal</DropdownMenu>
			<button
				type="button"
				class="scroll-lock-chip"
				use:popover={() => ({ content: dummyText(12), forceFallback: true })}
			>
				Popover as modal
			</button>
			<Button size="sm" onclick={() => showSpotlight(`spot-${copy}`)}>Spotlight</Button>
			<Button size="sm" onclick={() => showDimBehind(`dim-${copy}`)}>Dim behind</Button>
		</div>

		<div class="scroll-lock-fields">
			<FieldOptions
				bind:value={optionsValue}
				label="FieldOptions (opens a modal list)"
				name={`options-${copy}`}
				cardinality={3}
				renderOptionLabel={renderCity}
				getOptions={getCityOptions}
			/>
			<FieldDate
				bind:value={dateValue}
				label="FieldDate (opens a picker)"
				name={`date-${copy}`}
			/>
		</div>

		<div class="scroll-lock-anchored">
			<span>Anchored, no lock:</span>
			<DropdownMenu items={shortMenuItems}>Menu</DropdownMenu>
			<button
				type="button"
				class="scroll-lock-chip"
				use:popover={() => ({ content: "Anchored popover", position: "top" })}
			>
				Popover
			</button>
			<ContextMenu items={contextItems}>
				<div class="scroll-lock-context">
					Right-click or long-press here (ContextMenu; it turns into a modal only when it
					fits nowhere)
				</div>
			</ContextMenu>
		</div>

		<div class="scroll-lock-targets">
			<div
				class="scroll-lock-target"
				use:spotlight={() => ({
					id: `spot-${copy}`,
					content: "Spotlight annotation. Esc or click outside to close.",
					position: "bottom",
				})}
			>
				Spotlight target {copy}
			</div>
			<div
				class="scroll-lock-target"
				use:dimBehind={() => ({ id: `dim-${copy}`, scrollLock: true })}
			>
				Dim-behind target {copy}
			</div>
		</div>
	</section>
{/snippet}

{@render launchers(1)}
<div class="scroll-lock-filler">{@html dummyText(14)}</div>
<div id="pricing"></div>
{@render launchers(2)}
<div class="scroll-lock-filler">{@html dummyText(14)}</div>
<div id="docs"></div>
{@render launchers(3)}
<div class="scroll-lock-filler">{@html dummyText(8)}</div>

<!-- the overlays themselves -->

<Modal
	bind:this={modal}
	onEscape={() => modal?.close()}
	classMain="p-4"
	classHeader="p-4 border-b flex items-center"
	classFooter="p-4 border-t flex items-center"
>
	{#snippet header()}
		<span class="flex-1">Modal: long content, a field, an anchored menu</span>
		<Button onclick={() => modal?.close()} x iconButton aria-label="Close" />
	{/snippet}
	<p class="mb-4 flex flex-wrap items-center gap-2">
		<input type="text" placeholder="A text field" class="scroll-lock-input" />
		<DropdownMenu items={shortMenuItems}>Menu inside the modal</DropdownMenu>
	</p>
	<div>{@html dummyText(30)}</div>
	{#snippet footer()}
		<Button onclick={() => modal?.close()}>Close</Button>
	{/snippet}
</Modal>

<ModalDialog bind:this={modalDialog} class="p-4">
	<div class="scroll-lock-card">
		<div class="flex items-center gap-2 mb-2">
			<b class="flex-1">ModalDialog</b>
			<Button size="sm" onclick={() => modalDialog?.close()}><X /></Button>
		</div>
		<input type="text" placeholder="A text field" class="scroll-lock-input mb-2" />
		<div class="scroll-lock-scrollbox">{@html dummyText(20)}</div>
	</div>
</ModalDialog>

<Drawer
	bind:this={drawer}
	bind:visible={drawerVisible}
	position={drawerPosition}
	classBackdrop="bg-neutral-950/50"
	class="bg-(--stuic-color-surface) text-(--stuic-color-foreground)"
	onEscape={() => drawer?.close()}
	onOutside={() => drawer?.close()}
	focusTrap={{ autoFocusFirst: false }}
>
	<div class="scroll-lock-drawer" data-position={drawerPosition}>
		<div class="flex items-center gap-2 p-3 border-b">
			<b class="flex-1">Drawer ({drawerPosition})</b>
			<Button size="sm" onclick={() => drawer?.close()}><X /></Button>
		</div>
		<div class="p-3">
			<input type="text" placeholder="A text field" class="scroll-lock-input" />
		</div>
		<ul class="scroll-lock-list">
			{#each longList as item (item)}
				<li>{item}</li>
			{/each}
		</ul>
	</div>
</Drawer>

<Backdrop
	bind:this={backdrop}
	bind:visible={backdropVisible}
	class="justify-center items-center bg-black/35"
	onEscape={() => backdrop?.close()}
	onBackdropClick={() => backdrop?.close()}
>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="scroll-lock-card" onmousedown={stopPropagation()}>
		<div class="flex items-center gap-2 mb-2">
			<b class="flex-1">Backdrop</b>
			<Button size="sm" onclick={() => backdrop?.close()}><X /></Button>
		</div>
		<input type="text" placeholder="A text field" class="scroll-lock-input mb-2" />
		<ul class="scroll-lock-list scroll-lock-scrollbox">
			{#each longList as item (item)}
				<li>{item}</li>
			{/each}
		</ul>
	</div>
</Backdrop>

<AlertConfirmPrompt {acp} />

<CommandMenu
	bind:this={command}
	bind:value={commandValue}
	getOptions={getCities}
	renderOptionLabel={renderCity}
	searchPlaceholder="Search cities..."
/>

<AssetsPreview bind:this={assetsPreview} {assets} />

<style>
	.scroll-lock-sticky {
		position: sticky;
		top: 0;
		/* below the overlays (Backdrop and Drawer sit at 10), as an app header would */
		z-index: 5;
		background: var(--stuic-color-background);
		border-bottom: 1px solid var(--stuic-color-border);
		margin: -1rem -1rem 1rem;
	}
	.scroll-lock-toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		padding: 0 1rem 0.5rem;
	}
	.scroll-lock-chip {
		display: inline-flex;
		align-items: center;
		padding: 0.25rem 0.75rem;
		border: 1px solid var(--stuic-color-border);
		border-radius: 999px;
		font-size: 0.875rem;
		background: var(--stuic-color-surface);
		color: var(--stuic-color-foreground);
		cursor: pointer;
	}
	.scroll-lock-canary-anchor {
		anchor-name: --scroll-lock-canary;
		cursor: default;
	}
	.scroll-lock-status {
		font-size: 0.875rem;
		color: var(--stuic-color-muted-foreground);
	}
	.scroll-lock-canary {
		position: fixed;
		position-anchor: --scroll-lock-canary;
		position-area: right;
		margin: 0 0 0 6px;
		z-index: 6;
		padding: 0.125rem 0.5rem;
		border-radius: 0.25rem;
		font-size: 0.875rem;
		white-space: nowrap;
		background: #dc2626;
		color: #fff;
		pointer-events: none;
	}
	.scroll-lock-canary[data-ok] {
		background: #16a34a;
	}
	.scroll-lock-intro {
		max-width: 48rem;
	}
	.scroll-lock-intro h1 {
		font-size: 1.5rem;
		font-weight: 600;
		margin: 2.5rem 0 0.5rem;
	}
	.scroll-lock-intro ol {
		list-style: decimal;
		padding-left: 1.5rem;
		margin: 0.5rem 0 1rem;
	}
	.scroll-lock-intro li {
		margin-bottom: 0.5rem;
	}
	.scroll-lock-note {
		font-size: 0.875rem;
		color: var(--stuic-color-muted-foreground);
		margin-left: 0.5rem;
	}
	.scroll-lock-launchers {
		margin: 2rem 0;
		padding: 1rem;
		border: 1px solid var(--stuic-color-border);
		border-radius: 0.5rem;
	}
	.scroll-lock-launchers h2 {
		font-weight: 600;
		margin-bottom: 0.75rem;
	}
	.scroll-lock-grid,
	.scroll-lock-anchored,
	.scroll-lock-targets {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.scroll-lock-fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
		margin: 1rem 0;
	}
	.scroll-lock-anchored {
		margin-bottom: 1rem;
	}
	.scroll-lock-context {
		padding: 0.75rem;
		border: 1px dashed var(--stuic-color-border);
		border-radius: 0.5rem;
		font-size: 0.875rem;
		user-select: none;
	}
	.scroll-lock-target {
		padding: 0.75rem 1rem;
		border-radius: 0.5rem;
		background: var(--stuic-color-surface);
		border: 1px solid var(--stuic-color-border);
	}
	.scroll-lock-filler {
		max-width: 48rem;
	}
	.scroll-lock-card {
		background: var(--stuic-color-surface);
		color: var(--stuic-color-foreground);
		border-radius: 0.5rem;
		padding: 1rem;
		width: min(28rem, 90vw);
		max-height: 80vh;
		display: flex;
		flex-direction: column;
	}
	.scroll-lock-scrollbox {
		overflow-y: auto;
		min-height: 0;
		flex: 1;
		max-height: 50vh;
	}
	.scroll-lock-input {
		border: 1px solid var(--stuic-color-border);
		border-radius: 0.25rem;
		padding: 0.375rem 0.5rem;
		font-size: 1rem;
		background: var(--stuic-color-input, transparent);
		color: var(--stuic-color-foreground);
	}
	.scroll-lock-drawer {
		display: flex;
		flex-direction: column;
		height: 100%;
		width: min(22rem, 85vw);
	}
	.scroll-lock-drawer[data-position="bottom"] {
		width: 100%;
		height: 60vh;
	}
	.scroll-lock-list {
		overflow-y: auto;
		flex: 1;
		min-height: 0;
	}
	.scroll-lock-list li {
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid var(--stuic-color-border);
	}
</style>
