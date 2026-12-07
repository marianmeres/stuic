import { assert, test } from "vitest";
import { createGanttT, GANTT_MESSAGES_EN, t_default } from "./i18n.js";
import { GANTT_MESSAGES_SK } from "./i18n-sk.js";

const BUNDLED: Record<string, Record<string, string>> = {
	sk: GANTT_MESSAGES_SK,
};

const placeholders = (s: string) => (s.match(/{\s*\w+\s*}/g) ?? []).sort();

test("bundled catalogs cover every english key, with no empty values", () => {
	const enKeys = Object.keys(GANTT_MESSAGES_EN).sort();
	for (const [lang, messages] of Object.entries(BUNDLED)) {
		assert.deepEqual(Object.keys(messages).sort(), enKeys, `${lang}: key drift`);
		for (const [k, v] of Object.entries(messages)) {
			assert.isTrue(!!v.trim(), `${lang}.${k} is empty`);
		}
	}
});

test("bundled catalogs keep the english placeholders", () => {
	for (const [lang, messages] of Object.entries(BUNDLED)) {
		for (const [k, v] of Object.entries(GANTT_MESSAGES_EN)) {
			assert.deepEqual(
				placeholders(messages[k]),
				placeholders(v),
				`${lang}.${k}: placeholder mismatch`
			);
		}
	}
});

test("t_default keeps the built-in english texts", () => {
	assert.equal(t_default("invalid_backwards"), "This period ends before it starts.");
	// the built-in texts name no numbers, so the values change nothing
	assert.equal(
		t_default("invalid_too_many_columns", { columns: 3654, limit: 2000, unit: "day" }),
		GANTT_MESSAGES_EN.invalid_too_many_columns
	);
	// unknown key + no fallback -> empty, never a raw key
	assert.equal(t_default("nope"), "");
	assert.equal(t_default("nope", null, "hi"), "hi");
});

test("createGanttT translates, interpolates and falls back to english", () => {
	const t = createGanttT(GANTT_MESSAGES_SK);
	assert.equal(t("invalid_backwards"), "Toto obdobie sa končí skôr, než sa začína.");

	// a catalog of your own may name the numbers; missing keys come from english
	const partial = createGanttT({
		invalid_too_many_columns: "{columns} {unit} columns, at most {limit}",
	});
	assert.equal(
		partial("invalid_too_many_columns", { columns: 3654, limit: 2000, unit: "day" }),
		"3654 day columns, at most 2000"
	);
	assert.equal(partial("invalid_date"), GANTT_MESSAGES_EN.invalid_date);
});
