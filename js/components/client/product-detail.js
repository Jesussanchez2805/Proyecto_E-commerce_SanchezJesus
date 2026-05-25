/**
 * product-detail.js
 * Web Component: <product-detail>
 * Modal de pantalla completa con detalle expandido del producto.
 * Emite eventos: 'add-to-cart', 'close-detail'
 *
 * feat: add product detail modal component
 */

import StorageService from '../../services/storage.js';

class ProductDetail extends HTMLElement {
  constructor() {
    super();
    this._productId = null;
  }

  connectedCallback() {
    this._injectStyles();
    this.innerHTML = `<div class="product-detail-overlay" id="detail-overlay"></div>`;
    this._bindOverlayClose();
  }

  _injectStyles() {
    if (document.getElementById('product-detail-styles')) return;
    const style = document.createElement('style');
    style.id = 'product-detail-styles';
    style.textContent = `
      .product-detail-overlay {
        position: fixed;
        inset: 0;
        z-index: var(--z-modal);
        pointer-events: none;
        opacity: 0;
        transition: opacity var(--duration-slow) var(--ease-out);
      }
      .product-detail-overlay.is-open {
        pointer-events: all;
        opacity: 1;
      }
      .product-detail-backdrop {
        position: absolute;
        inset: 0;
        background: rgba(0,0,0,0.55);
        backdrop-filter: blur(6px);
      }
      .product-detail-panel {
        position: absolute;
        right: 0; top: 0; bottom: 0;
        width: 100%;
        max-width: 860px;
        background: var(--color-white-pure);
        display: grid;
        grid-template-columns: 1fr 1fr;
        transform: translateX(100%);
        transition: transform var(--duration-slower) var(--ease-out);
        overflow: hidden;
      }
      .product-detail-overlay.is-open .product-detail-panel {
        transform: translateX(0);
      }

      /* Imagen */
      .product-detail-image {
        position: relative;
        background: var(--color-white-muted);
        overflow: hidden;
      }
      .product-detail-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform var(--duration-slower) var(--ease-out);
      }
      .product-detail-image:hover img { transform: scale(1.03); }
      .product-detail-image-placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: var(--color-gray-200);
      }

      /* Info */
      .product-detail-info {
        display: flex;
        flex-direction: column;
        padding: var(--space-12) var(--space-10);
        overflow-y: auto;
      }
      .product-detail-close {
        position: absolute;
        top: var(--space-5);
        right: var(--space-5);
        width: 40px;
        height: 40px;
        background: var(--color-white-pure);
        border: var(--border-thin);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: var(--color-gray-500);
        transition: all var(--duration-fast) var(--ease-out);
        z-index: 2;
      }
      .product-detail-close:hover {
        background: var(--color-black-rich);
        color: var(--color-white-pure);
        border-color: var(--color-black-rich);
      }

      .product-detail-cat {
        font-size: var(--text-xs);
        font-weight: var(--weight-medium);
        letter-spacing: var(--tracking-widest);
        text-transform: uppercase;
        color: var(--color-gray-400);
        margin-bottom: var(--space-3);
      }
      .product-detail-name {
        font-family: var(--font-display);
        font-size: clamp(1.75rem, 3vw, 2.5rem);
        font-weight: var(--weight-light);
        line-height: 1.1;
        letter-spacing: var(--tracking-tight);
        color: var(--color-black-rich);
        margin-bottom: var(--space-2);
      }
      .product-detail-code {
        font-family: var(--font-mono);
        font-size: var(--text-xs);
        color: var(--color-gray-300);
        letter-spacing: var(--tracking-wider);
        margin-bottom: var(--space-6);
      }
      .product-detail-divider {
        height: 1px;
        background: var(--color-gray-100);
        margin: var(--space-6) 0;
      }
      .product-detail-price {
        font-family: var(--font-mono);
        font-size: var(--text-2xl);
        font-weight: var(--weight-medium);
        color: var(--color-black-rich);
        letter-spacing: var(--tracking-wide);
        margin-bottom: var(--space-6);
      }
      .product-detail-description {
        font-size: var(--text-sm);
        line-height: var(--leading-loose);
        color: var(--color-gray-500);
        flex: 1;
        max-width: none;
      }
      .product-detail-actions {
        margin-top: var(--space-8);
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
      }
      .product-detail-shipping {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        font-size: var(--text-xs);
        color: var(--color-gray-400);
        letter-spacing: var(--tracking-wide);
        padding-top: var(--space-4);
      }

      @media (max-width: 768px) {
        .product-detail-panel {
          max-width: 100%;
          grid-template-columns: 1fr;
          grid-template-rows: 50vh 1fr;
          top: 0; left: 0; right: 0; bottom: 0;
        }
        .product-detail-info {
          padding: var(--space-6) var(--space-5);
        }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Abre el detalle de un producto por su ID.
   * @param {string} productId
   */
  open(productId) {
    const p = StorageService.products.getById(productId);
    if (!p) return;

    this._productId = productId;
    const overlay   = this.querySelector('#detail-overlay');

    overlay.innerHTML = `
      <div class="product-detail-backdrop" id="detail-backdrop"></div>
      <div class="product-detail-panel">

        <!-- Imagen -->
        <div class="product-detail-image">
          ${p.imageUrl
            ? `<img src="${this._esc(p.imageUrl)}" alt="${this._esc(p.name)}" />`
            : `<div class="product-detail-image-placeholder">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.5">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <path d="M21 15l-5-5L5 21"/>
                </svg>
               </div>`
          }
        </div>

        <!-- Info -->
        <div class="product-detail-info">
          <button class="product-detail-close" id="btn-close-detail" aria-label="Cerrar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
            </svg>
          </button>

          <p class="product-detail-cat">${this._esc(p.category?.name || 'Producto')}</p>
          <h2 class="product-detail-name">${this._esc(p.name)}</h2>
          <p class="product-detail-code">REF. ${this._esc(p.code)}</p>

          <div class="product-detail-divider"></div>

          <p class="product-detail-price">${StorageService.formatPrice(p.price)}</p>

          <p class="product-detail-description">
            ${this._esc(p.description || 'Producto de diseño premium. Consulta disponibilidad de tallas.')}
          </p>

          <div class="product-detail-actions">
            <button class="btn btn--accent btn--lg btn--full" id="btn-detail-add-cart">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              Agregar al carrito
            </button>
            <button class="btn btn--outline btn--lg btn--full" id="btn-detail-close-alt">
              Seguir explorando
            </button>
          </div>

          <div class="product-detail-shipping">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <rect x="1" y="3" width="15" height="13" rx="1"/>
              <path d="M16 8h4l3 5v3h-7V8zM5.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
            </svg>
            Envío gratis en compras mayores a $500.000 COP
          </div>
        </div>
      </div>
    `;

    // Abrir con animación
    requestAnimationFrame(() => {
      requestAnimationFrame(() => overlay.classList.add('is-open'));
    });

    document.body.style.overflow = 'hidden';

    // Eventos internos
    this.querySelector('#btn-close-detail').addEventListener('click', () => this.close());
    this.querySelector('#btn-detail-close-alt').addEventListener('click', () => this.close());
    this.querySelector('#detail-backdrop').addEventListener('click', () => this.close());
    this.querySelector('#btn-detail-add-cart').addEventListener('click', () => {
      const product = StorageService.products.getById(this._productId);
      this.dispatchEvent(new CustomEvent('add-to-cart', {
        bubbles: true,
        detail: { product },
      }));
      this.close();
    });
  }

  close() {
    const overlay = this.querySelector('#detail-overlay');
    if (!overlay) return;
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    this.dispatchEvent(new CustomEvent('close-detail', { bubbles: true }));
    setTimeout(() => { overlay.innerHTML = ''; }, 500);
  }

  _bindOverlayClose() {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') this.close();
    });
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

customElements.define('product-detail', ProductDetail);
export default ProductDetail;
