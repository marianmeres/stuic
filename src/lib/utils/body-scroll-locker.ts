import { isBrowser } from "./is-browser.js";

const document = globalThis.document ?? {};

/**
 * Locks and unlocks page scroll, for modals, drawers and other overlays that keep the
 * page behind them still. Nested calls are reference-counted: the page unlocks when
 * the last lock is released.
 *
 * How: `overflow: hidden` on `<html>`, which stops wheel, keyboard and touch
 * scrolling (touch on iOS since 16). Not on `<body>` as well: with both set, the body
 * becomes a scroll container of its own, and `position: sticky` elements stick to it
 * instead of the viewport, i.e. a sticky header leaves the screen while an overlay is
 * open. The page keeps its scroll position while locked, and that position is put
 * back on the last unlock: iOS scrolls the page to reveal a focused field in an
 * overlay even while it is locked.
 *
 * Why not `position: fixed` on the body, the classic iOS technique and what this did
 * in earlier versions: in WebKit 27.2 (Safari, iOS and macOS) a body that has once
 * been `position: fixed` breaks CSS Anchor Positioning for the rest of the page's
 * life. Every fixed anchored box is then laid out lower than its anchor by the scroll
 * offset: stuic's menus, tooltips and popovers, and anything anchored by the app
 * itself. Measured in iOS simulators with real touches (overlay with a backdrop, a
 * scrollable panel and a text field): this lock holds the page on iOS 26.5, 27.0 and
 * 27.2; on 26.1 swipes on an overlay's backdrop can still scroll the page behind it
 * (with any `overflow` lock tried), which the unlock puts back.
 *
 * The lock is on the document only. An app whose `<body>` or own element is the
 * scroll container (a framed layout) has to lock that element itself.
 *
 * State lives in `document.body.dataset` (`scrollLockCount`, `originalScrollX/Y`,
 * `scrollLockOverflow`), so separate copies of the library on one page share it.
 *
 * @example
 * ```ts
 * // Lock scroll when opening modal
 * BodyScroll.lock();
 *
 * // Unlock when closing
 * BodyScroll.unlock();
 *
 * // Supports nested calls - only unlocks when all locks are released
 * BodyScroll.lock();  // count: 1
 * BodyScroll.lock();  // count: 2
 * BodyScroll.unlock(); // count: 1 (still locked)
 * BodyScroll.unlock(); // count: 0 (now unlocked)
 * ```
 */
export class BodyScroll {
	static lock() {
		if (!isBrowser()) return;

		const data = document.body.dataset;

		// Another component already locked the page: just count this one
		if (data.scrollLockCount !== undefined) {
			const count = parseInt(data.scrollLockCount, 10) || 0;
			data.scrollLockCount = `${count + 1}`;
			return;
		}

		const html = document.documentElement;
		data.originalScrollX = `${window.scrollX}`;
		data.originalScrollY = `${window.scrollY}`;
		// the inline values the lock overrides, put back on unlock (per longhand: a
		// page that set only `overflow-y` reads back an empty `overflow`)
		data.scrollLockOverflow = JSON.stringify([
			html.style.overflowX,
			html.style.overflowY,
		]);
		data.scrollLockCount = "1";

		html.style.overflow = "hidden";
	}

	static unlock() {
		if (!isBrowser()) return;

		const data = document.body.dataset;

		// Only proceed if scroll is currently locked
		if (data.scrollLockCount === undefined) return;

		const count = parseInt(data.scrollLockCount, 10) || 0;
		if (count > 1) {
			// Other components still need the lock
			data.scrollLockCount = `${count - 1}`;
			return;
		}

		// The last one: restore everything
		const html = document.documentElement;
		let saved: string[] = [];
		try {
			saved = JSON.parse(data.scrollLockOverflow || "[]");
		} catch {
			// ignore parse errors, clear the override
		}
		const [overflowX, overflowY] = Array.isArray(saved) ? saved : [];
		html.style.removeProperty("overflow");
		if (overflowX) html.style.overflowX = overflowX;
		if (overflowY) html.style.overflowY = overflowY;

		const x = parseFloat(data.originalScrollX ?? "") || 0;
		const y = parseFloat(data.originalScrollY ?? "") || 0;

		delete data.scrollLockCount;
		delete data.originalScrollX;
		delete data.originalScrollY;
		delete data.scrollLockOverflow;

		// Put back what moved while locked (iOS reveals a focused field), at once even
		// under a page-wide `scroll-behavior: smooth`. (Not `behavior: "instant"`: a
		// browser that does not know that value throws.)
		const behavior = html.style.scrollBehavior;
		html.style.scrollBehavior = "auto";
		window.scrollTo(x, y);
		html.style.scrollBehavior = behavior;
	}
}
