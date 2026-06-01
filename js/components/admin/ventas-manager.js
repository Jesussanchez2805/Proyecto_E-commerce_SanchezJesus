import StorageService from '../../services/storage.js';

class VentasManager extends HTMLElement {
  connectedCallback() {
    this._render();
    this._bindEvents();
  }

  _render() {
    this.innerHTML = `
      <section class="mgr-section">
        <div class="mgr-header">
          <div>
            <h2 class="mgr-title">Ventas</h2>
            <p class="mgr-subtitle">Historial de ventas</p>


          </div>
          <select id="product-filter-cat" class="form-control mgr-filter-select">
            <option value="all">FILTRAR POR FECHA</option>
            ${StorageService.orders.getAll().map(c =>
              `<option value="${c.id}">${this._esc(c.name)}</option>`
            ).join('')}
          </select>
          </div>
          <div id="ventas-count" class="badge badge--neutral" style="font-size:0.75rem;"></div>
        </div>

        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th class="hide-mobile">Items</th>
                <th>Total</th>
                <th class="hide-mobile">Fecha</th>
                <th style="text-align:right">Detalle</th>
              </tr>
            </thead>
            <tbody id="ventas-tbody"></tbody>
          </table>
        </div>
      </section>

      <!-- Modal: Detalle de pedido -->
      <div class="modal-overlay" id="ventas-modal" role="dialog" aria-modal="true">
        <div class="modal-panel" style="max-width:640px;">
          <div class="modal-header">
            <h3 class="modal-title" id="order-modal-title">Detalle del Pedido</h3>
            <button class="modal-close" id="modal-close-order" aria-label="Cerrar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="modal-body" id="order-modal-body"></div>
          <div class="modal-footer">
            <button class="btn btn--ghost btn--sm" id="modal-close-ventas-footer">Cerrar</button>
          </div>
        </div>
      </div>
    `;

    this._loadTable();
  }

