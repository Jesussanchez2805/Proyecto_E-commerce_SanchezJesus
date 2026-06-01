/**
 * js/services/storage.js
 * Servicio centralizado de persistencia en localStorage.
 * Gestiona: categorías, productos y pedidos.
 *
 * Patrón: Módulo Singleton — importar como ES Module
 *
 */

/* ─────────────────────────────────────────────────
 * CONSTANTES DE LLAVES
 * ───────────────────────────────────────────────── */

const KEYS = Object.freeze({
  CATEGORIES: 'store_categories',
  PRODUCTS:   'store_products',
  ORDERS:     'store_orders',
  SESSION:    'store_session',
  VENTAS:     'store_ventas',
});

/* ─────────────────────────────────────────────────
 * DATOS SEMILLA (seed data)
 * Se insertan solo si el storage está completamente vacío.
 * ───────────────────────────────────────────────── */

const SEED_CATEGORIES = [
  {
    id: 'cat-001',
    name: 'Outerwear',
    description: 'Abrigos, chaquetas y capas de diseño estructurado.',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-002',
    name: 'Essentials',
    description: 'Básicos premium: camisetas, tops y piezas clave de temporada.',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-003',
    name: 'Bottoms',
    description: 'Pantalones, jeans y faldas de corte minimalista.',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-004',
    name: 'Footwear',
    description: 'Calzado de edición limitada y modelos icónicos.',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
  {
    id: 'cat-005',
    name: 'Accessories',
    description: 'Bolsos, cinturones y accesorios de acabado premium.',
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  },
];

const SEED_PRODUCTS = [
  {
    id: 'prod-001',
    code: 'OW-2025-001',
    name: 'Oversized Technical Coat',
    categoryId: 'cat-001',
    price: 890000,
    imageUrl: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&q=80',
    description: 'Abrigo oversize en gabardina técnica repelente al agua. Silueta arquitectónica con hombros caídos y cierre oculto. Colección AW25.',
    createdAt: '2025-01-10T08:00:00.000Z',
    updatedAt: '2025-01-10T08:00:00.000Z',
  },
  {
    id: 'prod-002',
    code: 'ES-2025-001',
    name: 'Heavyweight Cotton Tee',
    categoryId: 'cat-002',
    price: 185000,
    imageUrl: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80',
    description: 'Camiseta de algodón pima 240g con cuello ribeteado de doble costura. Fit relajado, acabado pre-lavado. Disponible en Ivory y Carbon.',
    createdAt: '2025-01-12T09:00:00.000Z',
    updatedAt: '2025-01-12T09:00:00.000Z',
  },
  {
    id: 'prod-003',
    code: 'BT-2025-001',
    name: 'Tailored Wide-Leg Trousers',
    categoryId: 'cat-003',
    price: 420000,
    imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80',
    description: 'Pantalón de pierna ancha en lana virgen italiana. Tiro alto estructurado, pinzas frontales y bolsillos laterales con cierre de presión oculto.',
    createdAt: '2025-01-14T10:00:00.000Z',
    updatedAt: '2025-01-14T10:00:00.000Z',
  },
  {
    id: 'prod-004',
    code: 'FW-2025-001',
    name: 'Track Sole Derby',
    categoryId: 'cat-004',
    price: 650000,
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
    description: 'Zapato derby en cuero full-grain con suela de track hybrid. Combinación de sastrería clásica y estética deportiva. Horma exclusiva.',
    createdAt: '2025-01-15T11:00:00.000Z',
    updatedAt: '2025-01-15T11:00:00.000Z',
  },
  {
    id: 'prod-005',
    code: 'AC-2025-001',
    name: 'Structured Mini Bag',
    categoryId: 'cat-005',
    price: 520000,
    imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
    description: 'Bolso mini en cuero de becerro con estructura rígida y asas metálicas mate. Interior forrado en ante con bolsillo zip. Herrajes tono latón.',
    createdAt: '2025-01-16T12:00:00.000Z',
    updatedAt: '2025-01-16T12:00:00.000Z',
  },
  {
    id: 'prod-006',
    code: 'OW-2025-002',
    name: 'Wool Blend Bomber',
    categoryId: 'cat-001',
    price: 720000,
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80',
    description: 'Bomber en mezcla de lana boouclé con forro de satén. Cintura y puños elásticos en punto acanalado. Cierre YKK oculto bajo tapeta.',
    createdAt: '2025-01-17T13:00:00.000Z',
    updatedAt: '2025-01-17T13:00:00.000Z',
  },
  {
    id: 'prod-007',
    code: 'ES-2025-002',
    name: 'Cashmere Ribbed Turtleneck',
    categoryId: 'cat-002',
    price: 380000,
    imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80',
    description: 'Jersey de cuello vuelto en cachemir mongoliano de 2 hilos. Punto acanalado fino, largo extendido. Lavado a mano recomendado.',
    createdAt: '2025-01-18T14:00:00.000Z',
    updatedAt: '2025-01-18T14:00:00.000Z',
  },
  {
    id: 'prod-008',
    code: 'BT-2025-002',
    name: 'Raw Denim Straight Cut',
    categoryId: 'cat-003',
    price: 310000,
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80',
    description: 'Jean en denim raw japonés 14oz, corte recto y tiro medio. Sin pre-lavado para envejecimiento natural personalizado. Costura de cadena.',
    createdAt: '2025-01-19T15:00:00.000Z',
    updatedAt: '2025-01-19T15:00:00.000Z',
  },
];

/* ─────────────────────────────────────────────────
 * FUNCIONES PRIVADAS HELPER
 * ───────────────────────────────────────────────── */

/**
 * Lee y parsea un ítem del localStorage.
 * @param {string} key - Llave de localStorage
 * @returns {Array|Object|null}
 */
function _read(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error(`[StorageService] Error al leer "${key}":`, err);
    return null;
  }
}

