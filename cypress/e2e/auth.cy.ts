
describe('Authentication E2E Tests', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
    cy.visit('/')
  })

  it('shows authentication form when not logged in', () => {
    cy.get('[data-cy="auth-form"]').should('be.visible')
    cy.get('[data-cy="email-input"]').should('be.visible')
    cy.get('[data-cy="password-input"]').should('be.visible')
    cy.get('[data-cy="sign-in-button"]').should('be.visible')
  })

  it('switches between sign in and sign up modes', () => {
    cy.get('[data-cy="switch-to-signup"]').click()
    cy.get('[data-cy="sign-up-button"]').should('be.visible')
    cy.get('[data-cy="name-input"]').should('be.visible')
    
    cy.get('[data-cy="switch-to-signin"]').click()
    cy.get('[data-cy="sign-in-button"]').should('be.visible')
  })

  it('validates form inputs', () => {
    cy.get('[data-cy="sign-in-button"]').click()
    
    // Should show validation errors for empty fields
    cy.get('[data-cy="email-input"]').should('have.class', 'error').or('be.focused')
  })

  it('handles authentication flow', () => {
    cy.mockAuth('premium')
    cy.reload()
    
    // Should redirect to dashboard when authenticated
    cy.get('[data-cy="dashboard-title"]').should('be.visible')
  })
})