  _loadTable() {
    const ventas  = StorageService.orders.getAll();
    const tbody   = this.querySelector('#ventas-tbody');
    const counter = this.querySelector('#ventas-count');

    counter.textContent = `${ventas.length} ${ventas.length !== 1 ? 's' : ''}`;

    if (ventas.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <div class="empty-state__icon">🛍️</div>
              <p class="empty-state__title">Sin Ventas aún</p>
              <p class="empty-state__text">Cuando los clientes realicen compras, aparecerán aquí.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = ventas.map(o => `
      <tr data-id="${o.id}">
        <td>
          <code style="font-family:var(--font-mono); font-size:0.7rem; color:var(--color-gray-500);">
            ${o.id.toUpperCase()}
          </code>
        </td>
        <td>
          <strong style="display:block; font-size:0.875rem;">${this._esc(o.customer.name)}</strong>
          <span style="font-size:0.75rem; color:var(--color-gray-400);">${this._esc(o.customer.email)}</span>
        </td>
        <td class="hide-mobile">
          <span class="badge badge--neutral">${o.items.length} item${o.items.length !== 1 ? 's' : ''}</span>
        </td>
        <td>
          <span class="price" style="font-size:0.875rem;">${StorageService.formatPrice(o.total)}</span>
        </td>
        <td class="hide-mobile" style="font-size:0.75rem; color:var(--color-gray-400);">
          ${StorageService.formatDate(o.createdAt)}
        </td>
        <td style="text-align:right">
          <button class="btn btn--outline btn--sm btn-view-order" data-id="${o.id}">
            Ver detalle
          </button>
        </td>
      </tr>
    `).join('');
  }

  _bindEvents() {
    this.querySelector('#modal-close-order').addEventListener('click', () => this._closeModal());
    this.querySelector('#modal-close-order-footer').addEventListener('click', () => this._closeModal());
    this.querySelector('#ventas-modal').addEventListener('click', e => {
      if (e.target === e.currentTarget) this._closeModal();
    });

    this.querySelector('#ventas-tbody').addEventListener('click', e => {
      const btn = e.target.closest('.btn-view-order');
      if (btn) this._openOrderDetail(btn.dataset.id);
    });
  }

  _openOrderDetail(id) {
    const ventas = StorageService.ventas.getById(id);
    if (!ventas) return;

    const modal = this.querySelector('#ventas-modal');
    this.querySelector('#ventas-modal-title').textContent = `ventas ${ventas.id.toUpperCase()}`;

    this.querySelector('#ventas-modal-body').innerHTML = `
      <div class="ventas-detail">

        <!-- Datos del cliente -->
        <div class="ventas-detail__section">
          <h4 class="ventas-detail__section-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
            Datos del cliente
          </h4>
          <div class="ventas-detail__grid">
            <div class="ventas-detail__field">
              <span class="ventas-detail__label">Documento</span>
              <span class="ventas-detail__value">${this._esc(ventas.customer.documentId)}</span>
            </div>
            <div class="ventas-detail__field">
              <span class="ventas-detail__label">Nombre completo</span>
              <span class="ventas-detail__value">${this._esc(order.customer.name)}</span>
            </div>
            <div class="ventas-detail__field">
              <span class="ventas-detail__label">Correo electrónico</span>
              <span class="ventas-detail__value">${this._esc(order.customer.email)}</span>
            </div>
            <div class="ventas-detail__field">
              <span class="ventas-detail__label">Teléfono</span>
              <span class="ventas-detail__value">${this._esc(order.customer.phone)}</span>
            </div>
            <div class="order-detail__field" style="grid-column:1/-1">
              <span class="order-detail__label">Dirección de envío</span>
              <span class="order-detail__value">${this._esc(order.customer.address)}</span>
            </div>
          </div>
        </div>

        <hr class="divider" style="margin: 1.25rem 0;"/>

        <!-- Productos del pedido -->
        <div class="ventas-detail__section">
          <h4 class="order-detail__section-title">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M20 7H4a1 1 0 00-1 1v10a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1z"/>
              <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
            </svg>
            Productos adquiridos
          </h4>
          <table class="table" style="margin-top:0.5rem;">
            <thead>
              <tr>
                <th>Producto</th>
                <th style="text-align:center">Cant.</th>
                <th style="text-align:right">Precio</th>
                <th style="text-align:right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${ventas.items.map(item => `
                <tr>
                  <td>
                    <strong style="font-size:0.875rem;">${this._esc(item.name)}</strong>
                    <br/>
                    <code style="font-size:0.7rem; color:var(--color-gray-400);">${this._esc(item.code)}</code>
                  </td>
                  <td style="text-align:center">${item.quantity}</td>
                  <td style="text-align:right">${StorageService.formatPrice(item.price)}</td>
                  <td style="text-align:right">
                    <strong>${StorageService.formatPrice(item.subtotal)}</strong>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <hr class="divider" style="margin: 1.25rem 0;"/>

        <!-- Resumen y fechas -->
        <div style="display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:1rem;">
          <div>
            <p style="font-size:0.75rem; color:var(--color-gray-400);">
              Registrado: ${StorageService.formatDate(order.createdAt)}
            </p>
          </div>
          <div style="text-align:right;">
            <p class="order-detail__label">Total del pedido</p>
            <p style="font-family:var(--font-mono); font-size:1.5rem; font-weight:500; color:var(--color-black-rich);">
              ${StorageService.formatPrice(order.total)}
            </p>
          </div>
        </div>
      </div>

      <style>
        .order-detail__section-title {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-body);
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--color-gray-400);
          margin-bottom: 1rem;
        }
        .order-detail__grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem 1.5rem;
        }
        .order-detail__field { display: flex; flex-direction: column; gap: 0.2rem; }
        .order-detail__label {
          font-size: 0.6875rem;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--color-gray-400);
        }
        .order-detail__value { font-size: 0.875rem; color: var(--color-black-rich); }
        @media (max-width: 480px) {
          .order-detail__grid { grid-template-columns: 1fr; }
        }
      </style>
    `;

    modal.classList.add('is-open');
  }

  _closeModal() {
    this.querySelector('#ventas-modal').classList.remove('is-open');
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

customElements.define('ventas-manager', VentasManager);
export default VentasManager;