/**
 * Serializa y guarda un valor en localStorage.
 * @param {string} key
 * @param {*} value
 * @returns {boolean} - true si fue exitoso
 */
function _write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error(`[StorageService] Error al escribir "${key}":`, err);
    return false;
  }
}

/**
 * Genera un timestamp ISO en la zona horaria actual.
 * @returns {string}
 */
function _now() {
  return new Date().toISOString();
}

/**
 * Genera un ID único con prefijo dado.
 * Formato: `{prefix}-{timestamp}-{random}`
 * @param {string} prefix
 * @returns {string}
 */
function _generateId(prefix = 'id') {
  const ts  = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 7);
  return `${prefix}-${ts}-${rnd}`;
}

/* ─────────────────────────────────────────────────
 * INICIALIZACIÓN — Datos Semilla
 * ───────────────────────────────────────────────── */

/**
 * Inicializa el storage con datos semilla si está vacío.
 * Debe llamarse en el arranque de la app.
 */
function init() {
  const categories = _read(KEYS.CATEGORIES);
  const products   = _read(KEYS.PRODUCTS);
  const orders     = _read(KEYS.ORDERS);
  const ventas     = _read(KEYS.VENTAS);

  if (!categories || categories.length === 0) {
    _write(KEYS.CATEGORIES, SEED_CATEGORIES);
    console.info('[StorageService] Categorías semilla cargadas.');
  }

  if (!products || products.length === 0) {
    _write(KEYS.PRODUCTS, SEED_PRODUCTS);
    console.info('[StorageService] Productos semilla cargados.');
  }

  if (!orders) {
    _write(KEYS.ORDERS, []);
    console.info('[StorageService] Lista de pedidos inicializada.');
  }
  if (!ventas) {
    _write(KEYS.VENTAS, []);
    console.info('[StorageService] Lista de Ventas inicializada.');
  }

  console.info('[StorageService] ✓ Inicialización completada.');
}

/* ─────────────────────────────────────────────────
 * MÓDULO: CATEGORÍAS
 * ───────────────────────────────────────────────── */

