import jQuery from 'jquery'

// Stands in for webpack's ProvidePlugin: the jQuery plugins imported by
// src/bsnStatus.js expect a global jQuery when they load.
globalThis.jQuery = globalThis.$ = jQuery
window.jQuery = window.$ = jQuery
