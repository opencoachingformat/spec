import Ajv from "ajv";
import addFormats from "ajv-formats";
import { readFileSync } from "node:fs";

const ajv = new Ajv({ strictSchema: false });
addFormats(ajv);
const schema = JSON.parse(readFileSync(new URL("../schema/v1.json", import.meta.url), "utf8"));
export const validate = ajv.compile(schema);
