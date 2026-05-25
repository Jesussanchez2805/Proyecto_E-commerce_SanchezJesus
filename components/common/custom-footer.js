/**
 * custom-footer.js
 * Web Component: <custom-footer>
 * Footer global del e-commerce cliente.
 *
 * feat: add custom footer component
 */

class CustomFooter extends HTMLElement {
  connectedCallback() {
    this._render();
  }

  _render() {
    const year = new Date().getFullYear();
    this.innerHTML = `
      <footer class="site-footer">
        <div class="site-footer__inner container">

          <div class="site-footer__grid">
            <!-- Marca -->
            <div class="site-footer__brand">
              <div class="site-footer__logo">
                <span class="site-footer__logo-mark">S</span>
                <span class="site-footer__logo-text">STORE</span>
              </div>
              <p class="site-footer__tagline">
                Piezas de diseño para quienes entienden la moda como lenguaje.
              </p>
            </div>

            <!-- Columna: Colecciones -->
            <div class="site-footer__col">
              <h4 class="site-footer__col-title">Colecciones</h4>
              <ul class="site-footer__col-list">
                <li>Outerwear</li>
                <li>Essentials</li>
                <li>Bottoms</li>
                <li>Footwear</li>
                <li>Accessories</li>
              </ul>
            </div>

            <!-- Columna: Información -->
            <div class="site-footer__col">
              <h4 class="site-footer__col-title">Información</h4>
              <ul class="site-footer__col-list">
                <li>Política de devoluciones</li>
                <li>Guía de tallas</li>
                <li>Cuidado de prendas</li>
                <li>Envíos y entregas</li>
              </ul>
            </div>

            <!-- Columna: Contacto -->
            <div class="site-footer__col">
              <h4 class="site-footer__col-title">Contacto</h4>
              <ul class="site-footer__col-list">
                <li>hola@store.co</li>
                <li>+57 300 000 0000</li>
                <li>Bucaramanga, Colombia</li>
              </ul>
            </div>
          </div>

          <div class="site-footer__bottom">
            <p class="site-footer__copy">© ${year} Store. Todos los derechos reservados.</p>
            <p class="site-footer__copy">Construido con HTML5 · CSS3 · Web Components</p>
          </div>
        </div>
      </footer>
    `;
  }
}

customElements.define('custom-footer', CustomFooter);
export default CustomFooter;
