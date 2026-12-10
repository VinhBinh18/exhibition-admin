// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
// ***********************************************

Cypress.Commands.add('login', () => {
  // Add custom login command here if needed
  cy.visit('/')
})

// Prevent TypeScript from reading file as legacy script
export {} 