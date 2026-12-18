<script lang="ts">
	import type { Snippet } from "svelte";
	import { slide } from "svelte/transition";
	import type { ValidationResult } from "../../../actions/validate.svelte.js";
	import { twMerge } from "../../../utils/tw-merge.js";
	import { Collapsible } from "../../Collapsible/index.js";
	import Thc, { isTHCNotEmpty, type THC } from "../../Thc/Thc.svelte";
	import type { InputWrapClassProps } from "../types.js";

	type SnippetWithId = Snippet<[{ id: string }]>;

	interface Props extends InputWrapClassProps {
		id: string;
		size?: "sm" | "md" | "lg" | string;
		class?: string;
		label?: SnippetWithId | THC;
		labelAfter?: SnippetWithId | THC;
		inputBefore?: SnippetWithId | THC;
		/** Rendered inside the input card, above the input row (e.g. a tab header) */
		inputAbove?: SnippetWithId | THC;
		children: Snippet;
		inputAfter?: SnippetWithId | THC;
		inputBelow?: SnippetWithId | THC;
		description?: SnippetWithId | THC;
		below?: SnippetWithId | THC;
		required?: boolean;
		disabled?: boolean;
		validation?: ValidationResult | undefined;
		//
		labelLeft?: boolean;
		labelLeftWidth?: "normal" | "wide";
		labelLeftBreakpoint?: number;
		//
		descriptionCollapsible?: boolean;
		descriptionDefaultExpanded?: boolean;
		style?: string;
	}
	let {
		id,
		size = "md",
		class: classProp,
		label,
		labelAfter,
		inputBefore,
		inputAbove,
		children,
		inputAfter,
		inputBelow,
		description,
		below,
		required = false,
		disabled = false,
		validation,
		//
		labelLeft = false,
		labelLeftWidth = "normal",
		// non-zero value has priority over `labelLeft`
		labelLeftBreakpoint = 480,
		//
		classLabel,
		classLabelBox,
		classInputBox,
		classInputBoxWrap,
		classInputBoxWrapInvalid,
		classDescBox,
		classDescBoxToggle,
		classBelowBox,
		classValidationBox,
		descriptionCollapsible = true,
		descriptionDefaultExpanded = false,
		style,
	}: Props = $props();

	let invalid = $derived(validation && !validation?.valid);

	let width = $state<number>(0);

	$effect(() => {
		// a non-zero breakpoint has priority
		if (labelLeftBreakpoint) {
			labelLeft = !(width && width < labelLeftBreakpoint);
		}
	});

	let hasLabel = $derived(isTHCNotEmpty(label));
	// The left layout puts the label box beside the input box, so it needs a label. Every
	// part of it reads this one condition: without a label, the label box's `mt-2` alone
	// would push the input card 8px down (the breakpoint turns `labelLeft` on by default).
	let isLabelLeft = $derived(hasLabel && labelLeft);
</script>

{#snippet snippetOrThc({ id, value }: { id: string; value?: SnippetWithId | THC })}
	{#if typeof value === "function"}
		{@render value({ id })}
	{:else if value}
		<Thc thc={value} forceAsHtml />
	{/if}
{/snippet}

<div
	class={twMerge(
		"stuic-input",
		"mb-8",
		invalid && "invalid",
		disabled && "disabled",
		isLabelLeft && "flex",
		isLabelLeft && labelLeftWidth === "normal" && "width-normal",
		isLabelLeft && labelLeftWidth === "wide" && "width-wide",
		classProp
	)}
	data-size={size}
	bind:clientWidth={width}
	{style}
>
	<div
		class={twMerge(
			"label-box",
			"flex flex-1",
			isLabelLeft ? "left items-start mt-2" : "items-end",
			classLabelBox
		)}
	>
		{#if label}
			<!--
				The `{id}-label` id is what controls that cannot be reached by `for`
				(e.g. FieldSwitch's <Switch>) point their `aria-labelledby` at.
			-->
			<label
				for={id}
				id="{id}-label"
				class={twMerge(
					"block flex-1 px-2 mb-1 text-base",
					required && "after:content-['*'] after:opacity-40 after:pl-1",
					classLabel
				)}
			>
				{@render snippetOrThc({ id, value: label })}
			</label>
		{/if}

		{@render snippetOrThc({ id, value: labelAfter })}
	</div>

	<div
		class={twMerge(
			"input-box min-w-0",
			isLabelLeft && labelLeftWidth === "normal" && "flex-3",
			isLabelLeft && labelLeftWidth === "wide" && "flex-2",
			classInputBox
		)}
	>
		<div
			class={twMerge(
				"input-wrap",
				classInputBoxWrap,
				invalid && classInputBoxWrapInvalid
			)}
		>
			{@render snippetOrThc({ id, value: inputAbove })}
			<div class="flex">
				{@render snippetOrThc({ id, value: inputBefore })}
				{@render children()}
				{@render snippetOrThc({ id, value: inputAfter })}
			</div>
			{@render snippetOrThc({ id, value: inputBelow })}
		</div>

		{#if validation && !validation?.valid}
			<div
				transition:slide={{ duration: 150 }}
				class={twMerge("validation-box", "my-1 text-sm px-2", classValidationBox)}
			>
				{validation.message}
			</div>
		{/if}

		{#if description}
			<div class={twMerge("desc-box", "mx-2 mt-1 text-sm opacity-50", classDescBox)}>
				{#if descriptionCollapsible}
					<Collapsible
						expanded={descriptionDefaultExpanded}
						classToggle={classDescBoxToggle}
					>
						{@render snippetOrThc({ id, value: description })}
					</Collapsible>
				{:else}
					{@render snippetOrThc({ id, value: description })}
				{/if}
			</div>
		{/if}

		{#if below}
			<div class={twMerge("below-box", "mx-2 my-1", classBelowBox)}>
				{@render snippetOrThc({ id, value: below })}
			</div>
		{/if}
	</div>
</div>
