<script lang="ts">
	import Modal from "#lib/components/Modal/Modal.svelte";
	import { AlertConfirmPrompt, AlertConfirmPromptStack, Button } from "#lib/index.js";
	import X from "#lib/components/X/X.svelte";
	import { dummyText } from "../../_utils/dummy-text.js";

	let modal: Modal = $state()!;
	let value = $state();

	let modal2: Modal = $state()!;

	// text only, long enough to scroll, with buttons in the footer
	let terms: Modal = $state()!;

	// opened and closed by the bound `visible` alone
	let visible3 = $state(false);

	const acp = new AlertConfirmPromptStack();
</script>

<p class="mb-4 h-[300px]">
	General modal dialog content wrap provided (internally using ModalDialog)
</p>

<div class="flex gap-4">
	<Button onclick={modal?.open}>Open</Button>
	<Button onclick={modal2?.open}>Open modal 2</Button>
	<Button onclick={terms?.open}>Open long text</Button>
	<Button onclick={() => (visible3 = true)}>Open by visible</Button>
</div>
<hr class="my-4" />
{value}

<!-- classBackdrop="p-0 sm:p-0" -->
<Modal
	bind:this={modal}
	onEscape={modal?.close}
	class="md:border"
	classInner=""
	classMain="p-4"
	classHeader="p-4 bg-neutral-300 dark:bg-black border-b flex items-center"
	classFooter="p-4 bg-neutral-300 dark:bg-black border-t flex items-center"
>
	<!-- noScrollLock -->
	{#snippet header()}
		<span class="flex-1">header</span>
		<Button onclick={modal.close} x iconButton />
	{/snippet}

	<input type="text" />

	<div>{@html dummyText(30)}</div>
	<!-- <div>{@html dummyText(1)}</div> -->

	{#snippet footer()}
		<div class="flex justify-between w-full">
			<Button
				onclick={() => {
					acp.alert("Yo!");
				}}
			>
				alert
			</Button>
			<input type="text" />
			<Button
				onclick={() => {
					value = new Date();
					modal.close();
				}}
			>
				close
			</Button>
		</div>
	{/snippet}
</Modal>

<div class="my-12">
	{@html dummyText(20)}
</div>

<Modal bind:this={modal2} onEscape={modal2?.close}>hey ho I am in modal 2</Modal>

<!--
	The body scrolls and holds no control. Chromium focuses it on open and keeps it a
	Tab stop (the arrow keys scroll it); the Tab key goes body, Decline, Accept, body.
-->
<Modal
	bind:this={terms}
	classMain="p-4"
	classFooter="p-4 border-t flex justify-end gap-2"
>
	{@html dummyText(30)}

	{#snippet footer()}
		<Button onclick={terms.close}>Decline</Button>
		<Button onclick={terms.close}>Accept</Button>
	{/snippet}
</Modal>

<!-- `visible` both ways: true opens, false closes. Escape closes as well. -->
<Modal bind:visible={visible3} classMain="p-4">
	<p class="mb-4">Opened by <code>visible = true</code> (now: {String(visible3)}).</p>
	<Button onclick={() => (visible3 = false)}>visible = false</Button>
</Modal>

<AlertConfirmPrompt {acp} />
