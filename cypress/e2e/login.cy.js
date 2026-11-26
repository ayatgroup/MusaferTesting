describe('Musafeer Login Tests', () => {

  it('should open the login page', () => {

    cy.visit('http://10.10.100.5:9915/')

    cy.get('body').should('be.visible')

  })

})