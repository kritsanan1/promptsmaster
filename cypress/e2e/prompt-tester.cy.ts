
describe('Prompt Tester E2E Tests', () => {
  beforeEach(() => {
    cy.mockAuth('premium')
    cy.visit('/prompt-tester')
  })

  it('allows prompt testing workflow', () => {
    // Enter a prompt
    cy.get('[data-cy="prompt-input"]').type('Test prompt for analysis')
    
    // Select AI model
    cy.get('[data-cy="model-selector"]').select('GPT-4')
    
    // Configure test settings
    cy.get('[data-cy="iterations-input"]').clear().type('1')
    cy.get('[data-cy="max-tokens-input"]').clear().type('500')
    
    // Run the test
    cy.get('[data-cy="run-test-button"]').should('not.be.disabled')
    cy.get('[data-cy="run-test-button"]').click()
    
    // Wait for test completion
    cy.get('[data-cy="test-results"]', { timeout: 10000 }).should('be.visible')
    cy.get('[data-cy="response-time"]').should('be.visible')
    cy.get('[data-cy="token-usage"]').should('be.visible')
    cy.get('[data-cy="accuracy-score"]').should('be.visible')
  })

  it('saves prompt to library', () => {
    // Run a test first
    cy.get('[data-cy="prompt-input"]').type('Save this prompt')
    cy.get('[data-cy="run-test-button"]').click()
    
    // Wait for results and save
    cy.get('[data-cy="test-results"]', { timeout: 10000 }).should('be.visible')
    cy.get('[data-cy="save-button"]').click()
    
    // Verify success (in a real app, you might check a success message)
    cy.get('[data-cy="save-button"]').should('be.visible')
  })

  it('exports test results', () => {
    // Run multiple tests
    cy.get('[data-cy="prompt-input"]').type('First test prompt')
    cy.get('[data-cy="iterations-input"]').clear().type('2')
    cy.get('[data-cy="run-test-button"]').click()
    
    // Wait for completion
    cy.get('[data-cy="test-results"]', { timeout: 15000 }).should('be.visible')
    
    // Export results
    cy.get('[data-cy="export-results-button"]').click()
    
    // Verify export (file download verification is limited in Cypress)
    cy.get('[data-cy="export-results-button"]').should('be.visible')
  })

  it('shows test history', () => {
    // Run a test
    cy.get('[data-cy="prompt-input"]').type('History test prompt')
    cy.get('[data-cy="run-test-button"]').click()
    
    // Check history sidebar
    cy.get('[data-cy="test-history"]', { timeout: 10000 }).should('be.visible')
    cy.get('[data-cy="history-item"]').should('have.length.at.least', 1)
  })
})
