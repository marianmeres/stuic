import { render } from "vitest-browser-svelte";
import { expect, onTestFinished, test } from "vitest";
import { createRawSnippet } from "svelte";
import Button from "./components/Button/Button.svelte";
import Pill from "./components/Pill/Pill.svelte";
import DismissibleMessage from "./components/DismissibleMessage/DismissibleMessage.svelte";
import "./components/Button/index.css";
import "./components/Pill/index.css";
import "./components/DismissibleMessage/index.css";
import "./components/Notifications/index.css";
import "./components/Switch/index.css";
import "./components/Slider/index.css";
import "./components/RangeSlider/index.css";
import "./components/Rating/index.css";
import "./components/Gantt/index.css";
import "./components/Timeline/index.css";

// `info` is the one intent a theme schema may leave out (design-tokens' IntentOptionalKey),
// and then the theme has no --stuic-color-info* tokens at all. So every component reads
// them with a fallback. These tests paint each `info` mapping twice: under a theme with
// the info tokens (they must be what is drawn) and under one without (the fallback must
// be: primary for the intent palette, the earlier neutral look where info already drew).
//
// Browser tests load no theme, so each test declares the tokens it needs on :root, BEFORE
// rendering: a token set after paint would be read mid-transition.

const BASE = {
	"--stuic-color-background": "rgb(255, 255, 255)",
	"--stuic-color-primary": "rgb(10, 20, 30)",
	"--stuic-color-primary-hover": "rgb(11, 21, 31)",
	"--stuic-color-primary-foreground": "rgb(250, 250, 240)",
	"--stuic-color-surface-primary-foreground": "rgb(12, 22, 32)",
	"--stuic-color-surface": "rgb(240, 240, 240)",
	"--stuic-color-surface-foreground": "rgb(20, 20, 20)",
	"--stuic-color-border": "rgb(200, 200, 200)",
	"--stuic-color-surface-1": "rgb(230, 230, 230)",
	"--stuic-color-surface-1-foreground": "rgb(30, 30, 30)",
	"--stuic-color-surface-1-hover": "rgb(220, 220, 220)",
};

const INFO = {
	"--stuic-color-info": "rgb(87, 112, 159)",
	"--stuic-color-info-hover": "rgb(77, 102, 149)",
	"--stuic-color-info-foreground": "rgb(255, 255, 254)",
	"--stuic-color-surface-info": "rgb(230, 235, 245)",
	"--stuic-color-surface-info-foreground": "rgb(40, 56, 80)",
	"--stuic-color-surface-info-border": "rgb(200, 210, 230)",
};

function theme(tokens: Record<string, string>) {
	const root = document.documentElement.style;
	for (const [k, v] of Object.entries(tokens)) root.setProperty(k, v);
	onTestFinished(() => {
		for (const k of Object.keys(tokens)) root.removeProperty(k);
	});
}

const text = (s: string) =>
	createRawSnippet(() => ({ render: () => `<span>${s}</span>` }));

const css = (el: Element) => getComputedStyle(el);

/** A bare element carrying the classes and data-* a component renders. */
function bare(tag: string, cls: string, attrs: Record<string, string>) {
	const el = document.createElement(tag);
	el.className = cls;
	for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
	document.body.append(el);
	onTestFinished(() => el.remove());
	return el;
}

const custom = (el: Element, name: string) => css(el).getPropertyValue(name).trim();

// -----------------------------------------------------------------------------
// Button / Pill: the fill pair (solid) and the tint pair (soft, outline, ghost, link)
// -----------------------------------------------------------------------------

test("Button info: a theme with info draws the info fill and the info tint", async () => {
	theme({ ...BASE, ...INFO });
	const solid = await render(Button, { intent: "info", children: text("Solid") });
	const solidEl = solid.getByRole("button").element();
	expect(css(solidEl).backgroundColor).toBe(INFO["--stuic-color-info"]);
	expect(css(solidEl).color).toBe(INFO["--stuic-color-info-foreground"]);

	const soft = await render(Button, {
		intent: "info",
		variant: "soft",
		children: text("Soft"),
	});
	const softEl = soft.getByRole("button", { name: "Soft" }).element();
	expect(css(softEl).backgroundColor).toBe(INFO["--stuic-color-surface-info"]);
	expect(css(softEl).color).toBe(INFO["--stuic-color-surface-info-foreground"]);
});

test("Button info: a theme without info draws it as primary", async () => {
	theme(BASE);
	const solid = await render(Button, { intent: "info", children: text("Solid") });
	const solidEl = solid.getByRole("button").element();
	expect(css(solidEl).backgroundColor).toBe(BASE["--stuic-color-primary"]);
	expect(css(solidEl).color).toBe(BASE["--stuic-color-primary-foreground"]);

	const outline = await render(Button, {
		intent: "info",
		variant: "outline",
		children: text("Outline"),
	});
	const outlineEl = outline.getByRole("button", { name: "Outline" }).element();
	// legible text: the primary tint's foreground, not the raw primary
	expect(css(outlineEl).color).toBe(BASE["--stuic-color-surface-primary-foreground"]);
	expect(css(outlineEl).borderTopColor).toBe(BASE["--stuic-color-primary"]);
});

