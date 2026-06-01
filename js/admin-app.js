/**
 * admin-app.js
 * Bootstrap y controlador principal del panel de administración.
 * Gestiona: login, sesión, enrutamiento entre secciones del dashboard.
 *
 * feat: add admin app bootstrap with auth and routing
 */

import StorageService from './services/storage.js';
import NotificationToast from './components/common/notification-toast.js';
import './components/admin/admin-sidebar.js';
import './components/admin/category-manager.js';
import './components/admin/product-manager.js';
import './components/admin/order-manager.js';
import './components/admin/ventas-manager.js';
/* ─────────────────────────────────────────────────
 * INICIALIZACIÓN
 * ───────────────────────────────────────────────── */
StorageService.init();

/* ─────────────────────────────────────────────────
 * CONTROLADOR PRINCIPAL
 * ───────────────────────────────────────────────── */
const AdminApp = {

  _currentSection: 'dashboard',

  init() {
    if (StorageService.session.isAuthenticated()) {
      this._showDashboard();
    } else {
      this._showLogin();
    }
  },

  /* ── LOGIN ───────────────────────────────────── */

  _showLogin() {
    document.getElementById('app-root').innerHTML = `
      <div class="login-screen">
        <div class="login-left">
          <div class="login-left__content">
            <p class="label" style="color:rgba(255,255,255,0.5); margin-bottom:1rem;">Store Management</p>
            <h1 class="login-left__title">Panel de<br/>Administración</h1>
            <p class="login-left__sub">Control total del catálogo, productos y pedidos.</p>
          </div>
          <div class="login-left__deco" aria-hidden="true">
            <span>A</span>
          </div>
        </div>

        <div class="login-right">
          <form class="login-form" id="login-form" novalidate>
            <div class="login-form__header">
              <h2 class="login-form__title">Iniciar sesión</h2>
              <p class="login-form__sub">Accede con tus credenciales de administrador.</p>
            </div>

            <div style="display:flex; flex-direction:column; gap:1.25rem;">
              <div class="form-group">
                <label class="form-label" for="login-email">Correo electrónico</label>
                <input
                  type="email"
                  id="login-email"
                  class="form-control"
                  placeholder="admin@mail.com"
                  autocomplete="email"
                  value="admin@mail.com"
                />
                <span class="form-error" id="err-login-email"></span>
              </div>
              <div class="form-group">
                <label class="form-label" for="login-password">Contraseña</label>
                <div style="position:relative;">
                  <input
                    type="password"
                    id="login-password"
                    class="form-control"
                    placeholder="••••••"
                    autocomplete="current-password"
                    value="123456"
                    style="padding-right: 3rem;"
                  />
                  <button type="button" id="toggle-password" class="login-eye-btn" aria-label="Mostrar contraseña">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" id="eye-icon">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  </button>
                </div>
                <span class="form-error" id="err-login-password"></span>
              </div>
            </div>

            <div id="login-error" class="login-error-box" style="display:none;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16v1" stroke-linecap="round"/>
              </svg>
              <span id="login-error-text"></span>
            </div>

            <button type="submit" class="btn btn--primary btn--full btn--lg" id="btn-login" style="margin-top:0.5rem;">
              Ingresar
            </button>

            <p class="login-hint">Demo: admin@mail.com / 123456</p>
          </form>
        </div>
      </div>
    `;

    this._bindLoginEvents();
  },

  _bindLoginEvents() {
    const form = document.getElementById('login-form');
    const toggleBtn = document.getElementById('toggle-password');

    // Toggle password visibility
    toggleBtn?.addEventListener('click', () => {
      const input = document.getElementById('login-password');
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
    });

    form?.addEventListener('submit', e => {
      e.preventDefault();
      this._doLogin();
    });
  },

  _doLogin() {
    const email    = document.getElementById('login-email')?.value.trim();
    const password = document.getElementById('login-password')?.value;
    const errBox   = document.getElementById('login-error');
    const errText  = document.getElementById('login-error-text');
    const btn      = document.getElementById('btn-login');

    // Reset
    errBox.style.display = 'none';

    // Feedback de carga
    btn.textContent  = 'Verificando...';
    btn.disabled     = true;

    setTimeout(() => {
      const result = StorageService.session.login(email, password);

      if (result.success) {
        NotificationToast.show('Sesión iniciada correctamente.', 'success', 'Bienvenido');
        this._showDashboard();
      } else {
        errText.textContent  = result.error;
        errBox.style.display = 'flex';
        btn.textContent      = 'Ingresar';
        btn.disabled         = false;
        document.getElementById('login-password').value = '';
        document.getElementById('login-password').focus();
      }
    }, 600); // Simula latencia mínima para feedback de UX
  },

  /* ── DASHBOARD ───────────────────────────────── */

  _showDashboard() {
    const session = StorageService.session.getCurrent();

    document.getElementById('app-root').innerHTML = `
      <div class="admin-layout">
        <admin-sidebar active="${this._currentSection}"></admin-sidebar>
        <main class="admin-main">
          <header class="admin-topbar">
            <div class="admin-topbar__left">
              <h1 class="admin-topbar__title" id="topbar-title">Dashboard</h1>
            </div>
            <div class="admin-topbar__right">
              <span class="admin-topbar__user">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <circle cx="12" cy="8" r="4"/>
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
                </svg>
                ${session?.email || 'Admin'}
              </span>
            </div>
          </header>
          <div class="admin-content" id="admin-content">
            <!-- Sección activa se renderiza aquí -->
          </div>
        </main>
      </div>
      <notification-toast></notification-toast>
    `;

    this._bindDashboardEvents();
    this._navigateTo(this._currentSection);
  },

  _bindDashboardEvents() {
    // Navegación desde sidebar
    document.addEventListener('navigate', e => {
      this._navigateTo(e.detail.section);
    });

    // Logout
    document.addEventListener('logout', () => {
      if (confirm('¿Cerrar sesión?')) {
        StorageService.session.logout();
        this._currentSection = 'dashboard';
        this._showLogin();
      }
    });
  },

  _navigateTo(section) {
    this._currentSection = section;

    // Actualizar sidebar
    document.querySelector('admin-sidebar')?.setActive(section);

    // Actualizar título topbar
    const titles = {
      dashboard:  'Dashboard',
      categories: 'Categorías',
      products:   'Productos',
      orders:     'Pedidos',
      ventas:     'Ventas',
    };
    const topbarTitle = document.getElementById('topbar-title');
    if (topbarTitle) topbarTitle.textContent = titles[section] || section;

    // Renderizar sección
    const content = document.getElementById('admin-content');
    if (!content) return;

    content.innerHTML = '';
    content.classList.remove('anim-slide-up');
    void content.offsetWidth; // Forzar reflow para reiniciar animación
    content.classList.add('anim-slide-up');

    switch (section) {
      case 'dashboard':
        content.innerHTML = this._renderDashboard();
        break;
      case 'categories':
        content.appendChild(document.createElement('category-manager'));
        break;
      case 'products':
        content.appendChild(document.createElement('product-manager'));
        break;
      case 'orders':
        content.appendChild(document.createElement('order-manager'));
        break;
      case 'ventas':
        content.appendChild(document.createElement('ventas-manager'));
        break;
    }
  },

  _renderDashboard() {
    const cats    = StorageService.categories.getAll();
    const prods   = StorageService.products.getAll();
    const orders  = StorageService.orders.getAll();
    const ventas  = StorageService.ventas.getAll();
    const revenue = orders.reduce((s, o) => s + o.total, 0);
    

    const recentOrders = orders.slice(0, 5);

    return `
      <div class="dashboard">
        <!-- KPIs -->
        <div class="dashboard-kpis">
          ${[
            { label: 'Categorias',  value: cats.length,   icon: 'M4 6h16M4 12h10M4 18h6', color: '#4A90D9' },
            { label: 'Productos',   value: prods.length,  icon: 'M20 7H4a1 1 0 00-1 1v10a1 1 0 001 1h16a1 1 0 001-1V8a1 1 0 00-1-1zM16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2', color: '#1A7A4A' },
            { label: 'Pedidos',     value: orders.length, icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 12h6M9 16h4', color: '#B8860B' },
            { label: 'Ventas',  value: ventas.length,   icon: 'M4 6h16M4 12h10M4 18h6', color: '#4A90D9' },
          ].map(k => `
            <div class="kpi-card">
              <div class="kpi-card__icon" style="color:${k.color}">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                  <path d="${k.icon}" stroke-linecap="round"/>
                </svg>
              </div>
              <div>
                <p class="kpi-card__value">${k.value}</p>
                <p class="kpi-card__label">${k.label}</p>
              </div>
            </div>
          `).join('')}
          <div class="kpi-card kpi-card--accent">
            <div class="kpi-card__icon" style="color:var(--color-accent);">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/>
              </svg>
            </div>
            <div>
              <p class="kpi-card__value" style="font-family:var(--font-mono); font-size:1.1rem;">
                ${StorageService.formatPrice(revenue)}
              </p>
              <p class="kpi-card__label">Ingresos totales</p>
            </div>
          </div>
        </div>

        <!-- Pedidos recientes -->
        <div class="dashboard-recent">
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:1.25rem;">
            <h3 style="font-family:var(--font-display); font-size:1.25rem; font-weight:300;">Pedidos recientes</h3>
            <button class="btn btn--ghost btn--sm" onclick="document.querySelector('admin-sidebar').dispatchEvent(new CustomEvent('navigate', {bubbles:true, detail:{section:'orders'}}))">
              Ver todos →
            </button>
          </div>
          ${recentOrders.length === 0
            ? `<div class="empty-state" style="padding:2rem 1rem;">
                <div class="empty-state__icon">🛍️</div>
                <p class="empty-state__title">Sin pedidos</p>
                <p class="empty-state__text">Los pedidos de clientes aparecerán aquí.</p>
               </div>`
            : `<div class="table-wrapper">
                <table class="table">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${recentOrders.map(o => `
                      <tr>
                        <td><strong style="font-size:0.875rem;">${o.customer.name}</strong></td>
                        <td><span class="badge badge--neutral">${o.items.length}</span></td>
                        <td><span class="price" style="font-size:0.875rem;">${StorageService.formatPrice(o.total)}</span></td>
                        <td style="font-size:0.75rem; color:var(--color-gray-400);">${StorageService.formatDate(o.createdAt)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
               </div>`
          }
        </div>
      </div>
    `;
  },
};

// Arrancar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => AdminApp.init());
