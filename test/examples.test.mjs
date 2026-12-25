import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validate } from "../scripts/validate-document.mjs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const example = name => JSON.parse(read("examples/" + name + ".ocf.json"));

function quickExample(markdown) {
  const sections = markdown.replaceAll("\r\n", "\n").split(/^## /m)
    .filter(section => section.startsWith("Quick Example\n"));
  assert.equal(sections.length, 1, "Expected one Quick Example section");
  const blocks = [...sections[0].matchAll(/^```json[ \t]*\n([\s\S]*?)^```[ \t]*$/gm)];
  assert.equal(blocks.length, 1, "Expected one JSON block in Quick Example");
  const doc = JSON.parse(blocks[0][1]);
  assert.ok(validate(doc), JSON.stringify(validate.errors));
  assert.deepEqual(doc, example("quick-mode"));
}

test("README Quick Example is valid and matches quick-mode", () => {
  quickExample(read("README.md"));
});

test("Quick Example permits formatting changes but catches drift and missing or duplicate blocks", () => {
  const doc = example("quick-mode");
  const heading = "## Quick Example\n";
  const block = value => "```json\n" + JSON.stringify(value) + "\n```\n";
  const json = block(Object.fromEntries(Object.entries(doc).reverse()));
  quickExample(heading + json);
  assert.throws(() => quickExample(heading + "## Other\n" + json), /one JSON block/);
  assert.throws(() => quickExample(heading + json + json), /one JSON block/);
  doc.meta.title += " (changed)";
  assert.throws(() => quickExample(heading + block(doc)), { code: "ERR_ASSERTION" });
});

test("weight shift accepts empty and omitted balls, rejects null and requires meta", () => {
  const empty = example("weight-shift");
  const omitted = example("weight-shift-omitted-balls");
  assert.ok(!Object.hasOwn(omitted, "balls"));
  assert.deepEqual(empty, { ...omitted, balls: [] });
  for (const doc of [empty, omitted]) {
    assert.ok(validate(doc), JSON.stringify(validate.errors));
    const { meta, ...withoutMeta } = doc;
    assert.equal(validate(withoutMeta), false);
  }
  assert.equal(validate({ ...omitted, balls: null }), false);
});
