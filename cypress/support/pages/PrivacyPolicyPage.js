class PrivacyPolicyPage {
  visit() {
    cy.visit('/privacy_policy');
    return this;
  }

  getHeading() {
    return cy.get('h2');
  }

  getContent() {
    return cy.get('.px-10');
  }

  // Same flag-icon toggle element used on the Login page.
  getLanguageToggle() {
    return cy.get('.iconWrapper');
  }
}

export default new PrivacyPolicyPage();
