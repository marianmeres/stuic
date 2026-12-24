<script lang="ts">
	import type { IntentKey } from "../../utils/design-tokens.js";
	import { keyboardScrollable } from "../../utils/keyboard-scrollable.js";
	import { twMerge } from "../../utils/tw-merge.js";
	import Button from "../Button/Button.svelte";
	import FieldInput from "../Input/FieldInput.svelte";
	import FieldSelect from "../Input/FieldSelect.svelte";
	import Spinner from "../Spinner/Spinner.svelte";
	import Thc, { isTHCNotEmpty } from "../Thc/Thc.svelte";
	import { acpDefaultIcons } from "./acp-icons.js";
	import {
		AlertConfirmPromptType,
		type AlertConfirmPromptStack,
	} from "./alert-confirm-prompt-stack.svelte.js";

	const { ALERT, CONFIRM, PROMPT } = AlertConfirmPromptType;
	const isFn = (v: any) => typeof v === "function";

	interface Props {
		acp?: AlertConfirmPromptStack;
		isPending?: boolean;
		forceAsHtml?: boolean;
		class?: string;
		classWrap?: string;
		classIconBox?: string;
		classContentBox?: string;
		classTitle?: string;
		classContent?: string;
		classInputBox?: string;
		classInput?: string;
		classMenu?: string;
		classMenuLi?: string;
		//
		classMenuCustom?: string;
		classMenuLiCustom?: string;
		//
		classButton?: string;
		classButtonCancel?: string;
		classButtonCustom?: string;
		classButtonPrimary?: string;
		intentButtonCancel?: IntentKey;
		intentButtonCustom?: IntentKey;
		/** Intent of the primary (OK) button. Defaults to `"primary"`, except for
		 * `"warn"` confirm/prompt dialogs, which default to `"destructive"`. A dialog
		 * option of the same name wins over this. */
		intentButtonPrimary?: IntentKey;
		classSpinnerBox?: string;
		defaultIcons?: Partial<
			Record<"info" | "success" | "warn" | "error" | "spinner", () => string | undefined>
		>;
	}

	let {
		acp,
		isPending = $bindable(false),
		forceAsHtml = true,
		class: classProp,
		classWrap,
		classIconBox,
		classContentBox,
		classTitle,
		classContent,
		classInputBox,
		classInput,
		classMenu,
		classMenuLi,
		classMenuCustom,
		classMenuLiCustom,
		classButton,
		classButtonCancel,
		classButtonCustom,
		classButtonPrimary,
		intentButtonCancel,
		intentButtonCustom,
		intentButtonPrimary,
		classSpinnerBox,
		defaultIcons = acpDefaultIcons,
	}: Props = $props();

	let current = $derived(acp?.current!);

	// The prompt field is bound to the dialog object itself (`current.value`). Svelte's
	// `bind:value` on the underlying <input> registers an ASYNC "input" listener that
	// re-reads the binding getter after `await tick()` (to respect validation in
	// accessors), and `createOnClick` below dispatches a synthetic "input" event on OK.
	// If the `onOk` worker shifts the stack within that microtask window (e.g.
	// `Promise.resolve().then(() => acp.shift())`), the deferred read finds `current`
	// already undefined and a plain `bind:value={current.value}` throws
	// "Cannot read properties of undefined (reading 'value')" as an unhandled
	// rejection. So the field binds through these null-safe accessors instead: after
	// the dialog is gone the read yields undefined and the write is dropped.
	const getValue = () => current?.value;
	const setValue = (v: any) => {
		if (current) current.value = v;
	};

	// Button config is layered: the dialog object's own value (most specific) wins over
	// the component level prop - same as CmpButtonOk/Cancel/Custom below.

	// The "warn" variant hints a destructive action, so unless explicitly configured
	// otherwise, render the primary button accordingly. Not for ALERT though: its ok
	// button only dismisses the dialog (onOk defaults to `shift`), so there is no
	// destructive action to signal - a warning-severity *message* is not the same
	// thing as a destructive *action*.
	let _intentButtonPrimary = $derived(
		current?.intentButtonPrimary ??
			intentButtonPrimary ??
			(current?.variant === "warn" && current?.type !== ALERT ? "destructive" : "primary")
	);

	let _intentButtonCancel = $derived(current?.intentButtonCancel ?? intentButtonCancel);

	let _intentButtonCustom = $derived(current?.intentButtonCustom ?? intentButtonCustom);

	// `true` picks the variant's default icon; anything else that is not a function
	// (`false`) means no icon. `fn?.()` is not enough: it skips only null/undefined.
	let iconHtml = $derived.by(() => {
		const fn = current.iconFn === true ? defaultIcons[current.variant] : current.iconFn;
		return isFn(fn) ? (fn as () => string | undefined)() : undefined;
	});

	let CmpButtonOk = $derived(current.CmpButtonOk ?? Button);
	let CmpButtonCancel = $derived(current.CmpButtonCancel ?? Button);
	let CmpButtonCustom = $derived(current.CmpButtonCustom ?? Button);

	let inputEl = $state<any>();
	let okButtonEl = $state<any>();

	const createOnClick =
		(type: "cancel" | "ok" | "custom", worker: CallableFunction) =>
		async (e: Event | null) => {
			e?.preventDefault();

			// trigger validate
			if (inputEl && type === "ok" && current.type === PROMPT) {
				inputEl.dispatchEvent(new Event("input", { bubbles: true }));
				inputEl.dispatchEvent(new Event("change", { bubbles: true }));
				if (!inputEl.checkValidity()) return;
			}

			//
			isPending = true;
			await Promise.resolve(worker(current.type === PROMPT ? current.value : true));
			isPending = false;
		};

	const debug = (c?: string, flag = 0) =>
		c && flag ? `outline outline-dashed ${c}` : "";

	// Default classes

	const _class = "p-1 sm:p-2 h-full flex flex-col min-h-[150px]"; // overflow-hidden

	const _classWrap = `flex-1 sm:flex sm:items-start `; // overflow-hidden

	const _classIconBox = `size-12 sm:size-10
		mt-1 mb-4 sm:my-0 sm:mr-5
		mx-auto
		flex flex-shrink-0 items-center justify-center`;

	const _classContentBox = `mt-3 sm:mt-0 flex-1 h-full flex flex-col`; // overflow-hidden

	const _classTitle = `text-center sm:text-left text-base font-semibold leading-6`;

	const _classContent = `mt-2 mx-3 sm:mx-0 text-center sm:text-left opacity-75`;

	const _classMenu = `mt-6 sm:flex sm:space-x-4 justify-end space-y-4 sm:space-y-0`;

	const _classMenuLi = `flex-1 sm:flex-none w-full sm:w-auto sm:inline-block`;

	const _classButton = "min-w-24 text-center w-full sm:w-auto";

	const _classSpinnerBox = `absolute inset-0 flex items-center justify-center`;

	let hasCustom = $derived(current.labelCustom && typeof current.onCustom === "function");
