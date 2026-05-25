/**
 * product-card.js
 * Web Component: <product-card>
 * Tarjeta de producto para el grid del catálogo.
 * Atributos observados: product-id
 * Emite eventos: 'view-product', 'add-to-cart'
 *
 * feat: add product card component with hover interactions
 */

import StorageService from '../../services/storage.js';

class ProductCard extends HTMLElement {
  static get observedAttributes() {
    return ['product-id'];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'product-id' && oldVal !== newVal) {
      this._productId = newVal;
      this._render();
    }
  }

  connectedCallback() {
    this._productId = this.getAttribute('product-id');
    this._render();
    this._bindEvents();
  }

  _render() {
    if (!this._productId) return;
    const p = StorageService.products.getById(this._productId);
    if (!p) return;

    this.className = 'product-card';
    this.setAttribute('role', 'article');

    this.innerHTML = `
      <div class="product-card__image-wrap">
        ${p.imageUrl
          ? `<img
               class="product-card__image"
               src="${this._esc(p.imageUrl)}"
               alt="${this._esc(p.name)}"
               loading="lazy"
               onerror="this.parentElement.classList.add('no-image')"
             />`
          : `<div class="product-card__image-placeholder">
               <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.75" opacity="0.2">
                 <rect x="3" y="3" width="18" height="18" rx="2"/>
                 <circle cx="8.5" cy="8.5" r="1.5"/>
                 <path d="M21 15l-5-5L5 21"/>
               </svg>
             </div>`
        }
        <div class="product-card__overlay">
          <button class="product-card__quick-view" data-action="view">
            Vista rápida
          </button>
        </div>
        ${p.category ? `<span class="product-card__category-tag">${this._esc(p.category.name)}</span>` : ''}
      </div>

      <div class="product-card__info">
        <div class="product-card__meta">
          <h3 class="product-card__name">${this._esc(p.name)}</h3>
          <p class="product-card__code">${this._esc(p.code)}</p>
        </div>
        <div class="product-card__footer">
          <span class="price">${StorageService.formatPrice(p.price)}</span>
          <button class="product-card__add-btn" data-action="add-to-cart" aria-label="Agregar al carrito">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  _bindEvents() {
    this.addEventListener('click', e => {
      const action = e.target.closest('[data-action]')?.dataset.action;
      if (!action) {
        // Clic en la card entera → ver detalle
        this.dispatchEvent(new CustomEvent('view-product', {
          bubbles: true,
          detail: { productId: this._productId },
        }));
        return;
      }
      if (action === 'view') {
        this.dispatchEvent(new CustomEvent('view-product', {
          bubbles: true,
          detail: { productId: this._productId },
        }));
      }
      if (action === 'add-to-cart') {
        e.stopPropagation();
        const p = StorageService.products.getById(this._productId);
        this.dispatchEvent(new CustomEvent('add-to-cart', {
          bubbles: true,
          detail: { product: p },
        }));
        this._animateAddBtn();
      }
    });
  }

  _animateAddBtn() {
    const btn = this.querySelector('[data-action="add-to-cart"]');
    if (!btn) return;
    btn.classList.add('added');
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 12l5 5L20 7" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `;
    setTimeout(() => {
      btn.classList.remove('added');
      btn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
      `;
    }, 1400);
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

customElements.define('product-card', ProductCard);
export default ProductCard;
