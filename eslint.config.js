import js from "@eslint/js";
import html from "eslint-plugin-html";
import globals from "globals";

export default [
    {
        ignores: ["dist/"],
    },
    {
        files: ["**/*.js"],
        languageOptions: {
            globals: {
                ...globals.browser,
                // Injected by webpack's ProvidePlugin rather than imported.
                $: "readonly",
                jQuery: "readonly",
            },
        },
        rules: js.configs.recommended.rules
    },
    {
        // Tooling config and Playwright specs run in Node, not the browser.
        files: ["*.config.js", "test/e2e/**/*.js"],
        languageOptions: {
            globals: globals.node,
        },
    },
    {
        "plugins": {
            html: html
        },
        files: ["**/*.html"],
    },
]
