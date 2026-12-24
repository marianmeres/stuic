import { render } from "vitest-browser-svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { flushSync } from "svelte";
// The message scrolls only with its real layout (a maximal height), which is Tailwind
// utilities, so this file loads the demo app's stylesheet.
import "../../../app.css";
import AlertConfirmPrompt from "./AlertConfirmPrompt.svelte";
import {
	AlertConfirmPromptStack,
	createAlert,
	createPrompt,
} from "./alert-confirm-prompt-stack.svelte.js";

// A message long enough to scroll. Chromium makes its scroll container a Tab stop on its
// own, and focuses it when the dialog opens. WebKit does neither, and there the message
// could not be scrolled without a pointer. The container has tabindex="0" while it is
// like that, so every browser does the same.

const LONG = "A long message. ".repeat(400);

async function open(show: (acp: AlertConfirmPromptStack) => void) {
	const acp = new AlertConfirmPromptStack();
	const screen = await render(AlertConfirmPrompt, { acp });
	show(acp);
	flushSync();
	const dialog = screen.getByRole("dialog");
	await expect.element(dialog).toHaveAttribute("open");
	const message = dialog.element().querySelector(".scrollable") as HTMLElement;
	return { screen, message };
}

test("ALERT: a long message has the focus, the keyboard scrolls it, and Tab leads to OK and back", async () => {
	const { screen, message } = await open((acp) => void createAlert(acp)(LONG));
	expect(message.scrollHeight).toBeGreaterThan(message.clientHeight);
	expect(message.getAttribute("tabindex")).toBe("0");
	await expect.poll(() => document.activeElement).toBe(message);

	await userEvent.keyboard("{PageDown}");
	await expect.poll(() => message.scrollTop).toBeGreaterThan(0);

	await userEvent.keyboard("{Tab}");
	await expect.element(screen.getByRole("button", { name: /^ok$/i })).toHaveFocus();
	await userEvent.keyboard("{Tab}");
	expect(document.activeElement).toBe(message);
});

test("ALERT: a short message is no Tab stop, and OK has the focus", async () => {
	const { screen, message } = await open((acp) => void createAlert(acp)("Hello"));
	expect(message.hasAttribute("tabindex")).toBe(false);
	await expect.element(screen.getByRole("button", { name: /^ok$/i })).toHaveFocus();
});

test("PROMPT: a long message with the field under it is no Tab stop, and the field has the focus", async () => {
	// the field is in the scroll container, and the keys scroll it from there
	const { screen, message } = await open((acp) => void createPrompt(acp)(LONG));
	expect(message.scrollHeight).toBeGreaterThan(message.clientHeight);
	await expect.element(screen.getByRole("textbox")).toHaveFocus();
	expect(message.hasAttribute("tabindex")).toBe(false);
});
