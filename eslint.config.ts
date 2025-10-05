import md from "@eslint/markdown";
import solid from "eslint-plugin-solid/configs/typescript";
import ts from "typescript-eslint";

export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    ...solid,
    languageOptions: {
      parser: ts.parser,
      parserOptions: {
        project: "tsconfig.json",
      },
    },
  },
  ...md.configs.recommended,
];
