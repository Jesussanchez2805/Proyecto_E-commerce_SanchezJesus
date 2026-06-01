/**
 * admin-sidebar.js
 * Web Component: <admin-sidebar>
 * Navegación lateral del panel de administración.
 * Emite evento 'navigate' con { section } al hacer clic en un ítem.
 *
 */

class AdminSidebar extends HTMLElement {
  constructor() {
    super();
    this._activeSection = 'dashboard';
  }

  static get observedAttributes() {
    return ['active'];
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (name === 'active' && oldVal !== newVal) {
      this._activeSection = newVal;
      this._updateActive();
    }
  }

  connectedCallback() {
    this._activeSection = this.getAttribute('active') || 'dashboard';
    this._render();
    this._bindEvents();
  }

  _render() {
    this.innerHTML = `
      <aside class="sidebar">
        <div class="sidebar__brand">
          <span class="sidebar__brand-mark">A</span>
          <div class="sidebar__brand-text">
            <span class="sidebar__brand-name">Admin Panel</span>
            <span class="sidebar__brand-sub">Store Management</span>
          </div>
        </div>

        <nav class="sidebar__nav" role="navigation" aria-label="Navegación admin">
          <ul class="sidebar__list">
            <li>
              <button class="sidebar__item" data-section="dashboard">
                <span class="sidebar__item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <rect x="3" y="3" width="7" height="7" rx="1"/>
                    <rect x="14" y="3" width="7" height="7" rx="1"/>
                    <rect x="3" y="14" width="7" height="7" rx="1"/>
                    <rect x="14" y="14" width="7" height="7" rx="1"/>
                  </svg>
                </span>
                <span class="sidebar__item-label">Dashboard</span>
              </button>
            </li>
            <li>
              <button class="sidebar__item" data-section="categories">
                <span class="sidebar__item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M4 6h16M4 12h10M4 18h6" stroke-linecap="round"/>
                  </svg>
                </span>
                <span class="sidebar__item-label">Categorías</span>
              </button>
            </li>
            <li>
              <button class="sidebar__item" data-section="products">
                <span class="sidebar__item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M20 7H4a1 1 0 00-1 1v10a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1z"/>
                    <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/>
                  </svg>
                </span>
                <span class="sidebar__item-label">Productos</span>
              </button>
            </li>
            <li>
              <button class="sidebar__item" data-section="orders">
                <span class="sidebar__item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/>
                    <rect x="9" y="3" width="6" height="4" rx="1"/>
                    <path d="M9 12h6M9 16h4" stroke-linecap="round"/>
                  </svg>
                </span>
                <span class="sidebar__item-label">Pedidos</span>
              </button>
            </li>
            <li>
              <button class="sidebar__item" data-section="ventas">
                <span class="sidebar__item-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M4 6h16M4 12h10M4 18h6" stroke-linecap="round"/>
                  </svg>
                </span>
                <span class="sidebar__item-label">Ventas</span>
              </button>
            </li>
          </ul>
        </nav>

        <div class="sidebar__footer">
          <button class="sidebar__logout" id="btn-logout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    `;

    this._updateActive();
  }

  _updateActive() {
    this.querySelectorAll('.sidebar__item').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.section === this._activeSection);
    });
  }

  _bindEvents() {
    this.querySelectorAll('.sidebar__item').forEach(btn => {
      btn.addEventListener('click', () => {
        const section = btn.dataset.section;
        this._activeSection = section;
        this._updateActive();
        this.dispatchEvent(new CustomEvent('navigate', {
          bubbles: true,
          detail: { section },
        }));
      });
    });

    this.querySelector('#btn-logout')?.addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('logout', { bubbles: true }));
    });
  }

  setActive(section) {
    this._activeSection = section;
    this.setAttribute('active', section);
  }
}

customElements.define('admin-sidebar', AdminSidebar);
export default AdminSidebar;
