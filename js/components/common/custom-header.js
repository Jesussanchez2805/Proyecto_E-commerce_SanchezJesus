/**
 * custom-header.js
 * Web Component: <custom-header>
 * Header principal del e-commerce cliente.
 * Muestra logo, nav de categorías, buscador y contador del carrito.
 * Emite eventos: 'open-cart', 'search-change', 'filter-category'
 *
 * feat: add custom header component with search and cart trigger
 */

import StorageService from '../../services/storage.js';

class CustomHeader extends HTMLElement {
  constructor() {
    super();
    this._cartCount = 0;
    this._searchTimeout = null;
  }

  connectedCallback() {
    this._render();
    this._bindEvents();
  }

  _render() {
    const categories = StorageService.categories.getAll();

    this.innerHTML = `
      <header class="site-header" role="banner">
        <!-- Barra superior -->
        <div class="site-header__top">
          <p class="site-header__announcement">
            Envío gratuito en compras superiores a $500.000 COP
          </p>
        </div>

        <!-- Barra principal -->
        <div class="site-header__main">
          <div class="site-header__inner container">

            <!-- Hamburger (mobile) -->
            <button class="site-header__hamburger" id="btn-menu" aria-label="Abrir menú">
              <span></span><span></span><span></span>
            </button>

            <!-- Logo -->
            <a href="index.html" class="site-header__logo" aria-label="Inicio">
              <span class="site-header__logo-mark">S</span>
              <span class="site-header__logo-text">STORE</span>
            </a>

            <!-- Nav categorías (desktop) -->
            <nav class="site-header__nav hide-mobile" aria-label="Categorías">
              <ul class="site-header__nav-list">
                <li>
                  <button class="site-header__nav-item is-active" data-category="all">
                    Todo
                  </button>
                </li>
                ${categories.map(c => `
                  <li>
                    <button class="site-header__nav-item" data-category="${c.id}">
                      ${this._esc(c.name)}
                    </button>
                  </li>
                `).join('')}
              </ul>
            </nav>

            <!-- Acciones derecha -->
            <div class="site-header__actions">
              <!-- Buscador -->
              <div class="site-header__search" id="search-container">
                <button class="site-header__icon-btn" id="btn-search-toggle" aria-label="Buscar">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
                  </svg>
                </button>
                <div class="site-header__search-drawer" id="search-drawer">
                  <input
                    type="search"
                    id="search-input"
                    class="site-header__search-input"
                    placeholder="Buscar productos..."
                    autocomplete="off"
                    aria-label="Buscar productos"
                  />
                  <button class="site-header__icon-btn" id="btn-search-close" aria-label="Cerrar búsqueda">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                      <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Carrito -->
              <button class="site-header__icon-btn site-header__cart-btn" id="btn-cart" aria-label="Abrir carrito">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
                <span class="site-header__cart-badge" id="cart-badge" style="display:none;">0</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Nav móvil (drawer) -->
        <div class="site-header__mobile-nav" id="mobile-nav" aria-hidden="true">
          <ul class="site-header__mobile-nav-list">
            <li>
              <button class="site-header__mobile-nav-item is-active" data-category="all">Todo</button>
            </li>
            ${categories.map(c => `
              <li>
                <button class="site-header__mobile-nav-item" data-category="${c.id}">
                  ${this._esc(c.name)}
                </button>
              </li>
            `).join('')}
          </ul>
        </div>
      </header>
    `;
  }

  _bindEvents() {
    // Filtro por categoría — desktop
    this.querySelectorAll('.site-header__nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        this.querySelectorAll('.site-header__nav-item').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this._emit('filter-category', { categoryId: btn.dataset.category });
      });
    });

    // Filtro por categoría — mobile
    this.querySelectorAll('.site-header__mobile-nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        this.querySelectorAll('.site-header__mobile-nav-item').forEach(b => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        this._closeMobileMenu();
        this._emit('filter-category', { categoryId: btn.dataset.category });
      });
    });

    // Toggle búsqueda
    this.querySelector('#btn-search-toggle').addEventListener('click', () => {
      this._openSearch();
    });

    this.querySelector('#btn-search-close').addEventListener('click', () => {
      this._closeSearch();
    });

    // Buscador en tiempo real
    this.querySelector('#search-input').addEventListener('input', e => {
      clearTimeout(this._searchTimeout);
      this._searchTimeout = setTimeout(() => {
        this._emit('search-change', { query: e.target.value });
      }, 280);
    });

    // Escape cierra búsqueda
    this.querySelector('#search-input').addEventListener('keydown', e => {
      if (e.key === 'Escape') this._closeSearch();
    });

    // Carrito
    this.querySelector('#btn-cart').addEventListener('click', () => {
      this._emit('open-cart', {});
    });

    // Hamburger
    this.querySelector('#btn-menu').addEventListener('click', () => {
      this._toggleMobileMenu();
    });
  }

  _openSearch() {
    const drawer = this.querySelector('#search-drawer');
    drawer.classList.add('is-open');
    setTimeout(() => this.querySelector('#search-input').focus(), 200);
  }

  _closeSearch() {
    const drawer = this.querySelector('#search-drawer');
    drawer.classList.remove('is-open');
    this.querySelector('#search-input').value = '';
    this._emit('search-change', { query: '' });
  }

  _toggleMobileMenu() {
    const nav = this.querySelector('#mobile-nav');
    const btn = this.querySelector('#btn-menu');
    const isOpen = nav.classList.toggle('is-open');
    btn.classList.toggle('is-open', isOpen);
    nav.setAttribute('aria-hidden', !isOpen);
  }

  _closeMobileMenu() {
    const nav = this.querySelector('#mobile-nav');
    const btn = this.querySelector('#btn-menu');
    nav.classList.remove('is-open');
    btn.classList.remove('is-open');
    nav.setAttribute('aria-hidden', 'true');
  }

  /**
   * Actualiza el contador de ítems del carrito en el badge.
   * @param {number} count
   */
  updateCartCount(count) {
    this._cartCount = count;
    const badge = this.querySelector('#cart-badge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent    = count > 99 ? '99+' : count;
      badge.style.display  = 'flex';
    } else {
      badge.style.display  = 'none';
    }
  }

  /**
   * Resetea el filtro de categoría al estado "Todo".
   */
  resetCategoryFilter() {
    this.querySelectorAll('.site-header__nav-item, .site-header__mobile-nav-item').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.category === 'all');
    });
  }

  _emit(eventName, detail) {
    this.dispatchEvent(new CustomEvent(eventName, { bubbles: true, detail }));
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

customElements.define('custom-header', CustomHeader);
export default CustomHeader;
