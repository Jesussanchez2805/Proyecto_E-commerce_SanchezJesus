/**
 * shopping-cart.js
 * Web Component: <shopping-cart>
 * Carrito lateral (drawer) con desglose de items, total dinámico
 * y formulario de checkout con validación completa.
 * Emite: 'cart-updated', 'order-placed'
 *
 * feat: add shopping cart component with checkout flow
 */

import StorageService from '../../services/storage.js';
import NotificationToast from '../common/notification-toast.js';

class ShoppingCart extends HTMLElement {
  constructor() {
    super();
    this._items   = this._loadItems();
    this._view    = 'cart'; // 'cart' | 'checkout'
    this._isOpen  = false;
  }

  connectedCallback() {
    this._injectStyles();
    this._render();
    this._bindGlobalEvents();
  }

  /* ── PERSISTENCIA LOCAL DEL CARRITO ─────────── */

  _loadItems() {
    try {
      return JSON.parse(sessionStorage.getItem('store_cart') || '[]');
    } catch { return []; }
  }

  _saveItems() {
    sessionStorage.setItem('store_cart', JSON.stringify(this._items));
    this.dispatchEvent(new CustomEvent('cart-updated', {
      bubbles: true,
      detail: { count: this._getTotalCount() },
    }));
  }

  _getTotalCount() {
    return this._items.reduce((s, i) => s + i.quantity, 0);
  }

  _getTotal() {
    return this._items.reduce((s, i) => s + i.price * i.quantity, 0);
  }

  /* ── API PÚBLICA ─────────────────────────────── */

  /**
   * Agrega un producto al carrito o incrementa su cantidad.
   * @param {Object} product
   */
  addItem(product) {
    const existing = this._items.find(i => i.id === product.id);
    if (existing) {
      existing.quantity++;
    } else {
      this._items.push({
        id:       product.id,
        code:     product.code,
        name:     product.name,
        price:    product.price,
        imageUrl: product.imageUrl || '',
        quantity: 1,
      });
    }
    this._saveItems();
    this._refreshPanel();
  }

  /** Abre el drawer del carrito */
  open() {
    this._isOpen = true;
    this._view   = 'cart';
    this.querySelector('#cart-drawer').classList.add('is-open');
    this.querySelector('#cart-backdrop').classList.add('is-open');
    document.body.style.overflow = 'hidden';
    this._refreshPanel();
  }

  /** Cierra el drawer */
  close() {
    this._isOpen = false;
    this.querySelector('#cart-drawer').classList.remove('is-open');
    this.querySelector('#cart-backdrop').classList.remove('is-open');
    document.body.style.overflow = '';
  }

  /* ── RENDER PRINCIPAL ────────────────────────── */

  _render() {
    this.innerHTML = `
      <div class="cart-backdrop" id="cart-backdrop"></div>
      <aside class="cart-drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrito de compras">
        <div class="cart-header">
          <h2 class="cart-title" id="cart-title">Carrito</h2>
          <button class="cart-close" id="btn-cart-close" aria-label="Cerrar carrito">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        <div class="cart-body" id="cart-body"></div>
      </aside>
    `;

    this._refreshPanel();
    this.querySelector('#btn-cart-close').addEventListener('click', () => this.close());
    this.querySelector('#cart-backdrop').addEventListener('click', () => this.close());
  }

  _refreshPanel() {
    const body  = this.querySelector('#cart-body');
    const title = this.querySelector('#cart-title');
    if (!body) return;

    if (this._view === 'checkout') {
      title.textContent = 'Finalizar Compra';
      body.innerHTML    = this._buildCheckout();
      this._bindCheckoutEvents();
    } else {
      title.textContent = `Carrito (${this._getTotalCount()})`;
      body.innerHTML    = this._buildCartView();
      this._bindCartEvents();
    }
  }

  /* ── VISTA: CARRITO ──────────────────────────── */

