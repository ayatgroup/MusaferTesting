import LoginPage from '../support/pages/LoginPage';
import PrivacyPolicyPage from '../support/pages/PrivacyPolicyPage';

describe('Privacy Policy Page', () => {
  // ------------------------------------------------------------------
  // A. Page Access
  // ------------------------------------------------------------------
  describe('Page Access', () => {
    it('PRIVACY-001: should open directly via its URL', () => {
      PrivacyPolicyPage.visit();
      cy.url().should('include', '/privacy_policy');
      PrivacyPolicyPage.getHeading().should('be.visible').and('contain.text', 'Privacy Policy');
    });

    it('PRIVACY-002: should display the full policy content', () => {
      PrivacyPolicyPage.visit();
      PrivacyPolicyPage.getContent().should('be.visible').invoke('text').should('not.be.empty');
    });

    it('PRIVACY-003: should be reachable from the login page link', () => {
      LoginPage.visit();
      LoginPage.getPrivacyPolicyLink().click();
      cy.url().should('include', '/privacy_policy');
      PrivacyPolicyPage.getHeading().should('be.visible');
    });
  });

  // ------------------------------------------------------------------
  // B. Language Switching
  // ------------------------------------------------------------------
  describe('Language Switching', () => {
    beforeEach(() => {
      PrivacyPolicyPage.visit();
    });

    it('PRIVACY-004: should display a language toggle', () => {
      PrivacyPolicyPage.getLanguageToggle().should('be.visible');
    });

    it('PRIVACY-005: should change the page direction (ltr/rtl) after switching language', () => {
      // The dir attribute lives on the root content div, not <html>.
      cy.get('[dir]').first().invoke('attr', 'dir').then((initialDir) => {
        PrivacyPolicyPage.getLanguageToggle().click();
        cy.get('[dir]').first().invoke('attr', 'dir').should('not.eq', initialDir);
      });
    });

    it('PRIVACY-006: should display translated content after switching language', () => {
      PrivacyPolicyPage.getContent().invoke('text').then((initialText) => {
        PrivacyPolicyPage.getLanguageToggle().click();
        PrivacyPolicyPage.getContent().invoke('text').should('not.eq', initialText);
      });
    });
  });
});
