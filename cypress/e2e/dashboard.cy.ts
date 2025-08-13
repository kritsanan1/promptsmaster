
describe('Dashboard E2E Tests', () => {
  beforeEach(() => {
    cy.mockAuth('free')
    cy.visit('/')
  })

  it('displays dashboard with analytics', () => {
    cy.get('[data-cy="dashboard-title"]').should('contain', 'AI Performance Dashboard')
    cy.get('[data-cy="total-prompts"]').should('be.visible')
    cy.get('[data-cy="avg-response-time"]').should('be.visible')
    cy.get('[data-cy="avg-accuracy"]').should('be.visible')
  })

  it('allows time range selection', () => {
    cy.get('[data-cy="time-range-selector"]').should('be.visible')
    cy.get('[data-cy="time-range-selector"]').select('7d')
    cy.get('[data-cy="time-range-selector"]').should('have.value', '7d')
  })

  it('shows export and report buttons', () => {
    cy.get('[data-cy="export-button"]').should('be.visible')
    cy.get('[data-cy="generate-report-button"]').should('be.visible')
  })

  it('navigates to different sections', () => {
    cy.get('[data-cy="nav-prompt-tester"]').click()
    cy.url().should('include', '/prompt-tester')
    
    cy.get('[data-cy="nav-dashboard"]').click()
    cy.url().should('eq', Cypress.config('baseUrl') + '/')
  })
})