  _buildCartView() {
    if (this._items.length === 0) {
      return `
        <div class="cart-empty">
          <div class="cart-empty__icon">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.75">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
          </div>
          <p class="cart-empty__title">Tu carrito está vacío</p>
          <p class="cart-empty__sub">Explora el catálogo y agrega tus piezas favoritas.</p>
          <button class="btn btn--outline btn--sm" id="btn-continue-shopping">
            Ver catálogo
          </button>
        </div>
      `;
    }

    return `
      <ul class="cart-items" id="cart-items-list">
        ${this._items.map(item => this._buildCartItem(item)).join('')}
      </ul>

      <div class="cart-summary">
        <div class="cart-summary__row">
          <span>Subtotal (${this._getTotalCount()} items)</span>
          <span class="price">${StorageService.formatPrice(this._getTotal())}</span>
        </div>
        <div class="cart-summary__row cart-summary__row--total">
          <span>Total</span>
          <span class="price price--large">${StorageService.formatPrice(this._getTotal())}</span>
        </div>
        <p class="cart-summary__shipping">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <rect x="1" y="3" width="15" height="13" rx="1"/>
            <path d="M16 8h4l3 5v3h-7V8zM5.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM18.5 21a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/>
          </svg>
          ${this._getTotal() >= 500000
            ? '<strong style="color:var(--color-success)">¡Envío gratis incluido!</strong>'
            : `Envío gratis al superar ${StorageService.formatPrice(500000)}`
          }
        </p>
        <button class="btn btn--accent btn--full btn--lg" id="btn-go-checkout">
          Proceder al pago
        </button>
        <button class="btn btn--ghost btn--full btn--sm" id="btn-clear-cart">
          Vaciar carrito
        </button>
      </div>
    `;
  }

  _buildCartItem(item) {
    return `
      <li class="cart-item" data-id="${item.id}">
        <div class="cart-item__image">
          ${item.imageUrl
            ? `<img src="${this._esc(item.imageUrl)}" alt="${this._esc(item.name)}" loading="lazy"/>`
            : `<div class="cart-item__image-placeholder">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3">
                  <rect x="3" y="3" width="18" height="18" rx="2"/>
                </svg>
               </div>`
          }
        </div>
        <div class="cart-item__info">
          <p class="cart-item__name">${this._esc(item.name)}</p>
          <p class="cart-item__code">${this._esc(item.code)}</p>
          <div class="cart-item__row">
            <div class="cart-item__qty">
              <button class="cart-item__qty-btn" data-action="decrease" data-id="${item.id}" aria-label="Disminuir">−</button>
              <span class="cart-item__qty-value">${item.quantity}</span>
              <button class="cart-item__qty-btn" data-action="increase" data-id="${item.id}" aria-label="Aumentar">+</button>
            </div>
            <span class="price" style="font-size:0.875rem;">${StorageService.formatPrice(item.price * item.quantity)}</span>
          </div>
        </div>
        <button class="cart-item__remove" data-action="remove" data-id="${item.id}" aria-label="Eliminar">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
          </svg>
        </button>
      </li>
    `;
  }

  _bindCartEvents() {
    this.querySelector('#btn-continue-shopping')?.addEventListener('click', () => this.close());
    this.querySelector('#btn-go-checkout')?.addEventListener('click', () => {
      this._view = 'checkout';
      this._refreshPanel();
    });
    this.querySelector('#btn-clear-cart')?.addEventListener('click', () => {
      if (confirm('¿Vaciar el carrito?')) {
        this._items = [];
        this._saveItems();
        this._refreshPanel();
      }
    });

    // Delegación en la lista de items
    this.querySelector('#cart-items-list')?.addEventListener('click', e => {
      const btn    = e.target.closest('[data-action]');
      if (!btn) return;
      const id     = btn.dataset.id;
      const action = btn.dataset.action;
      const item   = this._items.find(i => i.id === id);
      if (!item) return;

      if (action === 'increase') {
        item.quantity++;
        this._saveItems();
        this._refreshPanel();
      }
      if (action === 'decrease') {
        item.quantity--;
        if (item.quantity <= 0) {
          this._items = this._items.filter(i => i.id !== id);
        }
        this._saveItems();
        this._refreshPanel();
      }
      if (action === 'remove') {
        this._items = this._items.filter(i => i.id !== id);
        this._saveItems();
        this._refreshPanel();
      }
    });
  }

