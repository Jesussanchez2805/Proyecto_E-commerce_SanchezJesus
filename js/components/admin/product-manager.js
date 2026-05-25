/**
 * product-manager.js
 * Web Component: <product-manager>
 * CRUD completo de productos con formulario avanzado y vista previa de imagen.
 *
 * feat: add product manager CRUD component
 */

import StorageService from '../../services/storage.js';
import NotificationToast from '../common/notification-toast.js';

class ProductManager extends HTMLElement {
  constructor() {
    super();
    this._editingId = null;
  }

  connectedCallback() {
    this._render();
    this._bindEvents();
  }

  _render() {
    this.innerHTML = `
      <section class="mgr-section">
        <div class="mgr-header">
          <div>
            <h2 class="mgr-title">Productos</h2>
            <p class="mgr-subtitle">Administra el catálogo de productos de la tienda.</p>
          </div>
          <button class="btn btn--primary btn--sm" id="btn-add-product">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
            </svg>
            Nuevo producto
          </button>
        </div>

        <!-- Barra de búsqueda rápida -->
        <div class="mgr-search-bar">
          <div class="mgr-search-input-wrap">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mgr-search-icon">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" stroke-linecap="round"/>
            </svg>
            <input
              type="text"
              id="product-search"
              class="form-control mgr-search-input"
              placeholder="Buscar por nombre, código..."
            />
          </div>
          <select id="product-filter-cat" class="form-control mgr-filter-select">
            <option value="all">Todas las categorías</option>
            ${StorageService.categories.getAll().map(c =>
              `<option value="${c.id}">${this._esc(c.name)}</option>`
            ).join('')}
          </select>
        </div>

        <div class="table-wrapper">
          <table class="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th class="hide-mobile">Código</th>
                <th class="hide-mobile">Categoría</th>
                <th>Precio</th>
                <th style="text-align:right">Acciones</th>
              </tr>
            </thead>
            <tbody id="products-tbody"></tbody>
          </table>
        </div>
      </section>

      <!-- Modal: Crear / Editar -->
      <div class="modal-overlay" id="product-modal" role="dialog" aria-modal="true">
        <div class="modal-panel" style="max-width:680px;">
          <div class="modal-header">
            <h3 class="modal-title" id="modal-title-prod">Nuevo Producto</h3>
            <button class="modal-close" id="modal-close-prod" aria-label="Cerrar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <form id="product-form" novalidate>
              <div class="prod-form-grid">
                <!-- Columna izquierda -->
                <div class="prod-form-fields">
                  <div class="form-group">
                    <label class="form-label" for="prod-code">Código *</label>
                    <input type="text" id="prod-code" class="form-control" placeholder="Ej: OW-2025-001" maxlength="30" required/>
                    <span class="form-error" id="err-prod-code"></span>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prod-name">Nombre *</label>
                    <input type="text" id="prod-name" class="form-control" placeholder="Nombre del producto" maxlength="100" required/>
                    <span class="form-error" id="err-prod-name"></span>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prod-category">Categoría *</label>
                    <select id="prod-category" class="form-control" required>
                      <option value="">Seleccionar categoría</option>
                      ${StorageService.categories.getAll().map(c =>
                        `<option value="${c.id}">${this._esc(c.name)}</option>`
                      ).join('')}
                    </select>
                    <span class="form-error" id="err-prod-category"></span>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prod-price">Precio (COP) *</label>
                    <input type="number" id="prod-price" class="form-control" placeholder="Ej: 890000" min="1" required/>
                    <span class="form-error" id="err-prod-price"></span>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prod-image">URL de imagen</label>
                    <input type="url" id="prod-image" class="form-control" placeholder="https://..."/>
                  </div>
                  <div class="form-group">
                    <label class="form-label" for="prod-description">Descripción</label>
                    <textarea id="prod-description" class="form-control" rows="3" placeholder="Descripción del producto..." maxlength="600"></textarea>
                  </div>
                </div>

                <!-- Columna derecha: preview imagen -->
                <div class="prod-form-preview">
                  <p class="form-label" style="margin-bottom:0.5rem;">Vista previa</p>
                  <div class="prod-preview-box" id="prod-preview-box">
                    <div class="prod-preview-placeholder" id="prod-preview-placeholder">
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3">
                        <rect x="3" y="3" width="18" height="18" rx="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <path d="M21 15l-5-5L5 21"/>
                      </svg>
                      <span>Sin imagen</span>
                    </div>
                    <img id="prod-preview-img" src="" alt="Vista previa" style="display:none; width:100%; height:100%; object-fit:cover;"/>
                  </div>
                  <p class="text-muted" style="font-size:0.6875rem; margin-top:0.5rem; text-align:center;">Ingresa una URL para previsualizar</p>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn--ghost btn--sm" id="modal-cancel-prod">Cancelar</button>
            <button class="btn btn--primary btn--sm" id="modal-save-prod">Guardar producto</button>
          </div>
        </div>
      </div>

      <style>
        .mgr-search-bar {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
        }
        .mgr-search-input-wrap {
          position: relative;
          flex: 1;
          min-width: 200px;
        }
        .mgr-search-icon {
          position: absolute;
          left: 0.875rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--color-gray-300);
          pointer-events: none;
        }
        .mgr-search-input { padding-left: 2.5rem; }
        .mgr-filter-select { width: auto; min-width: 160px; }

        .prod-form-grid {
          display: grid;
          grid-template-columns: 1fr 200px;
          gap: 1.5rem;
        }
        .prod-form-fields { display: flex; flex-direction: column; gap: 1rem; }
        .prod-form-preview { display: flex; flex-direction: column; }
        .prod-preview-box {
          width: 100%;
          aspect-ratio: 3/4;
          border: 1px solid var(--color-gray-100);
          background: var(--color-white-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }
        .prod-preview-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          color: var(--color-gray-300);
          font-size: 0.75rem;
        }
        .prod-thumb {
          width: 48px;
          height: 60px;
          object-fit: cover;
          background: var(--color-gray-100);
        }
        .prod-name-cell strong { display: block; color: var(--color-black-rich); }
        .prod-name-cell span { font-size: 0.75rem; color: var(--color-gray-400); }

        @media (max-width: 600px) {
          .prod-form-grid { grid-template-columns: 1fr; }
          .prod-form-preview { display: none; }
        }
      </style>
    `;

    this._loadTable();
  }

