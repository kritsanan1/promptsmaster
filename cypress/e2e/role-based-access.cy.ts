
describe('Role-Based Access Control E2E Tests', () => {
  it('free user has limited access', () => {
    cy.mockAuth('free')
    cy.visit('/')
    
    // Should see dashboard
    cy.get('[data-cy="dashboard-title"]').should('be.visible')
    
    // Should not see admin features
    cy.get('[data-cy="nav-users"]').should('not.exist')
    cy.get('[data-cy="nav-settings"]').should('not.exist')
  })

  it('premium user has extended access', () => {
    cy.mockAuth('premium')
    cy.visit('/')
    
    // Should see dashboard and advanced features
    cy.get('[data-cy="dashboard-title"]').should('be.visible')
    
    // Visit prompt tester
    cy.visit('/prompt-tester')
    cy.get('[data-cy="prompt-tester-title"]').should('be.visible')
    
    // Should still not see admin features
    cy.get('[data-cy="nav-users"]').should('not.exist')
    cy.get('[data-cy="nav-settings"]').should('not.exist')
  })

  it('admin user has full access', () => {
    cy.mockAuth('admin')
    cy.visit('/')
    
    // Should see all features including admin sections
    cy.get('[data-cy="dashboard-title"]').should('be.visible')
    
    // Should see admin navigation
    cy.get('[data-cy="nav-users"]').should('be.visible')
    cy.get('[data-cy="nav-settings"]').should('be.visible')
    
    // Should be able to access admin pages
    cy.visit('/users')
    cy.get('[data-cy="user-management-title"]').should('be.visible')
    
    cy.visit('/settings')
    cy.get('[data-cy="settings-title"]').should('be.visible')
  })

  it('redirects unauthorized access attempts', () => {
    cy.mockAuth('free')
    
    // Try to access admin page
    cy.visit('/users')
    cy.url().should('eq', Cypress.config('baseUrl') + '/')
    
    cy.visit('/settings')
    cy.url().should('eq', Cypress.config('baseUrl') + '/')
  })
})