</script>

<div class={twMerge("stuic-acp", _class, classProp)} data-variant={current.variant}>
	<div class={twMerge("wrap", _classWrap, classWrap)}>
		{#if iconHtml}
			<div
				class={twMerge(
					"icon-box",
					debug("outline-green-500"),
					_classIconBox,
					classIconBox
				)}
			>
				{@html iconHtml}
			</div>
		{/if}
		<div class={twMerge("content-box", _classContentBox, classContentBox)}>
			<h1 class={twMerge("title", _classTitle, classTitle)}>
				<Thc thc={current.title} {forceAsHtml} />
			</h1>

			<!--
				`keyboardScrollable`: a message long enough to scroll is a Tab stop (unless
				it holds a prompt's field), so that the keyboard can scroll it. Chromium
				does that on its own, WebKit does not.
			-->
			<div
				class="scrollable overflow-y-auto flex-1 max-h-[30vh]"
				style="scrollbar-width: thin;"
				{@attach keyboardScrollable}
			>
				{#if isTHCNotEmpty(current.content)}
					<div class={twMerge("content", _classContent, classContent)}>
						<Thc thc={current.content} {forceAsHtml} />
					</div>
				{/if}

				{#if current.type === PROMPT}
					<div class={twMerge("input-box", "mt-3 p-1", classInputBox)}>
						{#if current?.promptFieldProps?.options?.length}
							<FieldSelect
								bind:value={getValue, setValue}
								bind:input={inputEl}
								class={twMerge("input", "m-0", classInput)}
								options={current.promptFieldProps.options}
								renderSize="sm"
								disabled={isPending}
								{...current.promptFieldProps}
							/>
						{:else}
							<FieldInput
								bind:value={getValue, setValue}
								bind:input={inputEl}
								class={twMerge("input", "m-0", classInput)}
								renderSize="sm"
								disabled={isPending}
								{...current?.promptFieldProps || {}}
								onkeydown={(e) => {
									if (e.key === "Enter" && inputEl.checkValidity()) {
										okButtonEl?.focus()?.click(); // hm...
									}
								}}
							/>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</div>
	<menu class={twMerge(_classMenu, classMenu, hasCustom && classMenuCustom)}>
		{#if current.type !== ALERT}
			<li class={twMerge(_classMenuLi, classMenuLi, hasCustom && classMenuLiCustom)}>
				<CmpButtonCancel
					class={twMerge(
						"cancel",
						_classButton,
						classButton,
						classButtonCancel,
						current.classButton,
						current.classButtonCancel
					)}
					intent={_intentButtonCancel}
					disabled={isPending}
					onclick={createOnClick("cancel", current.onCancel)}
				>
					<Thc thc={current.labelCancel} {forceAsHtml} />
				</CmpButtonCancel>
			</li>
		{/if}
		{#if hasCustom}
			<li class={twMerge(_classMenuLi, classMenuLi, classMenuLiCustom)}>
				<CmpButtonCustom
					class={twMerge(
						"custom",
						_classButton,
						classButton,
						classButtonCustom,
						current.classButton,
						current.classButtonCustom
					)}
					intent={_intentButtonCustom}
					disabled={isPending}
					onclick={createOnClick("custom", current.onCustom!)}
				>
					<Thc thc={current.labelCustom!} {forceAsHtml} />
				</CmpButtonCustom>
			</li>
		{/if}
		<li class={twMerge(_classMenuLi, classMenuLi, hasCustom && classMenuLiCustom)}>
			<CmpButtonOk
				class={twMerge(
					"ok",
					_classButton,
					classButton,
					classButtonPrimary,
					current.classButton,
					current.classButtonPrimary
				)}
				intent={_intentButtonPrimary}
				disabled={isPending}
				onclick={createOnClick("ok", current.onOk)}
				bind:el={okButtonEl}
			>
				<Thc thc={current.labelOk} {forceAsHtml} />
			</CmpButtonOk>
		</li>
	</menu>
	{#if isPending}
		<div class={twMerge("spinner-box", _classSpinnerBox, classSpinnerBox)}>
			<Spinner />
		</div>
	{/if}
</div>