  _loadTable(query = '', categoryId = 'all') {
    const tbody = this.querySelector('#products-tbody');
    let products = StorageService.products.getAll();

    if (query.trim()) {
      const q = query.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }

    if (categoryId && categoryId !== 'all') {
      products = products.filter(p => p.categoryId === categoryId);
    }

    if (products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5">
            <div class="empty-state">
              <div class="empty-state__icon">📦</div>
              <p class="empty-state__title">Sin productos</p>
              <p class="empty-state__text">No hay productos que coincidan con la búsqueda.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = products.map(p => `
      <tr data-id="${p.id}">
        <td>
          <div style="display:flex; align-items:center; gap:0.75rem;" class="prod-name-cell">
            ${p.imageUrl
              ? `<img class="prod-thumb" src="${this._esc(p.imageUrl)}" alt="${this._esc(p.name)}" loading="lazy" onerror="this.style.display='none'"/>`
              : `<div class="prod-thumb" style="display:flex;align-items:center;justify-content:center;">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" opacity="0.3">
                    <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                    <path d="M21 15l-5-5L5 21"/>
                  </svg>
                </div>`
            }
            <div>
              <strong>${this._esc(p.name)}</strong>
              <span>${this._esc(p.code)}</span>
            </div>
          </div>
        </td>
        <td class="hide-mobile">
          <code style="font-family:var(--font-mono); font-size:0.75rem;">${this._esc(p.code)}</code>
        </td>
        <td class="hide-mobile">
          <span class="badge badge--neutral">${this._esc(p.category?.name || '—')}</span>
        </td>
        <td>
          <span class="price">${StorageService.formatPrice(p.price)}</span>
        </td>
        <td style="text-align:right">
          <div style="display:flex; gap:0.5rem; justify-content:flex-end;">
            <button class="btn btn--ghost btn--sm btn-edit" data-id="${p.id}" title="Editar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              <span class="hide-mobile">Editar</span>
            </button>
            <button class="btn btn--danger btn--sm btn-delete" data-id="${p.id}" title="Eliminar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
              <span class="hide-mobile">Eliminar</span>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  _bindEvents() {
    this.querySelector('#btn-add-product').addEventListener('click', () => this._openModal());
    this.querySelector('#modal-close-prod').addEventListener('click',  () => this._closeModal());
    this.querySelector('#modal-cancel-prod').addEventListener('click', () => this._closeModal());
    this.querySelector('#product-modal').addEventListener('click', e => {
      if (e.target === e.currentTarget) this._closeModal();
    });
    this.querySelector('#modal-save-prod').addEventListener('click', () => this._save());
    this.querySelector('#product-form').addEventListener('submit', e => { e.preventDefault(); this._save(); });

    // Live preview de imagen
    this.querySelector('#prod-image').addEventListener('input', e => {
      this._updatePreview(e.target.value.trim());
    });

    // Búsqueda en tiempo real
    let searchTimeout;
    this.querySelector('#product-search').addEventListener('input', e => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        this._loadTable(
          e.target.value,
          this.querySelector('#product-filter-cat').value
        );
      }, 300);
    });

    this.querySelector('#product-filter-cat').addEventListener('change', e => {
      this._loadTable(
        this.querySelector('#product-search').value,
        e.target.value
      );
    });

    // Delegación de eventos en tabla
    this.querySelector('#products-tbody').addEventListener('click', e => {
      const editBtn   = e.target.closest('.btn-edit');
      const deleteBtn = e.target.closest('.btn-delete');
      if (editBtn)   this._openModalForEdit(editBtn.dataset.id);
      if (deleteBtn) this._delete(deleteBtn.dataset.id);
    });
  }

  _openModal(product = null) {
    this._editingId = product?.id || null;
    const modal = this.querySelector('#product-modal');

    this.querySelector('#modal-title-prod').textContent = product ? 'Editar Producto' : 'Nuevo Producto';
    this.querySelector('#prod-code').value        = product?.code        || '';
    this.querySelector('#prod-name').value        = product?.name        || '';
    this.querySelector('#prod-category').value    = product?.categoryId  || '';
    this.querySelector('#prod-price').value       = product?.price       || '';
    this.querySelector('#prod-image').value       = product?.imageUrl    || '';
    this.querySelector('#prod-description').value = product?.description || '';

    // Limpiar errores
    ['code', 'name', 'category', 'price'].forEach(f => {
      this.querySelector(`#err-prod-${f}`).textContent = '';
      this.querySelector(`#prod-${f}`)?.classList.remove('form-control--error');
    });

    this._updatePreview(product?.imageUrl || '');
    modal.classList.add('is-open');
    setTimeout(() => this.querySelector('#prod-code').focus(), 300);
  }