  /* ── VISTA: CHECKOUT ─────────────────────────── */

  _buildCheckout() {
    return `
      <div class="checkout">
        <!-- Resumen compacto -->
        <div class="checkout-summary">
          <div class="checkout-summary__header">
            <span class="label">Resumen del pedido</span>
            <span class="price" style="font-size:0.875rem;">${StorageService.formatPrice(this._getTotal())}</span>
          </div>
          <ul class="checkout-summary__list">
            ${this._items.map(i => `
              <li class="checkout-summary__item">
                <span>${this._esc(i.name)} <em style="color:var(--color-gray-400)">×${i.quantity}</em></span>
                <span>${StorageService.formatPrice(i.price * i.quantity)}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- Formulario de datos -->
        <form class="checkout-form" id="checkout-form" novalidate>
          <p class="label" style="margin-bottom:1rem; border-top:var(--border-hairline); padding-top:1.25rem;">
            Datos de envío
          </p>

          <div class="checkout-fields">
            <div class="form-group">
              <label class="form-label" for="co-document">Documento de identidad *</label>
              <input type="text" id="co-document" class="form-control" placeholder="C.C. / NIT" maxlength="20" required/>
              <span class="form-error" id="err-co-document"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="co-name">Nombre completo *</label>
              <input type="text" id="co-name" class="form-control" placeholder="Nombre y apellidos" maxlength="80" required/>
              <span class="form-error" id="err-co-name"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="co-email">Correo electrónico *</label>
              <input type="email" id="co-email" class="form-control" placeholder="correo@ejemplo.com" required/>
              <span class="form-error" id="err-co-email"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="co-phone">Teléfono *</label>
              <input type="tel" id="co-phone" class="form-control" placeholder="300 000 0000" maxlength="15" required/>
              <span class="form-error" id="err-co-phone"></span>
            </div>

            <div class="form-group" style="grid-column:1/-1">
              <label class="form-label" for="co-address">Dirección de entrega *</label>
              <input type="text" id="co-address" class="form-control" placeholder="Calle, número, barrio, ciudad" maxlength="200" required/>
              <span class="form-error" id="err-co-address"></span>
            </div>
          </div>
        </form>

        <!-- Acciones -->
        <div class="checkout-actions">
          <button class="btn btn--ghost btn--sm" id="btn-back-to-cart">
            ← Volver al carrito
          </button>
          <button class="btn btn--accent btn--full btn--lg" id="btn-place-order">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
            </svg>
            Confirmar pedido — ${StorageService.formatPrice(this._getTotal())}
          </button>
        </div>
      </div>
    `;
  }

  _bindCheckoutEvents() {
    this.querySelector('#btn-back-to-cart').addEventListener('click', () => {
      this._view = 'cart';
      this._refreshPanel();
    });

    this.querySelector('#btn-place-order').addEventListener('click', () => {
      this._submitOrder();
    });

    this.querySelector('#checkout-form').addEventListener('submit', e => {
      e.preventDefault();
      this._submitOrder();
    });
  }

  _submitOrder() {
    const fields = {
      document: this.querySelector('#co-document'),
      name:     this.querySelector('#co-name'),
      email:    this.querySelector('#co-email'),
      phone:    this.querySelector('#co-phone'),
      address:  this.querySelector('#co-address'),
    };

    // Reset errores
    Object.keys(fields).forEach(k => {
      this.querySelector(`#err-co-${k}`).textContent = '';
      fields[k].classList.remove('form-control--error');
    });

    const setErr = (field, msg) => {
      this.querySelector(`#err-co-${field}`).textContent = msg;
      fields[field].classList.add('form-control--error');
    };

    let hasError = false;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{7,15}$/;

    if (!fields.document.value.trim()) { setErr('document', 'El documento es obligatorio.'); hasError = true; }
    if (!fields.name.value.trim())     { setErr('name',     'El nombre es obligatorio.');    hasError = true; }
    if (!emailRegex.test(fields.email.value.trim())) { setErr('email', 'Correo no válido.'); hasError = true; }
    if (!phoneRegex.test(fields.phone.value.replace(/\s|-/g, ''))) { setErr('phone', 'Teléfono inválido (7-15 dígitos).'); hasError = true; }
    if (!fields.address.value.trim()) { setErr('address', 'La dirección es obligatoria.');   hasError = true; }

    if (hasError) return;

    // Deshabilitar botón durante proceso
    const btn        = this.querySelector('#btn-place-order');
    btn.disabled     = true;
    btn.textContent  = 'Procesando...';

    setTimeout(() => {
      const result = StorageService.orders.create({
        customer: {
          documentId: fields.document.value.trim(),
          name:       fields.name.value.trim(),
          email:      fields.email.value.trim(),
          phone:      fields.phone.value.trim(),
          address:    fields.address.value.trim(),
        },
        items: this._items,
      });

      if (result.success) {
        // Limpiar carrito
        this._items = [];
        sessionStorage.removeItem('store_cart');
        this._saveItems();

        NotificationToast.show(
          `¡Pedido registrado! Te contactaremos pronto.`,
          'success',
          'Compra exitosa',
          6000
        );

        this.dispatchEvent(new CustomEvent('order-placed', {
          bubbles: true,
          detail: { order: result.item },
        }));

        this.close();
        this._view = 'cart';

      } else {
        NotificationToast.show(result.error, 'error');
        btn.disabled    = false;
        btn.textContent = `Confirmar pedido — ${StorageService.formatPrice(this._getTotal())}`;
      }
    }, 800);
  }

  /* ── ESTILOS INYECTADOS ──────────────────────── */

  _injectStyles() {
    if (document.getElementById('cart-styles')) return;
    const style   = document.createElement('style');
    style.id      = 'cart-styles';
    style.textContent = `
      .cart-backdrop {
        position: fixed; inset: 0;
        background: rgba(0,0,0,0.5);
        backdrop-filter: blur(4px);
        z-index: var(--z-overlay);
        opacity: 0; pointer-events: none;
        transition: opacity var(--duration-slow) var(--ease-out);
      }
      .cart-backdrop.is-open { opacity: 1; pointer-events: all; }

      .cart-drawer {
        position: fixed; top: 0; right: 0; bottom: 0;
        width: 100%; max-width: 420px;
        background: var(--color-white-pure);
        z-index: var(--z-modal);
        display: flex; flex-direction: column;
        transform: translateX(100%);
        transition: transform var(--duration-slower) var(--ease-out);
        box-shadow: var(--shadow-xl);
      }
      .cart-drawer.is-open { transform: translateX(0); }

      .cart-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: var(--space-5) var(--space-6);
        border-bottom: var(--border-hairline);
        flex-shrink: 0;
      }
      .cart-title {
        font-family: var(--font-display);
        font-size: var(--text-xl); font-weight: var(--weight-light);
      }
      .cart-close {
        width: 36px; height: 36px;
        display: flex; align-items: center; justify-content: center;
        color: var(--color-gray-400); cursor: pointer;
        transition: color var(--duration-fast);
      }
      .cart-close:hover { color: var(--color-black-rich); }

      .cart-body {
        flex: 1; overflow-y: auto;
        display: flex; flex-direction: column;
      }

      /* Empty */
      .cart-empty {
        flex: 1; display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        padding: var(--space-12) var(--space-8); text-align: center; gap: var(--space-3);
      }
      .cart-empty__icon { color: var(--color-gray-200); margin-bottom: var(--space-2); }
      .cart-empty__title {
        font-family: var(--font-display);
        font-size: var(--text-xl); font-weight: var(--weight-light);
        color: var(--color-gray-400);
      }
      .cart-empty__sub { font-size: var(--text-sm); color: var(--color-gray-300); max-width: 30ch; }

      /* Items */
      .cart-items { list-style: none; flex: 1; overflow-y: auto; }
      .cart-item {
        display: grid; grid-template-columns: 72px 1fr auto;
        gap: var(--space-4); padding: var(--space-5) var(--space-6);
        border-bottom: var(--border-hairline); align-items: start;
      }
      .cart-item__image {
        width: 72px; height: 90px; overflow: hidden;
        background: var(--color-white-muted);
        flex-shrink: 0;
      }
      .cart-item__image img { width: 100%; height: 100%; object-fit: cover; }
      .cart-item__image-placeholder {
        width: 100%; height: 100%;
        display: flex; align-items: center; justify-content: center;
      }
      .cart-item__name {
        font-size: var(--text-sm); font-weight: var(--weight-medium);
        color: var(--color-black-rich); line-height: 1.3; margin-bottom: var(--space-1);
      }
      .cart-item__code {
        font-family: var(--font-mono); font-size: 0.6875rem;
        color: var(--color-gray-300); margin-bottom: var(--space-3);
      }
      .cart-item__row { display: flex; align-items: center; justify-content: space-between; }
      .cart-item__qty {
        display: flex; align-items: center;
        border: var(--border-thin); height: 30px;
      }
      .cart-item__qty-btn {
        width: 28px; height: 100%;
        display: flex; align-items: center; justify-content: center;
        font-size: 1rem; color: var(--color-gray-500); cursor: pointer;
        transition: all var(--duration-fast);
      }
      .cart-item__qty-btn:hover { background: var(--color-gray-100); color: var(--color-black-rich); }
      .cart-item__qty-value {
        width: 28px; text-align: center;
        font-size: var(--text-sm); font-weight: var(--weight-medium);
        border-left: var(--border-thin); border-right: var(--border-thin);
      }
      .cart-item__remove {
        color: var(--color-gray-300); cursor: pointer;
        width: 28px; height: 28px;
        display: flex; align-items: center; justify-content: center;
        transition: color var(--duration-fast); flex-shrink: 0;
      }
      .cart-item__remove:hover { color: var(--color-accent); }

      /* Summary */
      .cart-summary {
        padding: var(--space-5) var(--space-6) var(--space-6);
        border-top: var(--border-thin); flex-shrink: 0;
        display: flex; flex-direction: column; gap: var(--space-3);
      }
      .cart-summary__row {
        display: flex; justify-content: space-between; align-items: center;
        font-size: var(--text-sm); color: var(--color-gray-500);
      }
      .cart-summary__row--total {
        padding-top: var(--space-3); border-top: var(--border-thin);
        font-weight: var(--weight-medium); color: var(--color-black-rich);
      }
      .cart-summary__shipping {
        display: flex; align-items: center; gap: var(--space-2);
        font-size: var(--text-xs); color: var(--color-gray-400);
        padding-bottom: var(--space-2);
      }

      /* Checkout */
      .checkout { display: flex; flex-direction: column; flex: 1; }
      .checkout-summary {
        padding: var(--space-5) var(--space-6);
        background: var(--color-white-muted);
        flex-shrink: 0;
      }
      .checkout-summary__header {
        display: flex; justify-content: space-between; align-items: center;
        margin-bottom: var(--space-3);
      }
      .checkout-summary__list { display: flex; flex-direction: column; gap: var(--space-2); }
      .checkout-summary__item {
        display: flex; justify-content: space-between;
        font-size: var(--text-xs); color: var(--color-gray-500);
      }
      .checkout-form { padding: var(--space-5) var(--space-6); flex: 1; overflow-y: auto; }
      .checkout-fields {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-4);
      }
      .checkout-fields .form-group:nth-child(3),
      .checkout-fields .form-group:nth-child(4) { grid-column: span 1; }

      .checkout-actions {
        padding: var(--space-4) var(--space-6) var(--space-6);
        display: flex; flex-direction: column; gap: var(--space-3);
        border-top: var(--border-hairline); flex-shrink: 0;
      }

      @media (max-width: 480px) {
        .cart-drawer { max-width: 100%; }
        .checkout-fields { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  _bindGlobalEvents() {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && this._isOpen) this.close();
    });
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

customElements.define('shopping-cart', ShoppingCart);
export default ShoppingCart;
