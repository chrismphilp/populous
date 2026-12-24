import { defineConfig } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

export default defineConfig(next, typescript, {
  ignores: [".lighthouse/**", ".open-next/**", ".wrangler/**"],
}, {
  rules: {
    "no-ternary": "error",
    "max-lines": ["error", 500],
  },
});
