/**
 * app.js
 * Bootstrap y controlador principal del e-commerce cliente.
 * Gestiona: inicialización, catálogo, búsqueda, filtros y comunicación
 * entre componentes via eventos del DOM.
 *
 */

import StorageService from './services/storage.js';
import NotificationToast from './components/common/notification-toast.js';
import './components/common/custom-header.js';
import './components/common/custom-footer.js';
import './components/common/notification-toast.js';
import './components/client/product-card.js';
import './components/client/product-detail.js';
import './components/client/shopping-cart.js';

/* ── INICIALIZACIÓN DEL STORAGE ───────────────── */
StorageService.init();

/* ─────────────────────────────────────────────────
 * CONTROLADOR PRINCIPAL DE LA APP CLIENTE
 * ───────────────────────────────────────────────── */
const App = {

  _activeCategory: 'all',
  _searchQuery:    '',
  _cart:           null,

  init() {
    this._render();
    this._bindEvents();
    this._loadCatalog();
  },

  /* ── RENDER BASE ─────────────────────────────── */

  _render() {
    document.getElementById('app-root').innerHTML = `
      <custom-header id="site-header"></custom-header>

      <main id="main-content">
        <!-- Hero -->
        <section class="hero">
          <div class="hero__inner container">
            <p class="label hero__eyebrow">Colección AW25</p>
            <h1 class="hero__title">
              Diseño que<br/>
              <em>trasciende</em><br/>
              la temporada
            </h1>
            <p class="hero__sub">
              Piezas de arquitectura textil. Cada prenda, una declaración.
            </p>
            <button class="btn btn--outline btn--lg hero__cta" id="btn-hero-shop">
              Explorar colección
            </button>
          </div>
          <div class="hero__visual" aria-hidden="true">
            <div class="hero__visual-shape hero__visual-shape--1"></div>
            <div class="hero__visual-shape hero__visual-shape--2"></div>
            <span class="hero__visual-letter">S</span>
          </div>
        </section>

        <!-- Catálogo -->
        <section class="catalog section" id="catalog">
          <div class="container">
            <div class="catalog__header">
              <div>
                <h2 class="catalog__title">Catálogo</h2>
                <p class="catalog__count" id="catalog-count"></p>
              </div>
            </div>
            <div class="catalog__grid" id="products-grid">
              <!-- Product cards se insertan aquí -->
            </div>
          </div>
        </section>
      </main>

      <custom-footer></custom-footer>

      <!-- Web Components de interfaz -->
      <product-detail id="product-detail"></product-detail>
      <shopping-cart  id="shopping-cart"></shopping-cart>
      <notification-toast></notification-toast>
    `;

    this._cart = document.getElementById('shopping-cart');
  },

  /* ── CATÁLOGO ────────────────────────────────── */

  _loadCatalog() {
    const grid    = document.getElementById('products-grid');
    const counter = document.getElementById('catalog-count');
    if (!grid) return;

    let products = StorageService.products.getAll();

    // Filtro por categoría
    if (this._activeCategory && this._activeCategory !== 'all') {
      products = products.filter(p => p.categoryId === this._activeCategory);
    }

    // Filtro por búsqueda
    if (this._searchQuery.trim()) {
      const q = this._searchQuery.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(q)         ||
        p.code.toLowerCase().includes(q)         ||
        p.description?.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q)
      );
    }

    // Actualizar contador
    counter.textContent = `${products.length} producto${products.length !== 1 ? 's' : ''}`;

    // Estado vacío
    if (products.length === 0) {
      grid.innerHTML = `
        <div class="catalog__empty" style="grid-column:1/-1;">
          <div class="empty-state">
            <div class="empty-state__icon">🔍</div>
            <p class="empty-state__title">Sin resultados</p>
            <p class="empty-state__text">
              No encontramos productos que coincidan con tu búsqueda.
              Intenta con otros términos o explora todas las categorías.
            </p>
            <button class="btn btn--outline btn--sm" id="btn-clear-filters">
              Ver todo el catálogo
            </button>
          </div>
        </div>
      `;
      this.querySelector('#btn-clear-filters')?.addEventListener('click', () => {
        this._activeCategory = 'all';
        this._searchQuery    = '';
        document.getElementById('site-header')?.resetCategoryFilter();
        this._loadCatalog();
      });
      return;
    }

    // Render de tarjetas con animación escalonada
    grid.innerHTML = '';
    products.forEach((p, i) => {
      const card = document.createElement('product-card');
      card.setAttribute('product-id', p.id);
      card.style.animationDelay = `${i * 50}ms`;
      card.classList.add('anim-slide-up');
      grid.appendChild(card);
    });
  },

  /* ── EVENTOS GLOBALES ────────────────────────── */

  _bindEvents() {
    // Hero CTA → scroll al catálogo
    document.addEventListener('click', e => {
      if (e.target.id === 'btn-hero-shop') {
        document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    // Header: filtro por categoría
    document.addEventListener('filter-category', e => {
      this._activeCategory = e.detail.categoryId;
      this._loadCatalog();
    });

    // Header: búsqueda en tiempo real
    document.addEventListener('search-change', e => {
      this._searchQuery = e.detail.query;
      this._loadCatalog();
    });

    // Header: abrir carrito
    document.addEventListener('open-cart', () => {
      this._cart?.open();
    });

    // Product card: ver detalle
    document.addEventListener('view-product', e => {
      const detail = document.getElementById('product-detail');
      detail?.open(e.detail.productId);
    });

    // Product card / Product detail: agregar al carrito
    document.addEventListener('add-to-cart', e => {
      const product = e.detail.product;
      if (!product) return;

      this._cart?.addItem(product);

      // Actualizar badge del header
      const count = this._cart?._getTotalCount() || 0;
      document.getElementById('site-header')?.updateCartCount(count);

      NotificationToast.show(
        `"${product.name}" agregado al carrito.`,
        'success',
        'Carrito actualizado'
      );
    });

    // Carrito actualizado → sincronizar badge header
    document.addEventListener('cart-updated', e => {
      document.getElementById('site-header')?.updateCartCount(e.detail.count);
    });

    // Pedido realizado
    document.addEventListener('order-placed', () => {
      document.getElementById('site-header')?.updateCartCount(0);
    });
  },

  querySelector(selector) {
    return document.querySelector(selector);
  },
};

/* ── ARRANQUE ─────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => App.init());
