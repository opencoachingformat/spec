#!/usr/bin/env node
import { validate } from "./validate-document.mjs";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

// Paths are relative to the repo root; npm sets cwd accordingly for `npm run test:invalid`.
const dir = "examples/invalid";
const files = readdirSync(dir).filter((f) => f.endsWith(".json"));

if (files.length === 0) {
  console.error("No invalid fixtures found in examples/invalid/");
  process.exit(1);
}

let failures = 0;
for (const file of files) {
  const filePath = join(dir, file);
  if (validate(JSON.parse(readFileSync(filePath, "utf8")))) {
    console.error(`FAIL: ${filePath} was accepted by the schema but should be invalid.`);
    failures++;
  } else {
    console.log(`ok: ${filePath} correctly rejected.`);
  }
}

if (failures > 0) {
  console.error(`\n${failures} invalid fixture(s) were wrongly accepted.`);
  process.exit(1);
}
console.log(`\nAll ${files.length} invalid fixture(s) correctly rejected.`);
