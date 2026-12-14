import { t } from './i18n.js';

class SiteFooter extends HTMLElement {
  static observedAttributes = ['lang'];
  #built = false;
  #refs = {};

  connectedCallback() {
    if (!this.#built) {
      this.#build();
      this.#built = true;
    }
    this.#render();
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'lang' && oldVal !== newVal && this.#built) {
      this.#render();
    }
  }

  #build() {
    const footer = document.createElement('footer');
    footer.className = 'site-footer';

    const inner = document.createElement('div');
    inner.className = 'container site-footer__inner';

    const brand = document.createElement('div');
    brand.className = 'site-footer__brand';

    const author = document.createElement('span');
    author.className = 'site-footer__author';

    const sep = document.createElement('span');
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '•';

    const privacy = document.createElement('span');
    privacy.className = 'site-footer__privacy';

    brand.append(author, sep, privacy);

    const nav = document.createElement('nav');
    nav.className = 'site-footer__links';
    nav.setAttribute('aria-label', 'Footer');

    const repoLink = document.createElement('a');
    repoLink.href = 'https://github.com/CesarOvies/MultiClientRagnarokEL';
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';

    const llmsLink = document.createElement('a');
    llmsLink.href = './llms.txt';

    const licenseLink = document.createElement('a');
    licenseLink.href = 'https://github.com/CesarOvies/MultiClientRagnarokEL/blob/main/LICENSE';
    licenseLink.target = '_blank';
    licenseLink.rel = 'noopener noreferrer';

    nav.append(repoLink, llmsLink, licenseLink);
    inner.append(brand, nav);
    footer.append(inner);
    this.append(footer);

    this.#refs = { author, privacy, repoLink, llmsLink, licenseLink };
  }

  #render() {
    const lang = this.getAttribute('lang') || 'pt-BR';
    this.#refs.author.textContent = t('footerAuthor', null, lang);
    this.#refs.privacy.textContent = t('footerPrivacy', null, lang);
    this.#refs.repoLink.textContent = t('footerRepo', null, lang);
    this.#refs.llmsLink.textContent = t('footerLlms', null, lang);
    this.#refs.licenseLink.textContent = t('footerLicense', null, lang);
  }
}

if (!customElements.get('site-footer')) {
  customElements.define('site-footer', SiteFooter);
}
