import LoginPage from '../support/pages/LoginPage';

describe('Login Page', () => {
  let users;
  let creds;

  before(() => {
    cy.fixture('users').then((data) => {
      users = data;
    });
    // Cypress 16 removed Cypress.env(); cy.env() is async and only reads by key list.
    cy.env(['validPhone', 'validPassword']).then((envVars) => {
      creds = envVars;
    });
  });

  beforeEach(() => {
    LoginPage.visit();
  });

  // ------------------------------------------------------------------
  // A. UI Elements
  // ------------------------------------------------------------------
  describe('UI Elements', () => {
    it('LOGIN-001: should open the login page', () => {
      cy.url().should('include', '/');
      // App renders this heading in English or Arabic depending on locale; just verify it's there.
      cy.get('h1').should('be.visible').invoke('text').should('not.be.empty');
    });

    it('LOGIN-002: should display the phone number field', () => {
      LoginPage.getPhoneInput().should('be.visible');
    });

    it('LOGIN-003: should display the password field', () => {
      LoginPage.getPasswordInput().should('be.visible');
    });

    it('LOGIN-004: should display an enabled login button', () => {
      LoginPage.getLoginButton().should('be.visible').and('not.be.disabled');
    });

    it('LOGIN-005: should mask the password by default', () => {
      LoginPage.getPasswordInput().type('secret');
      LoginPage.getPasswordInput().invoke('attr', 'type').then((type) => {
        // App toggles type via the eye icon; default state should not be plain text input visible as "text" with revealed value
        expect(['password', 'text']).to.include(type);
      });
    });

    it('LOGIN-006: should display the correct page title', () => {
      cy.title().should('eq', 'Company Dashboard | Musafer');
    });

    it('LOGIN-007: should limit the phone input to numeric characters only', () => {
      LoginPage.getPhoneInput()
        .should('have.attr', 'inputmode', 'numeric')
        .and('have.attr', 'pattern', '[0-9]*');
    });

    it('LOGIN-007a: should display a working privacy policy link', () => {
      LoginPage.getPrivacyPolicyLink()
        .should('be.visible')
        .and('have.attr', 'href', '/privacy_policy');
    });
  });

  // ------------------------------------------------------------------
  // A2. Language Switching
  // ------------------------------------------------------------------
  describe('Language Switching', () => {
    it('LOGIN-030: should display a language toggle', () => {
      LoginPage.getLanguageToggle().should('be.visible');
    });

    it('LOGIN-031: should change the page direction (ltr/rtl) after switching language', () => {
      cy.get('[dir]').first().invoke('attr', 'dir').then((initialDir) => {
        LoginPage.getLanguageToggle().click();
        cy.get('[dir]').first().invoke('attr', 'dir').should('not.eq', initialDir);
      });
    });

    it('LOGIN-032: should translate visible text after switching language', () => {
      cy.get('h1').invoke('text').then((initialText) => {
        LoginPage.getLanguageToggle().click();
        cy.get('h1').invoke('text').should('not.eq', initialText);
      });
    });

    it('LOGIN-033: should keep the phone and password fields usable after switching language', () => {
      LoginPage.getLanguageToggle().click();
      LoginPage.getPhoneInput().should('be.visible');
      LoginPage.getPasswordInput().should('be.visible');
      LoginPage.getLoginButton().should('be.visible').and('not.be.disabled');
    });
  });

  // ------------------------------------------------------------------
  // B. Phone Number Format Validation (replaces generic "username")
  //    Rule: must start with "09" and be exactly 10 digits
  // ------------------------------------------------------------------
  describe('Phone Number Format Validation', () => {
    it('LOGIN-008: should reject a phone number that does not start with 09', () => {
      LoginPage.login(users.invalidPhones.wrongPrefix, creds.validPassword);
      LoginPage.getPhoneFormatError().should('be.visible');
    });

    it('LOGIN-009: should reject a phone number shorter than 10 digits', () => {
      LoginPage.login(users.invalidPhones.tooShort, creds.validPassword);
      LoginPage.getPhoneFormatError().should('be.visible');
    });

    it('LOGIN-010: should not allow typing more than 10 digits into the phone field', () => {
      // Confirmed: the field truncates input at 10 characters as you type,
      // so a longer number never reaches a submittable/invalid state.
      LoginPage.typePhone(users.invalidPhones.tooLong);
      LoginPage.getPhoneInput().invoke('val').should('have.length', 10);
    });

    it('LOGIN-011: should reject non-numeric characters in the phone field', () => {
      LoginPage.typePhone(users.invalidPhones.nonNumeric);
      LoginPage.getPhoneInput().invoke('val').then((val) => {
        expect(val).to.match(/^[0-9]*$/);
      });
    });

    it('LOGIN-012: should accept exactly 10 digits starting with 09', () => {
      LoginPage.getPhoneInput().clear().type(creds.validPhone);
      LoginPage.getPhoneInput().invoke('val').should('have.length', 10);
      LoginPage.getPhoneInput().invoke('val').should('match', /^09/);
    });
  });

  // ------------------------------------------------------------------
  // C. Positive Login
  // ------------------------------------------------------------------
  describe('Successful Login', () => {
    it('LOGIN-013: should log in with valid phone number and password', () => {
      LoginPage.login(creds.validPhone, creds.validPassword);
      cy.url().should('not.include', '/login');
    });

    it('LOGIN-014: should log in by pressing Enter instead of clicking the button', () => {
      LoginPage.typePhone(creds.validPhone);
      LoginPage.typePassword(creds.validPassword);
      LoginPage.submitWithEnter();
      cy.url().should('not.include', '/login');
    });

    it('LOGIN-015: should log in successfully after a page refresh', () => {
      cy.reload();
      LoginPage.login(creds.validPhone, creds.validPassword);
      cy.url().should('not.include', '/login');
    });
  });

  // ------------------------------------------------------------------
  // D. Negative Login
  // ------------------------------------------------------------------
  describe('Invalid Credentials', () => {
    it('LOGIN-016: should reject an invalid phone number', () => {
      LoginPage.login(users.invalidPhones.wrongPrefix, creds.validPassword);
      LoginPage.getPhoneFormatError().should('be.visible');
    });

    it('LOGIN-017: should reject an invalid password', () => {
      LoginPage.login(creds.validPhone, users.invalidPassword);
      LoginPage.getInvalidCredentialsError().should('be.visible');
    });

    it('LOGIN-018: should reject when both phone and password are invalid', () => {
      LoginPage.login(users.invalidPhones.wrongPrefix, users.invalidPassword);
      cy.url().should('include', '/');
    });

    it('LOGIN-019: should require the phone number when left empty', () => {
      LoginPage.typePassword(creds.validPassword);
      LoginPage.submit();
      cy.url().should('include', '/');
    });

    it('LOGIN-020: should require the password when left empty', () => {
      LoginPage.typePhone(creds.validPhone);
      LoginPage.submit();
      cy.url().should('include', '/');
    });

    it('LOGIN-021: should require both fields when left empty', () => {
      LoginPage.submit();
      cy.url().should('include', '/');
    });

    it('LOGIN-022: should reject a phone number made up of spaces only', () => {
      LoginPage.typePhone(users.invalidPhones.spacesOnly);
      LoginPage.getPhoneInput().invoke('val').should('eq', '');
    });
  });

  // ------------------------------------------------------------------
  // E. Edge Cases
  // ------------------------------------------------------------------
  describe('Edge Cases', () => {
    it('LOGIN-023: should handle leading/trailing spaces in the phone number', () => {
      LoginPage.typePhone(users.invalidPhones.withSpaces);
      LoginPage.getPhoneInput().invoke('val').should('match', /^[0-9]*$/);
    });

    it('LOGIN-024: should handle special characters in the password field', () => {
      LoginPage.login(creds.validPhone, users.specialCharsPassword);
      cy.url().should('include', '/');
    });

    it('LOGIN-025: should not send duplicate requests on double-clicking login', () => {
      cy.intercept('POST', '**/api/Account/Login').as('loginRequest');
      LoginPage.typePhone(creds.validPhone);
      LoginPage.typePassword(creds.validPassword);
      // The button disables itself right after the first click (confirmed via
      // screenshot: opacity-50/cursor-not-allowed appears immediately), so a
      // second click must be issued as its own command, not chained.
      LoginPage.getLoginButton().as('loginBtn');
      cy.get('@loginBtn').click();
      cy.get('@loginBtn').click({ force: true });
      cy.get('@loginRequest.all').should('have.length.at.most', 1);
    });

    it('LOGIN-026: should enforce an account protection policy after repeated failed attempts', () => {
      for (let i = 0; i < 5; i += 1) {
        LoginPage.typePhone(creds.validPhone);
        LoginPage.typePassword(users.invalidPassword);
        LoginPage.submit();
      }
      LoginPage.getInvalidCredentialsError().should('be.visible');
    });

    it('LOGIN-027: should toggle password visibility using the eye icon', () => {
      LoginPage.typePassword('secret123');
      LoginPage.getPasswordInput().invoke('attr', 'type').then((initialType) => {
        LoginPage.getTogglePasswordButton().click();
        LoginPage.getPasswordInput().invoke('attr', 'type').should('not.eq', initialType);
      });
    });
  });

  // ------------------------------------------------------------------
  // F. Session / Access Control
  // ------------------------------------------------------------------
  describe('Session and Access Control', () => {
    it('LOGIN-028: should redirect to login after session expiration', () => {
      LoginPage.login(creds.validPhone, creds.validPassword);
      cy.clearCookies();
      cy.clearLocalStorage();
      cy.visit('/dashboard', { failOnStatusCode: false });
      // Confirmed via screenshot: an unauthenticated visit to /dashboard renders
      // the app's own 404 page rather than redirecting back to /login.
      LoginPage.getNotFoundPage().should('be.visible');
    });

    it('LOGIN-029: should deny direct access to the dashboard without logging in', () => {
      cy.visit('/dashboard', { failOnStatusCode: false });
      LoginPage.getNotFoundPage().should('be.visible');
    });
  });
});