const categories = {

  /**
   * Obtiene todas las categorías ordenadas por nombre.
   * @returns {Array<Object>}
   */
  getAll() {
    return (_read(KEYS.CATEGORIES) || [])
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  /**
   * Obtiene una categoría por ID.
   * @param {string} id
   * @returns {Object|undefined}
   */
  getById(id) {
    return this.getAll().find(c => c.id === id);
  },

  /**
   * Crea una nueva categoría.
   * @param {{ name: string, description: string }} data
   * @returns {{ success: boolean, item?: Object, error?: string }}
   */
  create(data) {
    if (!data.name?.trim()) {
      return { success: false, error: 'El nombre es obligatorio.' };
    }

    const all = this.getAll();
    const exists = all.some(
      c => c.name.toLowerCase() === data.name.trim().toLowerCase()
    );

    if (exists) {
      return { success: false, error: 'Ya existe una categoría con ese nombre.' };
    }

    const newItem = {
      id:          _generateId('cat'),
      name:        data.name.trim(),
      description: data.description?.trim() || '',
      createdAt:   _now(),
      updatedAt:   _now(),
    };

    const updated = [...all, newItem];
    const ok = _write(KEYS.CATEGORIES, updated);

    return ok
      ? { success: true, item: newItem }
      : { success: false, error: 'Error al guardar en localStorage.' };
  },

  /**
   * Actualiza una categoría existente.
   * @param {string} id
   * @param {{ name?: string, description?: string }} data
   * @returns {{ success: boolean, item?: Object, error?: string }}
   */
  update(id, data) {
    const all = _read(KEYS.CATEGORIES) || [];
    const idx = all.findIndex(c => c.id === id);

    if (idx === -1) {
      return { success: false, error: 'Categoría no encontrada.' };
    }

    if (data.name) {
      const conflict = all.some(
        (c, i) =>
          i !== idx &&
          c.name.toLowerCase() === data.name.trim().toLowerCase()
      );
      if (conflict) {
        return { success: false, error: 'Ya existe una categoría con ese nombre.' };
      }
    }

    const updated = {
      ...all[idx],
      ...(data.name        && { name: data.name.trim() }),
      ...(data.description !== undefined && { description: data.description.trim() }),
      updatedAt: _now(),
    };

    all[idx] = updated;
    const ok = _write(KEYS.CATEGORIES, all);

    return ok
      ? { success: true, item: updated }
      : { success: false, error: 'Error al guardar en localStorage.' };
  },

  /**
   * Elimina una categoría si no tiene productos asociados.
   * @param {string} id
   * @returns {{ success: boolean, error?: string }}
   */
  delete(id) {
    const linkedProducts = (products.getAll())
      .filter(p => p.categoryId === id);

    if (linkedProducts.length > 0) {
      return {
        success: false,
        error: `No se puede eliminar: hay ${linkedProducts.length} producto(s) asociado(s).`,
      };
    }

    const all     = _read(KEYS.CATEGORIES) || [];
    const filtered = all.filter(c => c.id !== id);

    if (filtered.length === all.length) {
      return { success: false, error: 'Categoría no encontrada.' };
    }

    const ok = _write(KEYS.CATEGORIES, filtered);
    return ok
      ? { success: true }
      : { success: false, error: 'Error al guardar en localStorage.' };
  },
};

/* ─────────────────────────────────────────────────
 * MÓDULO: PRODUCTOS
 * ───────────────────────────────────────────────── */

const products = {

  /**
   * Obtiene todos los productos ordenados por fecha de creación (desc).
   * Enriquece cada producto con el objeto categoría completo.
   * @returns {Array<Object>}
   */
  getAll() {
    const cats = _read(KEYS.CATEGORIES) || [];
    return (_read(KEYS.PRODUCTS) || [])
      .map(p => ({
        ...p,
        category: cats.find(c => c.id === p.categoryId) || null,
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  /**
   * Obtiene un producto por ID.
   * @param {string} id
   * @returns {Object|undefined}
   */
  getById(id) {
    return this.getAll().find(p => p.id === id);
  },

  /**
   * Busca productos por palabra clave (nombre, código, descripción).
   * @param {string} query
   * @returns {Array<Object>}
   */
  search(query) {
    if (!query?.trim()) return this.getAll();
    const q = query.toLowerCase().trim();
    return this.getAll().filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.code.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q)
    );
  },

  /**
   * Filtra productos por categoría.
   * @param {string} categoryId
   * @returns {Array<Object>}
   */
  getByCategory(categoryId) {
    if (!categoryId || categoryId === 'all') return this.getAll();
    return this.getAll().filter(p => p.categoryId === categoryId);
  },

  /**
   * Crea un nuevo producto.
   * @param {{ code, name, categoryId, price, imageUrl, description }} data
   * @returns {{ success: boolean, item?: Object, error?: string }}
   */
  create(data) {
    const errors = _validateProduct(data);
    if (errors.length) return { success: false, error: errors[0] };

    const all = _read(KEYS.PRODUCTS) || [];
    const codeExists = all.some(
      p => p.code.toLowerCase() === data.code.trim().toLowerCase()
    );
    if (codeExists) {
      return { success: false, error: 'Ya existe un producto con ese código.' };
    }

    const newItem = {
      id:          _generateId('prod'),
      code:        data.code.trim().toUpperCase(),
      name:        data.name.trim(),
      categoryId:  data.categoryId,
      price:       Number(data.price),
      imageUrl:    data.imageUrl?.trim() || '',
      description: data.description?.trim() || '',
      createdAt:   _now(),
      updatedAt:   _now(),
    };

    const ok = _write(KEYS.PRODUCTS, [...all, newItem]);
    return ok
      ? { success: true, item: newItem }
      : { success: false, error: 'Error al guardar en localStorage.' };
  },

  /**
   * Actualiza un producto existente.
   * @param {string} id
   * @param {Partial<Product>} data
   * @returns {{ success: boolean, item?: Object, error?: string }}
   */
  update(id, data) {
    const all = _read(KEYS.PRODUCTS) || [];
    const idx = all.findIndex(p => p.id === id);

    if (idx === -1) return { success: false, error: 'Producto no encontrado.' };

    if (data.code) {
      const conflict = all.some(
        (p, i) =>
          i !== idx &&
          p.code.toLowerCase() === data.code.trim().toLowerCase()
      );
      if (conflict) {
        return { success: false, error: 'Ya existe un producto con ese código.' };
      }
    }

    const updated = {
      ...all[idx],
      ...(data.code        && { code: data.code.trim().toUpperCase() }),
      ...(data.name        && { name: data.name.trim() }),
      ...(data.categoryId  && { categoryId: data.categoryId }),
      ...(data.price       !== undefined && { price: Number(data.price) }),
      ...(data.imageUrl    !== undefined && { imageUrl: data.imageUrl.trim() }),
      ...(data.description !== undefined && { description: data.description.trim() }),
      updatedAt: _now(),
    };

    all[idx] = updated;
    const ok = _write(KEYS.PRODUCTS, all);

    return ok
      ? { success: true, item: updated }
      : { success: false, error: 'Error al guardar en localStorage.' };
  },

  /**
   * Elimina un producto por ID.
   * @param {string} id
   * @returns {{ success: boolean, error?: string }}
   */
  delete(id) {
    const all      = _read(KEYS.PRODUCTS) || [];
    const filtered = all.filter(p => p.id !== id);

    if (filtered.length === all.length) {
      return { success: false, error: 'Producto no encontrado.' };
    }

    const ok = _write(KEYS.PRODUCTS, filtered);
    return ok
      ? { success: true }
      : { success: false, error: 'Error al guardar en localStorage.' };
  },
};

/* ─────────────────────────────────────────────────
 * MÓDULO: PEDIDOS
 * ───────────────────────────────────────────────── */

const orders = {

  /**
   * Obtiene todos los pedidos ordenados por fecha descendente.
   * @returns {Array<Object>}
   */
  getAll() {
    return (_read(KEYS.ORDERS) || [])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  /**
   * Obtiene un pedido por ID.
   * @param {string} id
   * @returns {Object|undefined}
   */
  getById(id) {
    return this.getAll().find(o => o.id === id);
  },

  /**
   * Crea un nuevo pedido desde el checkout del cliente.
   *
   * @param {{
   *   customer: { documentId, name, address, phone, email },
   *   items: Array<{ id, code, name, price, quantity }>,
   * }} data
   * @returns {{ success: boolean, item?: Object, error?: string }}
   */
  create(data) {
    const { customer, items } = data;

    // Validaciones de cliente
    if (!customer?.documentId?.trim()) return { success: false, error: 'El documento de identidad es obligatorio.' };
    if (!customer?.name?.trim())        return { success: false, error: 'El nombre completo es obligatorio.' };
    if (!customer?.address?.trim())     return { success: false, error: 'La dirección es obligatoria.' };
    if (!_validatePhone(customer?.phone)) return { success: false, error: 'El teléfono debe tener al menos 7 dígitos.' };
    if (!_validateEmail(customer?.email)) return { success: false, error: 'El correo electrónico no es válido.' };

    // Validación de items
    if (!Array.isArray(items) || items.length === 0) {
      return { success: false, error: 'El carrito está vacío.' };
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const newOrder = {
      id: _generateId('ord'),
      customer: {
        documentId: customer.documentId.trim(),
        name:       customer.name.trim(),
        address:    customer.address.trim(),
        phone:      customer.phone.trim(),
        email:      customer.email.trim().toLowerCase(),
      },
      items: items.map(item => ({
        productId: item.id,
        code:      item.code,
        name:      item.name,
        price:     item.price,
        quantity:  item.quantity,
        subtotal:  item.price * item.quantity,
      })),
      subtotal,
      total:     subtotal, // Extensible: aquí se aplicarían descuentos/envíos
      status:    'pending',
      createdAt: _now(),
      updatedAt: _now(),
    };

    const all = _read(KEYS.ORDERS) || [];
    const ok  = _write(KEYS.ORDERS, [...all, newOrder]);

    return ok
      ? { success: true, item: newOrder }
      : { success: false, error: 'Error al guardar el pedido.' };
  },

  /**
   * Actualiza el estado de un pedido.
   * @param {string} id
   * @param {'pending'|'confirmed'|'shipped'|'delivered'|'cancelled'} status
   * @returns {{ success: boolean, error?: string }}
   */
  updateStatus(id, status) {
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return { success: false, error: 'Estado de pedido no válido.' };
    }

    const all = _read(KEYS.ORDERS) || [];
    const idx = all.findIndex(o => o.id === id);

    if (idx === -1) return { success: false, error: 'Pedido no encontrado.' };

    all[idx] = { ...all[idx], status, updatedAt: _now() };
    const ok = _write(KEYS.ORDERS, all);

    return ok
      ? { success: true }
      : { success: false, error: 'Error al actualizar el pedido.' };
  },
};

/* ─────────────────────────────────────────────────
 * MÓDULO: VENTAS
 * ───────────────────────────────────────────────── */

const ventas = {

  /**
   * Obtiene todas los pedidos ordenados por fecha descendente.
   * @returns {Array<Object>}
   */
  getAll() {
    return (_read(KEYS.ORDERS) || [])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getByCategory(categoryId) {
    if (!categoryId || categoryId === 'all') return this.getAll();
    return this.getAll().filter(p => p.categoryId === categoryId);
  },

  /**
   * Obtiene un pedido por ID.
   * @param {string} id
   * @returns {Object|undefined}
   */
  getById(id) {
    return this.getAll().find(o => o.id === id);
  },

  /**
   * Crea un nuevo pedido desde el checkout del cliente.
   *
   * @param {{
   *   customer: { documentId, name, address, phone, email },
   *   items: Array<{ id, code, name, price, quantity }>,
   * }} data
   * @returns {{ success: boolean, item?: Object, error?: string }}
   */

  /**
   * Actualiza el estado de un pedido.
   * @param {string} id
   * @param {'pending'|'confirmed'|'shipped'|'delivered'|'cancelled'} status
   * @returns {{ success: boolean, error?: string }}
   */
  updateStatus(id, status) {
    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return { success: false, error: 'Estado de pedido no válido.' };
    }

    const all = _read(KEYS.VENTAS) || [];
    const idx = all.findIndex(o => o.id === id);

    if (idx === -1) return { success: false, error: 'Pedido no encontrado.' };

    all[idx] = { ...all[idx], status, updatedAt: _now() };
    const ok = _write(KEYS.VENTAS, all);

    return ok
      ? { success: true }
      : { success: false, error: 'Error al actualizar el pedido.' };
  },
};

/* ─────────────────────────────────────────────────
 * MÓDULO: SESIÓN (Admin Auth)
 * ───────────────────────────────────────────────── */

const session = {

  ADMIN_CREDENTIALS: {
    email:    'admin@mail.com',
    password: '123456',
  },

  /**
   * Autentica al administrador.
   * @param {string} email
   * @param {string} password
   * @returns {{ success: boolean, error?: string }}
   */
  login(email, password) {
    const { email: validEmail, password: validPwd } = this.ADMIN_CREDENTIALS;

    if (email?.trim().toLowerCase() !== validEmail || password !== validPwd) {
      return { success: false, error: 'Credenciales incorrectas.' };
    }

    const sessionData = {
      email: validEmail,
      role:  'admin',
      loginAt: _now(),
    };

    _write(KEYS.SESSION, sessionData);
    return { success: true };
  },

  /**
   * Cierra la sesión actual.
   */
  logout() {
    localStorage.removeItem(KEYS.SESSION);
  },

  /**
   * Verifica si hay una sesión activa.
   * @returns {boolean}
   */
  isAuthenticated() {
    return !!_read(KEYS.SESSION);
  },

  /**
   * Obtiene los datos de la sesión actual.
   * @returns {Object|null}
   */
  getCurrent() {
    return _read(KEYS.SESSION);
  },
};

/* ─────────────────────────────────────────────────
 * UTILIDADES PRIVADAS DE VALIDACIÓN
 * ───────────────────────────────────────────────── */

function _validateProduct(data) {
  const errors = [];
  if (!data.code?.trim())       errors.push('El código del producto es obligatorio.');
  if (!data.name?.trim())       errors.push('El nombre del producto es obligatorio.');
  if (!data.categoryId)         errors.push('Debe seleccionar una categoría.');
  if (!data.price || Number(data.price) <= 0) errors.push('El precio debe ser mayor a 0.');
  return errors;
}

function _validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email?.trim() || '');
}

function _validatePhone(phone) {
  return /^\d{7,15}$/.test((phone?.trim() || '').replace(/\s|-/g, ''));
}

/* ─────────────────────────────────────────────────
 * UTILIDADES PÚBLICAS
 * ───────────────────────────────────────────────── */

/**
 * Formatea un número como precio colombiano (COP).
 * @param {number} value
 * @returns {string} e.g. "$ 890,000"
 */
function formatPrice(value) {
  return new Intl.NumberFormat('es-CO', {
    style:    'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Formatea una fecha ISO en formato legible en español.
 * @param {string} isoString
 * @returns {string} e.g. "16 de enero de 2025, 10:30 a. m."
 */
function formatDate(isoString) {
  return new Intl.DateTimeFormat('es-CO', {
    year:   'numeric',
    month:  'long',
    day:    'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  }).format(new Date(isoString));
}

/**
 * Devuelve el nombre de un estado de pedido en español.
 * @param {string} status
 * @returns {string}
 */
function getStatusLabel(status) {
  const labels = {
    pending:   'Pendiente',
    confirmed: 'Confirmado',
    shipped:   'Enviado',
    delivered: 'Entregado',
    cancelled: 'Cancelado',
  };
  return labels[status] || status;
}

/**
 * Limpia TODOS los datos del storage (útil para testing/reset).
 * ⚠️ Usar solo en desarrollo.
 */
function _dangerousReset() {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
  console.warn('[StorageService] ⚠️ Storage completamente limpiado.');
}

/* ─────────────────────────────────────────────────
 * EXPORTACIÓN PÚBLICA
 * Interfaz única del módulo
 * ───────────────────────────────────────────────── */

const StorageService = {
  init,
  categories,
  products,
  orders,
  session,
  ventas,
  formatPrice,
  formatDate,
  getStatusLabel,
  KEYS,
  // Solo exponer en desarrollo:
  ...(window.location.hostname === 'localhost' && { _dangerousReset }),
};

export default StorageService;
