
import './commands'

// Hide fetch/XHR requests from command log
Cypress.on('window:before:load', (win) => {
  const originalFetch = win.fetch
  win.fetch = function (...args) {
    return originalFetch.apply(this, args)
  }
})

// Mock Supabase authentication for E2E tests
Cypress.Commands.add('mockAuth', (userRole = 'free') => {
  cy.window().then((win) => {
    win.localStorage.setItem('sb-test-auth-token', JSON.stringify({
      access_token: 'mock-token',
      user: {
        id: 'test-user-id',
        email: 'test@example.com',
        role: userRole
      }
    }))
  })
})

Cypress.Commands.add('login', (email = 'test@example.com', password = 'password') => {
  cy.visit('/')
  cy.get('[data-cy="email-input"]').type(email)
  cy.get('[data-cy="password-input"]').type(password)
  cy.get('[data-cy="sign-in-button"]').click()
})
