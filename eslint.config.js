import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import ts from "typescript-eslint";

export default defineConfig([
  globalIgnores(["frontend/dist", "backend"]),
  js.configs.recommended,
  ts.configs.recommended,
  reactHooks.configs.flat.recommended,
  { files: ["cli/**"], rules: { "no-undef": "off" } },
]);
