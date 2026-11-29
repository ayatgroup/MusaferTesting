// Page Object for the Login page (Arabic RTL UI).
// Centralizes selectors so UI changes only require edits here.
class LoginPage {
  visit() {
    cy.visit('/');
    return this;
  }

  getPhoneInput() {
    return cy.get('input[name="Identification"]');
  }

  getPasswordInput() {
    return cy.get('#Password');
  }

  getTogglePasswordButton() {
    return cy.get('#Password').parent().find('button');
  }

  getLoginButton() {
    return cy.get('button[type="submit"]');
  }

  getPrivacyPolicyLink() {
    return cy.get('a[href="/privacy_policy"]');
  }

  // Same flag-icon toggle element used on the Privacy Policy page.
  getLanguageToggle() {
    return cy.get('.iconWrapper');
  }

  // The app uses slightly different wording depending on the violation
  // (e.g. "must start with '09' and contain 10 digits" vs "must be exactly
  // 10 digits starting with '09'"), so match on the parts common to both.
  getPhoneFormatError() {
    return cy.contains(/09.*10 digits|10 digits.*09/i);
  }

  // Confirmed via screenshot: app shows this exact text on wrong credentials.
  getInvalidCredentialsError() {
    return cy.contains('Invalid Phone number Or Password');
  }

  // Confirmed via screenshot: unauthenticated /dashboard renders a real 404 page.
  getNotFoundPage() {
    return cy.contains('404');
  }

  typePhone(phone) {
    this.getPhoneInput().clear().type(phone);
    return this;
  }

  typePassword(password) {
    this.getPasswordInput().clear().type(password);
    return this;
  }

  submit() {
    this.getLoginButton().click();
    return this;
  }

  submitWithEnter() {
    this.getPasswordInput().type('{enter}');
    return this;
  }

  login(phone, password) {
    this.typePhone(phone);
    this.typePassword(password);
    this.submit();
    return this;
  }
}

export default new LoginPage();
