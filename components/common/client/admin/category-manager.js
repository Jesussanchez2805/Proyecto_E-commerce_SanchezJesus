/**
 * category-manager.js
 * Web Component: <category-manager>
 * CRUD completo de categorías con tabla y modal adaptativo.
 *
 * feat: add category manager CRUD component
 */

import StorageService from '../../services/storage.js';
import NotificationToast from '../common/notification-toast.js';

class CategoryManager extends HTMLElement {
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
            <h2 class="mgr-title">Categorías</h2>
            <p class="mgr-subtitle">Gestiona las categorías del catálogo.</p>
          </div>
          <button class="btn btn--primary btn--sm" id="btn-add-category">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14M5 12h14" stroke-linecap="round"/>
            </svg>
            Nueva categoría
          </button>
        </div>

        <div class="table-wrapper">
          <table class="table" id="categories-table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th class="hide-mobile">Descripción</th>
                <th class="hide-mobile">Creada</th>
                <th style="text-align:right">Acciones</th>
              </tr>
            </thead>
            <tbody id="categories-tbody"></tbody>
          </table>
        </div>
      </section>

      <!-- Modal: Crear / Editar -->
      <div class="modal-overlay" id="category-modal" role="dialog" aria-modal="true">
        <div class="modal-panel">
          <div class="modal-header">
            <h3 class="modal-title" id="modal-title-cat">Nueva Categoría</h3>
            <button class="modal-close" id="modal-close-cat" aria-label="Cerrar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="modal-body">
            <form id="category-form" novalidate>
              <div style="display:flex; flex-direction:column; gap:1.25rem;">
                <div class="form-group">
                  <label class="form-label" for="cat-name">Nombre *</label>
                  <input
                    type="text"
                    id="cat-name"
                    class="form-control"
                    placeholder="Ej: Outerwear"
                    maxlength="60"
                    required
                  />
                  <span class="form-error" id="err-cat-name"></span>
                </div>
                <div class="form-group">
                  <label class="form-label" for="cat-description">Descripción</label>
                  <textarea
                    id="cat-description"
                    class="form-control"
                    placeholder="Descripción breve de la categoría..."
                    rows="3"
                    maxlength="300"
                  ></textarea>
                </div>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button class="btn btn--ghost btn--sm" id="modal-cancel-cat">Cancelar</button>
            <button class="btn btn--primary btn--sm" id="modal-save-cat">Guardar</button>
          </div>
        </div>
      </div>
    `;

    this._loadTable();
  }

  _loadTable() {
    const tbody = this.querySelector('#categories-tbody');
    const cats  = StorageService.categories.getAll();

    if (cats.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="4">
            <div class="empty-state">
              <div class="empty-state__icon">🗂️</div>
              <p class="empty-state__title">Sin categorías</p>
              <p class="empty-state__text">Crea tu primera categoría para organizar el catálogo.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = cats.map(cat => `
      <tr data-id="${cat.id}">
        <td><strong>${this._esc(cat.name)}</strong></td>
        <td class="hide-mobile text-muted">${this._esc(cat.description || '—')}</td>
        <td class="hide-mobile text-muted" style="font-size:0.75rem">
          ${StorageService.formatDate(cat.createdAt)}
        </td>
        <td style="text-align:right">
          <div style="display:flex; gap:0.5rem; justify-content:flex-end;">
            <button class="btn btn--ghost btn--sm btn-edit" data-id="${cat.id}" title="Editar">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              <span class="hide-mobile">Editar</span>
            </button>
            <button class="btn btn--danger btn--sm btn-delete" data-id="${cat.id}" title="Eliminar">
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
    // Abrir modal para crear
    this.querySelector('#btn-add-category').addEventListener('click', () => {
      this._openModal();
    });

    // Cerrar modal
    this.querySelector('#modal-close-cat').addEventListener('click',  () => this._closeModal());
    this.querySelector('#modal-cancel-cat').addEventListener('click', () => this._closeModal());
    this.querySelector('#category-modal').addEventListener('click', e => {
      if (e.target === e.currentTarget) this._closeModal();
    });

    // Guardar (crear o editar)
    this.querySelector('#modal-save-cat').addEventListener('click', () => this._save());

    // Submit con Enter
    this.querySelector('#category-form').addEventListener('submit', e => {
      e.preventDefault();
      this._save();
    });

    // Delegación de eventos para editar y eliminar
    this.querySelector('#categories-tbody').addEventListener('click', e => {
      const editBtn   = e.target.closest('.btn-edit');
      const deleteBtn = e.target.closest('.btn-delete');

      if (editBtn)   this._openModalForEdit(editBtn.dataset.id);
      if (deleteBtn) this._delete(deleteBtn.dataset.id);
    });
  }

  _openModal(category = null) {
    this._editingId = category?.id || null;
    const modal = this.querySelector('#category-modal');
    const title = this.querySelector('#modal-title-cat');

    title.textContent = category ? 'Editar Categoría' : 'Nueva Categoría';
    this.querySelector('#cat-name').value        = category?.name        || '';
    this.querySelector('#cat-description').value = category?.description || '';
    this.querySelector('#err-cat-name').textContent = '';
    this.querySelector('#cat-name').classList.remove('form-control--error');

    modal.classList.add('is-open');
    setTimeout(() => this.querySelector('#cat-name').focus(), 300);
  }

  _openModalForEdit(id) {
    const cat = StorageService.categories.getById(id);
    if (cat) this._openModal(cat);
  }

  _closeModal() {
    this.querySelector('#category-modal').classList.remove('is-open');
    this._editingId = null;
  }

  _save() {
    const name        = this.querySelector('#cat-name').value.trim();
    const description = this.querySelector('#cat-description').value.trim();
    const errEl       = this.querySelector('#err-cat-name');
    const nameInput   = this.querySelector('#cat-name');

    // Reset error
    errEl.textContent = '';
    nameInput.classList.remove('form-control--error');

    if (!name) {
      errEl.textContent = 'El nombre es obligatorio.';
      nameInput.classList.add('form-control--error');
      nameInput.focus();
      return;
    }

    let result;
    if (this._editingId) {
      result = StorageService.categories.update(this._editingId, { name, description });
    } else {
      result = StorageService.categories.create({ name, description });
    }

    if (result.success) {
      NotificationToast.show(
        this._editingId
          ? `Categoría "${name}" actualizada correctamente.`
          : `Categoría "${name}" creada correctamente.`,
        'success'
      );
      this._closeModal();
      this._loadTable();
    } else {
      errEl.textContent = result.error;
      nameInput.classList.add('form-control--error');
      nameInput.focus();
    }
  }

  _delete(id) {
    const cat = StorageService.categories.getById(id);
    if (!cat) return;

    if (!confirm(`¿Eliminar la categoría "${cat.name}"? Esta acción no se puede deshacer.`)) return;

    const result = StorageService.categories.delete(id);
    if (result.success) {
      NotificationToast.show(`Categoría "${cat.name}" eliminada.`, 'success');
      this._loadTable();
    } else {
      NotificationToast.show(result.error, 'error');
    }
  }

  _esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }
}

customElements.define('category-manager', CategoryManager);
export default CategoryManager;
