
declare global {
  namespace Cypress {
    interface Chainable {
      mockAuth(userRole?: string): Chainable<void>
      login(email?: string, password?: string): Chainable<void>
    }
  }
}

export {}
