/**
 * notification-toast.js
 * Web Component: <notification-toast>
 * Sistema de notificaciones flotantes tipo toast.
 * Se controla mediante el método estático NotificationToast.show()
 *
 * feat: add notification toast web component
 */

class NotificationToast extends HTMLElement {
  constructor() {
    super();
    this._queue  = [];
    this._active = false;
  }

  connectedCallback() {
    this._injectStyles();
    this._render();
  }

  _injectStyles() {
    if (document.getElementById('toast-styles')) return;
    const style = document.createElement('style');
    style.id = 'toast-styles';
    style.textContent = `
      .toast-container {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        pointer-events: none;
      }

      .toast {
        display: flex;
        align-items: flex-start;
        gap: 0.75rem;
        padding: 1rem 1.25rem;
        background: #0A0A0A;
        color: #ffffff;
        min-width: 280px;
        max-width: 380px;
        pointer-events: all;
        transform: translateX(calc(100% + 2rem));
        opacity: 0;
        transition: transform 350ms cubic-bezier(0.25,0,0,1),
                    opacity 350ms cubic-bezier(0.25,0,0,1);
        font-family: 'DM Sans', sans-serif;
        font-size: 0.8125rem;
        line-height: 1.5;
        border-left: 3px solid #0A0A0A;
      }

      .toast.toast--success { border-left-color: #1A7A4A; }
      .toast.toast--error   { border-left-color: #C41E24; }
      .toast.toast--warning { border-left-color: #B8860B; }
      .toast.toast--info    { border-left-color: #4A90D9; }

      .toast.is-visible {
        transform: translateX(0);
        opacity: 1;
      }

      .toast__icon {
        flex-shrink: 0;
        width: 18px;
        height: 18px;
        margin-top: 1px;
      }

      .toast--success .toast__icon { color: #1A7A4A; }
      .toast--error   .toast__icon { color: #C41E24; }
      .toast--warning .toast__icon { color: #B8860B; }
      .toast--info    .toast__icon { color: #4A90D9; }

      .toast__content { flex: 1; }

      .toast__title {
        font-weight: 500;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        font-size: 0.6875rem;
        margin-bottom: 0.125rem;
        opacity: 0.7;
      }

      .toast__message { font-size: 0.8125rem; }

      .toast__close {
        background: none;
        border: none;
        color: rgba(255,255,255,0.4);
        cursor: pointer;
        padding: 0;
        line-height: 1;
        flex-shrink: 0;
        transition: color 150ms;
      }

      .toast__close:hover { color: rgba(255,255,255,0.9); }

      .toast__progress {
        position: absolute;
        bottom: 0; left: 0;
        height: 2px;
        background: rgba(255,255,255,0.25);
        transform-origin: left;
        animation: toast-progress linear forwards;
      }

      @keyframes toast-progress {
        from { transform: scaleX(1); }
        to   { transform: scaleX(0); }
      }

      @media (max-width: 480px) {
        .toast-container {
          bottom: 1rem;
          right: 1rem;
          left: 1rem;
        }
        .toast { min-width: unset; max-width: unset; }
      }
    `;
    document.head.appendChild(style);
  }

  _render() {
    this.innerHTML = `<div class="toast-container" id="toast-container"></div>`;
  }

  _getIcon(type) {
    const icons = {
      success: `<svg class="toast__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 10l4 4 8-8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      error: `<svg class="toast__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 6l8 8M14 6l-8 8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      warning: `<svg class="toast__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M10 7v5M10 14v1" stroke-linecap="round"/>
        <path d="M3 17h14L10 3 3 17z" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`,
      info: `<svg class="toast__icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="10" cy="10" r="8"/>
        <path d="M10 9v5M10 7v1" stroke-linecap="round"/>
      </svg>`,
    };
    return icons[type] || icons.info;
  }

  _show({ message, type = 'info', title = '', duration = 4000 }) {
    const container = this.querySelector('#toast-container');
    if (!container) return;

    const labels = { success: 'Éxito', error: 'Error', warning: 'Aviso', info: 'Información' };
    const toastTitle = title || labels[type] || 'Notificación';

    const toast = document.createElement('div');
    toast.className = `toast toast--${type}`;
    toast.style.position = 'relative';
    toast.style.overflow  = 'hidden';
    toast.innerHTML = `
      ${this._getIcon(type)}
      <div class="toast__content">
        <div class="toast__title">${toastTitle}</div>
        <div class="toast__message">${message}</div>
      </div>
      <button class="toast__close" aria-label="Cerrar">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M2 2l10 10M12 2L2 12" stroke-linecap="round"/>
        </svg>
      </button>
      <div class="toast__progress" style="animation-duration: ${duration}ms;"></div>
    `;

    container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('is-visible'));
    });

    const close = () => {
      toast.classList.remove('is-visible');
      setTimeout(() => toast.remove(), 400);
    };

    toast.querySelector('.toast__close').addEventListener('click', close);
    setTimeout(close, duration);
  }

  /**
   * API pública estática para mostrar notificaciones desde cualquier módulo.
   * @param {string} message
   * @param {'success'|'error'|'warning'|'info'} type
   * @param {string} [title]
   * @param {number} [duration]
   */
  static show(message, type = 'info', title = '', duration = 4000) {
    const el = document.querySelector('notification-toast');
    if (el) {
      el._show({ message, type, title, duration });
    } else {
      console.warn('[NotificationToast] Componente no montado en el DOM.');
    }
  }
}

customElements.define('notification-toast', NotificationToast);
export default NotificationToast;