  _openModalForEdit(id) {
    const p = StorageService.products.getById(id);
    if (p) this._openModal(p);
  }

  _closeModal() {
    this.querySelector('#product-modal').classList.remove('is-open');
    this._editingId = null;
  }

  _updatePreview(url) {
    const img         = this.querySelector('#prod-preview-img');
    const placeholder = this.querySelector('#prod-preview-placeholder');

    if (url) {
      img.src = url;
      img.style.display = 'block';
      placeholder.style.display = 'none';
      img.onerror = () => {
        img.style.display = 'none';
        placeholder.style.display = 'flex';
      };
    } else {
      img.style.display = 'none';
      placeholder.style.display = 'flex';
    }
  }

  _save() {
    const data = {
      code:        this.querySelector('#prod-code').value.trim(),
      name:        this.querySelector('#prod-name').value.trim(),
      categoryId:  this.querySelector('#prod-category').value,
      price:       this.querySelector('#prod-price').value,
      imageUrl:    this.querySelector('#prod-image').value.trim(),
      description: this.querySelector('#prod-description').value.trim(),
    };

    // Reset errores
    const fields = ['code', 'name', 'category', 'price'];
    fields.forEach(f => {
      this.querySelector(`#err-prod-${f}`).textContent = '';
      this.querySelector(`#prod-${f}`)?.classList.remove('form-control--error');
    });

    // Validación local
    let hasError = false;
    const setErr = (field, msg) => {
      this.querySelector(`#err-prod-${field}`).textContent = msg;
      this.querySelector(`#prod-${field}`)?.classList.add('form-control--error');
      hasError = true;
    };

    if (!data.code)        setErr('code', 'El código es obligatorio.');
    if (!data.name)        setErr('name', 'El nombre es obligatorio.');
    if (!data.categoryId)  setErr('category', 'Selecciona una categoría.');
    if (!data.price || Number(data.price) <= 0) setErr('price', 'El precio debe ser mayor a 0.');

    if (hasError) return;

    let result;
    if (this._editingId) {
      result = StorageService.products.update(this._editingId, data);
    } else {
      result = StorageService.products.create(data);
    }

    if (result.success) {
      NotificationToast.show(
        this._editingId
          ? `Producto "${data.name}" actualizado.`
          : `Producto "${data.name}" creado correctamente.`,
        'success'
      );
      this._closeModal();
      this._loadTable(
        this.querySelector('#product-search').value,
        this.querySelector('#product-filter-cat').value
      );
    } else {
      // Error del servicio
      const fieldMap = { código: 'code', nombre: 'name', categoría: 'category', precio: 'price' };
      const errLower = result.error.toLowerCase();
      const matched  = Object.keys(fieldMap).find(k => errLower.includes(k));
      if (matched) {
        setErr(fieldMap[matched], result.error);
      } else {
        NotificationToast.show(result.error, 'error');
      }
    }
  }

  _delete(id) {
    const p = StorageService.products.getById(id);
    if (!p) return;

    if (!confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) return;

    const result = StorageService.products.delete(id);
    if (result.success) {
      NotificationToast.show(`Producto "${p.name}" eliminado.`, 'success');
      this._loadTable(
        this.querySelector('#product-search')?.value || '',
        this.querySelector('#product-filter-cat')?.value || 'all'
      );
    } else {
      NotificationToast.show(result.error, 'error');
    }
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }
}

customElements.define('product-manager', ProductManager);
export default ProductManager;
