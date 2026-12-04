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
        "plugins": {
            html: html
        },
        files: ["**/*.html"],
    },
]