test("Pill info: the info tint with a theme that has it, the primary one without", async () => {
	theme({ ...BASE, ...INFO });
	const withInfo = await render(Pill, { intent: "info", children: text("With") });
	const a = withInfo.getByText("With").element().closest(".stuic-pill")!;
	expect(a.getAttribute("data-variant")).toBe("soft");
	expect(css(a).backgroundColor).toBe(INFO["--stuic-color-surface-info"]);
	expect(css(a).color).toBe(INFO["--stuic-color-surface-info-foreground"]);

	for (const k of Object.keys(INFO)) document.documentElement.style.removeProperty(k);
	const without = await render(Pill, { intent: "info", children: text("Without") });
	const b = without.getByText("Without").element().closest(".stuic-pill")!;
	expect(css(b).color).toBe(BASE["--stuic-color-surface-primary-foreground"]);
});

// -----------------------------------------------------------------------------
// Message boxes: info drew a neutral look before themes had the colour; that look is
// what a theme without info still gets
// -----------------------------------------------------------------------------

test("DismissibleMessage info: the info tint, or the neutral look without info", async () => {
	theme({ ...BASE, ...INFO });
	const a = await render(DismissibleMessage, { message: "With", intent: "info" });
	const withEl = a.getByRole("alert").element();
	expect(css(withEl).backgroundColor).toBe(INFO["--stuic-color-surface-info"]);
	expect(css(withEl).color).toBe(INFO["--stuic-color-surface-info-foreground"]);
	expect(css(withEl).borderTopColor).toBe(INFO["--stuic-color-surface-info-border"]);
	a.unmount();

	for (const k of Object.keys(INFO)) document.documentElement.style.removeProperty(k);
	const b = await render(DismissibleMessage, { message: "Without", intent: "info" });
	const withoutEl = b.getByRole("alert").element();
	expect(css(withoutEl).backgroundColor).toBe(BASE["--stuic-color-surface"]);
	expect(css(withoutEl).color).toBe(BASE["--stuic-color-surface-foreground"]);
	expect(css(withoutEl).borderTopColor).toBe(BASE["--stuic-color-border"]);
});

test("DismissibleMessage with no intent stays neutral under a theme with info", async () => {
	theme({ ...BASE, ...INFO });
	const s = await render(DismissibleMessage, { message: "Plain" });
	const el = s.getByRole("alert").element();
	expect(el.hasAttribute("data-intent")).toBe(false);
	expect(css(el).backgroundColor).toBe(BASE["--stuic-color-surface"]);
});

test("Notification info: the info fill, or the surface-1 card without info", () => {
	theme({ ...BASE, ...INFO });
	const info = bare("div", "stuic-notification", { "data-type": "info" });
	const other = bare("div", "stuic-notification", { "data-type": "custom" });
	expect(css(info).backgroundColor).toBe(INFO["--stuic-color-info"]);
	expect(css(info).color).toBe(INFO["--stuic-color-info-foreground"]);
	expect(css(info).borderTopColor).toBe(INFO["--stuic-color-info-hover"]);
	// a type with no rule of its own keeps the neutral default
	expect(css(other).backgroundColor).toBe(BASE["--stuic-color-surface-1"]);

	// a fresh element: a restyled one would be read at the start of a transition
	for (const k of Object.keys(INFO)) document.documentElement.style.removeProperty(k);
	const fallback = bare("div", "stuic-notification", { "data-type": "info" });
	expect(css(fallback).backgroundColor).toBe(BASE["--stuic-color-surface-1"]);
	expect(css(fallback).color).toBe(BASE["--stuic-color-surface-1-foreground"]);
	expect(css(fallback).borderTopColor).toBe(BASE["--stuic-color-surface-1-hover"]);
});

// -----------------------------------------------------------------------------
// The rest of the intent palette: each `info` rule resolves to the info token, or to
// primary without it
// -----------------------------------------------------------------------------

const FILLS: [tag: string, cls: string, prop: string][] = [
	["label", "stuic-switch", "--_track-checked"],
	["div", "stuic-slider", "--_fill"],
	["div", "stuic-range-slider", "--_fill"],
	["div", "stuic-rating", "--_color"],
	["div", "stuic-gantt-bar", "--stuic-gantt-bar-bg"],
	["li", "stuic-timeline-item", "--_intent"],
];

test("Switch, Slider, RangeSlider, Rating, Gantt, Timeline: info, or primary without it", () => {
	theme({ ...BASE, ...INFO });
	const els = FILLS.map(([tag, cls]) => bare(tag, cls, { "data-intent": "info" }));
	FILLS.forEach(([, cls, prop], i) =>
		expect(custom(els[i], prop), cls).toBe(INFO["--stuic-color-info"])
	);
	expect(custom(els.at(-1)!, "--_on-tint")).toBe(
		INFO["--stuic-color-surface-info-foreground"]
	);

	for (const k of Object.keys(INFO)) document.documentElement.style.removeProperty(k);
	const fallbacks = FILLS.map(([tag, cls]) => bare(tag, cls, { "data-intent": "info" }));
	FILLS.forEach(([, cls, prop], i) =>
		expect(custom(fallbacks[i], prop), cls).toBe(BASE["--stuic-color-primary"])
	);
	expect(custom(fallbacks.at(-1)!, "--_on-tint")).toBe(
		BASE["--stuic-color-surface-primary-foreground"]
	);
});
