const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://10.10.100.5:9915",
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
  env: {
    // Override these in cypress.env.json (gitignored) with real credentials.
    validPhone: "0996532633",
    validPassword: "changeMe123",
  },
});
