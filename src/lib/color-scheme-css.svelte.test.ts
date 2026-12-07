import { afterEach, expect, test } from "vitest";
// STUIC centralizes CSS (nothing self-imports it): load the library's stylesheet.
import "./index.css";

afterEach(() => {
	document.documentElement.classList.remove("dark");
	document.getElementById("consumer-css")?.remove();
});

const scheme = (el: Element = document.documentElement) =>
	getComputedStyle(el).colorScheme;

// What the browser draws itself (scrollbars, a textarea's grip, autofill, `light-dark()`)
// reads `color-scheme`, not the `.dark` class the tokens switch on.
test(":root.dark tells the browser the page is dark", () => {
	expect(scheme()).toBe("normal");
	document.documentElement.classList.add("dark");
	expect(scheme()).toBe("dark");
	// inherited: any element of the page, a scrolling box included
	expect(scheme(document.body)).toBe("dark");
});

// The rule sits in `@layer base`, so an app that has its own opinion keeps it with any
// unlayered rule, whatever its specificity.
test("an unlayered rule of the app wins over it, even a less specific one", () => {
	const style = document.createElement("style");
	style.id = "consumer-css";
	style.textContent = "html { color-scheme: light; }";
	document.head.append(style);
	document.documentElement.classList.add("dark");
	expect(scheme()).toBe("light");
});
