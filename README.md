# E-commerce de Moda Premium

> Proyecto académico de desarrollo frontend — Arquitectura modular con Web Components nativos, CSS premium y LocalStorage.

---

## 🛍️ Descripción

E-commerce de ropa de alta gama construido con tecnologías web puras (sin frameworks).
---

## 🗂️ Estructura del Proyecto

```
Proyecto_E-commerce_ApellidoNombre/
│
├── index.html                 # Tienda cliente
├── admin.html                 # Panel de administración
├── README.md
│
├── css/
│   ├── variables.css          # Sistema de diseño (tokens)
│   ├── global.css             # Reset + estilos base + utilidades
│   └── components/            # Estilos adicionales de componentes
│
└── js/
    ├── app.js                 # Bootstrap del cliente
    ├── admin-app.js           # Bootstrap del admin
    │
    ├── services/
    │   └── storage.js         # Servicio centralizado de localStorage
    │
    └── components/
        ├── common/
        │   ├── custom-header.js
        │   ├── custom-footer.js
        │   └── notification-toast.js
        │
        ├── client/
        │   ├── product-card.js
        │   ├── product-detail.js
        │   └── shopping-cart.js
        │
        └── admin/
            ├── admin-sidebar.js
            ├── category-manager.js
            ├── product-manager.js
            └── order-manager.js
```

---

## 🚀 Cómo Ejecutar

1. Clonar o descargar el repositorio.
2. Abrir `index.html` con un servidor local (recomendado: **Live Server** de VS Code).
3. Para el panel admin, abrir `admin.html`.

> ⚠️ Debe usarse un servidor local (no `file://`) por las importaciones ES Modules.

### Con Python
```bash
python -m http.server 8080
```

### Con Node.js (npx)
```bash
npx serve .
```

---

## 🔑 Credenciales Admin

| Campo    | Valor            |
|----------|-----------------|
| Email    | admin@mail.com  |
| Password | 123456          |

---

## 💾 LocalStorage — Estructura de Datos

| Llave               | Tipo    | Descripción                       |
|---------------------|---------|----------------------------------|
| `store_categories`  | Array   | Categorías de productos           |
| `store_products`    | Array   | Catálogo de productos             |
| `store_orders`      | Array   | Pedidos registrados               |
| `store_session`     | Object  | Sesión activa del administrador   |

---

## ✨ Tecnologías

- **HTML5** — Web Components (Custom Elements API)
- **CSS3** — Grid, Flexbox, Custom Properties, Animations
- **JavaScript ES6+** — ES Modules, Classes, async/await
- **LocalStorage** — Persistencia del lado del cliente

---

## 📦 Fases de Desarrollo

- [x] **Fase 1** — Sistema de diseño (variables, global.css) + StorageService
- [ ] **Fase 2** — Panel de Administración (Login, CRUD Categorías, Productos, Pedidos)
- [ ] **Fase 3** — Tienda Cliente (Catálogo, Detalle, Carrito, Checkout)

---

## 📝 Convención de Commits (Conventional Commits)

```
feat: add product card component
fix: localstorage update issue
style: adjust header spacing on mobile
refactor: extract validation helpers to storage service
docs: update README with setup instructions
```

---

## 👤 Autor

Desarrollado como proyecto de curso — Frontend Development.

*Paleta de diseño: negro puro · blanco warm · grises fríos · rojo oxidado (acento)*
