import { Product, Category, User, AuthResponse, Address, Order, OrderStatus } from '../types';
import { getProductPlaceholderSvg } from '../utils/productImages';

/**
 * SmartCart Centralized API Service Layer
 * Designed to communicate seamlessly with Go (Golang) REST API + PostgreSQL
 */
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const API_ENDPOINTS = {
  users: `${API_BASE_URL}/users`,
  products: `${API_BASE_URL}/products`,
  productById: (id: string | number) => `${API_BASE_URL}/products/${id}`,
  categories: `${API_BASE_URL}/categories`,
  login: `${API_BASE_URL}/auth/login`,
  register: `${API_BASE_URL}/auth/register`,
  me: `${API_BASE_URL}/auth/me`,
  addresses: `${API_BASE_URL}/addresses`,
  addressById: (id: string) => `${API_BASE_URL}/addresses/${id}`,
  orders: `${API_BASE_URL}/orders`,
  orderById: (id: string) => `${API_BASE_URL}/orders/${id}`,
  adminUpdateOrder: (id: string) => `${API_BASE_URL}/admin/orders/${id}/status`,
};

const TOKEN_KEY = 'smartcart_auth_jwt';
const USER_KEY = 'smartcart_auth_user';
const PRODUCTS_KEY = 'smartcart_persisted_products';
const CATEGORIES_KEY = 'smartcart_persisted_categories';
const ADDRESSES_KEY = 'smartcart_persisted_addresses';
const ORDERS_KEY = 'smartcart_persisted_orders';

export const authStorage = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  setToken: (token: string): void => {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {
      console.warn('Failed to save token to localStorage', e);
    }
  },
  removeToken: (): void => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch (e) {
      console.warn('Failed to remove token', e);
    }
  },
  getUser: (): User | null => {
    try {
      const data = localStorage.getItem(USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  setUser: (user: User): void => {
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {
      console.warn('Failed to save user', e);
    }
  },
  removeUser: (): void => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch (e) {
      console.warn('Failed to remove user', e);
    }
  },
};

function getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  const token = authStorage.getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
}

async function getErrorMessage(
  response: Response,
  fallback: string
): Promise<string> {
  const text = await response.text();

  if (!text) {
    return fallback;
  }

  try {
    const data = JSON.parse(text);
    return data.message || data.error || text;
  } catch {
    return text;
  }
}



  // -------------------------------------------------------------
  // High-Resolution Studio Photography Products (with SVG fallback)
  // -------------------------------------------------------------
  const INITIAL_CATEGORIES: Category[] = [
    { id: 'cat-1', name: 'Workspaces', slug: 'workspaces', itemCount: 3, description: 'Ergonomic tools, machined metal risers, and architectural task lamps.' },
    { id: 'cat-2', name: 'Audio & Acoustics', slug: 'audio', itemCount: 2, description: 'Studio reference monitors, planar headphones, and acoustic dampening.' },
    { id: 'cat-3', name: 'Time & Objects', slug: 'timepieces', itemCount: 2, description: 'Architectural analog timepieces, solid brass clocks, and desk sculpture.' },
    { id: 'cat-4', name: 'Daily Goods', slug: 'daily-goods', itemCount: 2, description: 'Full-grain leather sleeves, ceramic drinkware, and precision pens.' },
  ];

  const INITIAL_PRODUCTS: Product[] = [
    {
      id: 'prod-1',
      name: 'Kanto Stature Minimalist LED Task Lamp',
      category: 'Workspaces',
      price: 185.00,
      stock: 14,
      description: 'A precision-machined aluminum task light engineered with 98 CRI circadian spectrum LEDs. Features capacitive touch dimming, balanced counterweight, and glare-free directional illumination.',
      details: [
        'Precision anodized aerospace aluminum housing with matte powder coat',
        'Ultra-high 98 CRI warm-to-cool circadian LED spectrum (2700K – 5000K)',
        'Balanced counter-weighted base with non-slip organic cork pad',
        'Braided slate power cable with magnetic cable guide and USB-C PD'
      ],
      specs: [
        { label: 'Dimensions', value: '42cm x 16cm x 14cm' },
        { label: 'Luminous Flux', value: '650 Lumens' },
        { label: 'Power Draw', value: '12W USB-C PD' },
        { label: 'Material', value: '6063 Aluminum & Cork' }
      ],
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
      rating: 4.9,
      reviewCount: 38,
      isFeatured: true,
      sku: 'KNT-LMP-01',
      createdAt: '2026-01-15T08:00:00Z'
    },
    {
      id: 'prod-2',
      name: 'Nordic Acoustic Studio Headphone',
      category: 'Audio & Acoustics',
      price: 290.00,
      stock: 9,
      description: 'Open-back planar magnetic headphones engineered with porous acoustic fabric and CNC-machined titanium yokes. Delivers an expansive, transparent soundstage with sub-bass extension.',
      details: [
        '50mm custom planar magnetic ultra-thin diaphragm transducers',
        'Breathable memory foam ear cushions lined with Belgian wool',
        'Ultra-low distortion (<0.08% THD at 94dB SPL)',
        'Detachable balanced 4.4mm oxygen-free copper cable'
      ],
      specs: [
        { label: 'Frequency Response', value: '10Hz – 45,000Hz' },
        { label: 'Impedance', value: '38 Ohms' },
        { label: 'Weight', value: '298g' },
        { label: 'Transducer', value: 'Planar Magnetic 50mm' }
      ],
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
      rating: 4.9,
      reviewCount: 52,
      isFeatured: true,
      sku: 'NRC-AUD-50',
      createdAt: '2026-01-20T10:30:00Z'
    },
    {
      id: 'prod-3',
      name: 'Chronos Minimalist Travertine Watch',
      category: 'Time & Objects',
      price: 245.00,
      stock: 6,
      description: 'A monolithic 38mm dress timepiece with an unadorned matte white porcelain dial, sapphire crystal, and vegetable-tanned French calfskin band.',
      details: [
        '316L medical-grade stainless steel case, satin hand-finished',
        'Anti-reflective dual-curved scratchproof sapphire crystal',
        'Swiss Ronda quartz movement with silent sweeping second hand',
        '50-meter water resistance with screw-down caseback'
      ],
      specs: [
        { label: 'Case Diameter', value: '38mm' },
        { label: 'Case Thickness', value: '7.2mm' },
        { label: 'Lug Width', value: '20mm' },
        { label: 'Movement', value: 'Swiss Ronda 715' }
      ],
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80',
      rating: 4.8,
      reviewCount: 29,
      isFeatured: true,
      sku: 'CHR-WTC-38',
      createdAt: '2026-02-01T14:15:00Z'
    },
    {
      id: 'prod-4',
      name: 'Stoneware Pour-Over & Decanter Set',
      category: 'Daily Goods',
      price: 74.00,
      stock: 22,
      description: 'Hand-thrown matte white stoneware conical dripper paired with an 800ml borosilicate glass decanter. Calibrated flute angles optimize extraction clarity and heat retention.',
      details: [
        'High-fired unglazed exterior stoneware for natural tactile grip',
        'Glazed food-safe interior for neutral thermal insulation',
        'Heat-resistant laboratory borosilicate glass decanter',
        'Compatible with standard V60-02 paper and cloth filters'
      ],
      specs: [
        { label: 'Capacity', value: '800ml / 4 Cups' },
        { label: 'Material', value: 'Ceramic Stoneware & Glass' },
        { label: 'Care', value: 'Dishwasher safe' },
        { label: 'Included', value: 'Dripper, Carafe, Cork Coaster' }
      ],
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
      rating: 4.7,
      reviewCount: 64,
      isFeatured: true,
      sku: 'STN-COF-02',
      createdAt: '2026-02-05T09:00:00Z'
    },
    {
      id: 'prod-5',
      name: 'Artisan Full-Grain Leather Folio',
      category: 'Daily Goods',
      price: 135.00,
      stock: 11,
      description: 'Crafted from 2.2mm vegetable-tanned Tuscan leather with hand-burnished edges. Accommodates up to 14-inch laptops, documents, notebooks, and a dedicated pen loop.',
      details: [
        'Full-grain vegetable-tanned leather that patinas gracefully with age',
        'Microfiber suede protective inner lining that protects aluminum laptops',
        'Seamless envelope closure with solid brass collar stud',
        'Hand-stitched perimeter with durable waxed linen thread'
      ],
      specs: [
        { label: 'Fits Devices', value: 'Laptops up to 14.2 inches' },
        { label: 'Dimensions', value: '34cm x 24.5cm x 1.5cm' },
        { label: 'Leather Type', value: 'Tuscan Vacchetta Leather' },
        { label: 'Colorway', value: 'Charcoal Slate' }
      ],
      image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80',
      rating: 4.9,
      reviewCount: 41,
      isFeatured: false,
      sku: 'LTH-FOL-14',
      createdAt: '2026-02-12T11:20:00Z'
    },
    {
      id: 'prod-6',
      name: 'Solid Cast Brass Desk Sweep Clock',
      category: 'Time & Objects',
      price: 160.00,
      stock: 8,
      description: 'Heavyweight single-billet brass cylinder weighing 1.1kg. Features a continuous sweeping silent mechanism with recessed minimalist hour pips.',
      details: [
        'CNC milled from a solid billet of lead-free architectural brass',
        'Uncoated raw brass will develop a unique natural patina over decades',
        'Japanese precision silent quartz sweep movement (zero audible ticking)',
        'Recessed debossed dial markers'
      ],
      specs: [
        { label: 'Weight', value: '1.1kg (Solid Billet)' },
        { label: 'Dimensions', value: '10cm diameter x 4.5cm depth' },
        { label: 'Battery', value: '1x AA included' },
        { label: 'Finishing', value: 'Satin brushed' }
      ],
      image: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?auto=format&fit=crop&w=1000&q=80',
      rating: 4.6,
      reviewCount: 19,
      isFeatured: false,
      sku: 'BRS-CLK-10',
      createdAt: '2026-02-18T16:45:00Z'
    },
    {
      id: 'prod-7',
      name: 'Solid Walnut Dual-Shelf Monitor Riser',
      category: 'Workspaces',
      price: 210.00,
      stock: 5,
      description: 'Sculpted from solid American black walnut with integrated laser-cut aluminum legs and a lower wool-felt tray for keyboards and sketchbooks.',
      details: [
        'Sustainably harvested FSC-certified solid American black walnut',
        'Natural matte hardwax oil protective finish',
        'Precision laser-cut 4mm anodized aluminum support stanchions',
        'Clearance underneath accommodates full-sized mechanical keyboards'
      ],
      specs: [
        { label: 'Dimensions', value: '108cm x 23cm x 11cm' },
        { label: 'Max Load', value: '45kg' },
        { label: 'Wood Grade', value: 'Premium Grade FAS Walnut' },
        { label: 'Assembly', value: 'Hardware & hex tool included' }
      ],
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=1000&q=80',
      rating: 4.9,
      reviewCount: 33,
      isFeatured: false,
      sku: 'WLN-RSR-02',
      createdAt: '2026-02-22T13:00:00Z'
    },
    {
      id: 'prod-8',
      name: 'Machined Anodized Mechanical Keypad',
      category: 'Workspaces',
      price: 115.00,
      stock: 18,
      description: 'A detached 17-key numeric mechanical keypad with hot-swappable tactile switches, programmable rotary encoder, and gasket-mounted acoustic dampening.',
      details: [
        'Heavy CNC aluminum chassis with integrated 6-degree ergonomic typing slant',
        'Pre-lubricated Gateron Oil King linear switches',
        'Solid brass rotary knob with click-to-mute function',
        'QMK / VIA firmware compatible for custom macros'
      ],
      specs: [
        { label: 'Connectivity', value: 'USB-C & Bluetooth 5.2' },
        { label: 'Battery Life', value: 'Up to 200 hours' },
        { label: 'Keycaps', value: 'Dye-sub PBT Cherry Profile' },
        { label: 'Weight', value: '420g' }
      ],
      image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1000&q=80',
      rating: 4.8,
      reviewCount: 47,
      isFeatured: false,
      sku: 'MCH-KEY-17',
      createdAt: '2026-03-01T07:30:00Z'
    }
  ];

  const INITIAL_ADDRESSES: Address[] = [
    {
      id: 'addr-1',
      userId: 'usr-customer-1',
      recipientName: 'Alex Mercer',
      phone: '+1 (555) 234-5678',
      street: '742 Evergreen Terrace',
      apartment: 'Apt 4B',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States',
      isDefault: true,
    },
    {
      id: 'addr-2',
      userId: 'usr-customer-1',
      recipientName: 'Alex Mercer (Studio)',
      phone: '+1 (555) 876-5432',
      street: '100 Industrial Parkway',
      apartment: 'Suite 200',
      city: 'Oakland',
      state: 'CA',
      postalCode: '94607',
      country: 'United States',
      isDefault: false,
    }
  ];

  const INITIAL_ORDERS: Order[] = [
    {
      id: 'ord-1001',
      orderNumber: 'SC-89210',
      userId: 'usr-customer-1',
      userEmail: 'alex@domain.com',
      userName: 'Alex Mercer',
      items: [
        {
          id: 'item-1',
          productId: 'prod-1',
          productName: 'Kanto Stature Minimalist LED Task Lamp',
          productPrice: 185.00,
          productImage: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80',
          quantity: 1,
          totalPrice: 185.00,
        },
        {
          id: 'item-2',
          productId: 'prod-4',
          productName: 'Stoneware Pour-Over & Decanter Set',
          productPrice: 74.00,
          productImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80',
          quantity: 1,
          totalPrice: 74.00,
        }
      ],
      shippingAddress: INITIAL_ADDRESSES[0],
      paymentMethod: 'credit_card',
      subtotal: 259.00,
      shippingFee: 0.00,
      totalAmount: 259.00,
      status: 'shipped',
      trackingNumber: 'TRK-98421048-US',
      createdAt: '2026-03-28T14:22:00Z',
      updatedAt: '2026-03-29T09:15:00Z',
      notes: 'Please leave in the parcel locker if unavailable.'
    },
    {
      id: 'ord-1002',
      orderNumber: 'SC-89211',
      userId: 'usr-customer-1',
      userEmail: 'alex@domain.com',
      userName: 'Alex Mercer',
      items: [
        {
          id: 'item-3',
          productId: 'prod-2',
          productName: 'Nordic Acoustic Studio Headphone',
          productPrice: 290.00,
          productImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
          quantity: 1,
          totalPrice: 290.00,
        }
      ],
      shippingAddress: INITIAL_ADDRESSES[0],
      paymentMethod: 'credit_card',
      subtotal: 290.00,
      shippingFee: 0.00,
      totalAmount: 290.00,
      status: 'delivered',
      trackingNumber: 'TRK-98311200-US',
      createdAt: '2026-03-15T11:00:00Z',
      updatedAt: '2026-03-18T16:30:00Z',
    }
  ];

  // In-Memory / LocalStorage persistence layer
  function loadPersisted<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function savePersisted<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Failed to persist state', e);
    }
  }

  let storedProducts: Product[] = loadPersisted(PRODUCTS_KEY, INITIAL_PRODUCTS);
  let storedCategories: Category[] = loadPersisted(CATEGORIES_KEY, INITIAL_CATEGORIES);
  let storedAddresses: Address[] = loadPersisted(ADDRESSES_KEY, INITIAL_ADDRESSES);
  let storedOrders: Order[] = loadPersisted(ORDERS_KEY, INITIAL_ORDERS);

  export interface ProductQueryParams {
    category?: string;
    search?: string;
    sort?: 'price_asc' | 'price_desc' | 'name' | 'featured' | 'newest';
    page?: number;
    limit?: number;
  }

  export const api = {
    // -------------------------------------------------------------
    // Products Management
    // -------------------------------------------------------------
    async getProducts(params: ProductQueryParams = {}): Promise<{ products: Product[]; total: number; page: number }> {
      const query = new URLSearchParams();
      if (params.category && params.category !== 'all') query.append('category', params.category);
      if (params.search) query.append('search', params.search);
      if (params.sort) query.append('sort', params.sort);

      try {
        const response = await fetch(`${API_ENDPOINTS.products}?${query.toString()}`, {
          method: 'GET',
          headers: getHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          const rawList: any[] = Array.isArray(data) ? data : (data.products || []);
          const total = typeof data.total === 'number' ? data.total : rawList.length;
          const normalized: Product[] = rawList.map((p: any) => ({
            ...p,
            id: p.id,
            name: p.name || 'Product',
            category: p.category || 'General',
            price: typeof p.price === 'string' ? parseFloat(p.price) : (p.price ?? 0),
            stock: typeof p.stock === 'string' ? parseInt(p.stock, 10) : (p.stock ?? 0),
            description: p.description || '',
            details: p.details || (p.description ? [p.description] : []),
            specs: p.specs || [],
            image: p.image || getProductPlaceholderSvg(p.name || 'Product', p.category || 'Goods'),
            rating: p.rating ?? 4.8,
            reviewCount: p.reviewCount ?? 12,
            isFeatured: Boolean(p.isFeatured),
            sku: p.sku || `SKU-${p.id}`,
            createdAt: p.createdAt || p.created_at || new Date().toISOString(),
          }));
          return { products: normalized, total, page: params.page || 1 };
        }
      } catch {
        // Offline fallback
      }

      let list = [...storedProducts];

      if (params.category && params.category.toLowerCase() !== 'all') {
        list = list.filter(p => p.category.toLowerCase() === params.category!.toLowerCase());
      }

      if (params.search && params.search.trim()) {
        const term = params.search.toLowerCase().trim();
        list = list.filter(
          p => p.name.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term) ||
            p.category.toLowerCase().includes(term)
        );
      }

      if (params.sort === 'price_asc') {
        list.sort((a, b) => a.price - b.price);
      } else if (params.sort === 'price_desc') {
        list.sort((a, b) => b.price - a.price);
      } else if (params.sort === 'name') {
        list.sort((a, b) => a.name.localeCompare(b.name));
      } else if (params.sort === 'newest') {
        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      } else {
        list.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
      }

      return { products: list, total: list.length, page: params.page || 1 };
    },

    async getProductById(id: string | number): Promise<Product> {
      try {
        const response = await fetch(API_ENDPOINTS.productById(id), {
          method: 'GET',
          headers: getHeaders(),
        });
        if (response.ok) {
          const raw = await response.json();
          const p = raw.product || raw;
          return {
            ...p,
            id: p.id,
            name: p.name || 'Product',
            category: p.category || (p.category_id ? `Category ${p.category_id}` : 'General'),
            price: typeof p.price === 'string' ? parseFloat(p.price) : (p.price ?? 0),
            stock: typeof p.stock === 'string' ? parseInt(p.stock, 10) : (p.stock ?? 0),
            description: p.description || '',
            details: p.details || (p.description ? [p.description] : []),
            specs: p.specs || [],
            image: p.image || getProductPlaceholderSvg(p.name || 'Product', p.category || 'Goods'),
            rating: p.rating ?? 4.8,
            reviewCount: p.reviewCount ?? 12,
            isFeatured: Boolean(p.isFeatured),
            sku: p.sku || `SKU-${p.id}`,
            createdAt: p.createdAt || p.created_at || new Date().toISOString(),
          };
        }
      } catch {
        // Offline fallback
      }

      const found = storedProducts.find(p => String(p.id) === String(id));
      if (!found) throw new Error(`Product #${id} was not found.`);
      return found;
    },

    async createProduct(productData: Omit<Product, 'id'>): Promise<Product> {
      const categoriesResponse = await fetch(API_ENDPOINTS.categories, {
        method: 'GET',
        headers: getHeaders(),
      });

      if (!categoriesResponse.ok) {
        throw new Error('Failed to load categories');
      }

      const categoriesData = await categoriesResponse.json();

      const categories: any[] = Array.isArray(categoriesData)
        ? categoriesData
        : (categoriesData.categories || []);

      const category = categories.find(
        (c: any) =>
          String(c.id) === String(productData.category) ||
          String(c.name).toLowerCase() === String(productData.category).toLowerCase()
      );

      if (!category) {
        throw new Error(`Category "${productData.category}" was not found.`);
      }

      const requestBody = {
        name: productData.name,
        description: productData.description || '',
        price: Number(productData.price),
        stock: Number(productData.stock),
        category_id: Number(category.id),
      };

      const response = await fetch(`${API_ENDPOINTS.products}/create`, {
        method: 'POST',
        headers: {
          ...getHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, 'Failed to create product')
        );
      }

      const data = await response.json();

      return {
        id: data.id,
        name: data.name || productData.name,
        category: data.category || category.name,
        price: Number(data.price ?? productData.price),
        stock: Number(data.stock ?? productData.stock),
        description: data.description || productData.description || '',
        details: productData.details || [],
        specs: productData.specs || [],
        image: productData.image || getProductPlaceholderSvg(
          data.name || productData.name,
          data.category || category.name
        ),
        rating: productData.rating ?? 4.8,
        reviewCount: productData.reviewCount ?? 0,
        isFeatured: productData.isFeatured ?? false,
        sku: productData.sku || `SKU-${data.id}`,
        createdAt: data.created_at || new Date().toISOString(),
      };
    },

    async updateProduct(id: string | number, updates: Partial<Product>): Promise<Product> {
      try {
        const res = await fetch(API_ENDPOINTS.productById(id), {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(updates),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      const idx = storedProducts.findIndex(p => String(p.id) === String(id));
      if (idx === -1) throw new Error(`Product #${id} does not exist`);

      const updated = { ...storedProducts[idx], ...updates };
      storedProducts[idx] = updated;
      savePersisted(PRODUCTS_KEY, storedProducts);
      return updated;
    },

    async deleteProduct(id: string | number): Promise<void> {
      try {
        await fetch(API_ENDPOINTS.productById(id), {
          method: 'DELETE',
          headers: getHeaders(),
        });
      } catch {
        // Fallback
      }

      storedProducts = storedProducts.filter(p => String(p.id) !== String(id));
      savePersisted(PRODUCTS_KEY, storedProducts);
    },

    // -------------------------------------------------------------
    // Categories
    // -------------------------------------------------------------
    async getCategories(): Promise<Category[]> {
      try {
        const response = await fetch(API_ENDPOINTS.categories, {
          method: 'GET',
          headers: getHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          const rawList: any[] = Array.isArray(data) ? data : (data.categories || []);
          if (rawList.length > 0) {
            return rawList.map((c: any) => ({
              id: c.id,
              name: c.name,
              slug: c.slug || c.name.toLowerCase().replace(/\s+/g, '-'),
              description: c.description || '',
              itemCount: typeof c.itemCount === 'number' ? c.itemCount : (typeof c.item_count === 'number' ? c.item_count : 0),
            }));
          }
        }
      } catch {
        // Fallback
      }
      return storedCategories;
    },

    async createCategory(cat: {
      name: string;
      description?: string;
    }): Promise<Category> {
      const response = await fetch(`${API_ENDPOINTS.categories}/create`, {
        method: 'POST',
        headers: {
          ...getHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: cat.name,
          description: cat.description || '',
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data || 'Failed to create category');
      }

      return {
        id: data.id,
        name: data.name,
        slug: data.name.toLowerCase().replace(/\s+/g, '-'),
        description: data.description || '',
        itemCount: 0,
      };
    },
    // -------------------------------------------------------------
    // Addresses Management
    // -------------------------------------------------------------
    async getAddresses(userId?: string | number): Promise<Address[]> {
      try {
        const res = await fetch(API_ENDPOINTS.addresses, {
          method: 'GET',
          headers: getHeaders(),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      if (userId) {
        return storedAddresses.filter(a => String(a.userId) === String(userId));
      }
      return storedAddresses;
    },

    async createAddress(addressData: Omit<Address, 'id'>): Promise<Address> {
      try {
        const res = await fetch(API_ENDPOINTS.addresses, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(addressData),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      if (addressData.isDefault) {
        storedAddresses = storedAddresses.map(a => ({ ...a, isDefault: false }));
      }

      const newAddr: Address = {
        ...addressData,
        id: `addr-${Date.now()}`,
      };

      storedAddresses = [newAddr, ...storedAddresses];
      savePersisted(ADDRESSES_KEY, storedAddresses);
      return newAddr;
    },

    async updateAddress(id: string, updates: Partial<Address>): Promise<Address> {
      if (updates.isDefault) {
        storedAddresses = storedAddresses.map(a => ({ ...a, isDefault: a.id === id }));
      }

      const idx = storedAddresses.findIndex(a => a.id === id);
      if (idx === -1) throw new Error('Address not found');

      const updated = { ...storedAddresses[idx], ...updates };
      storedAddresses[idx] = updated;
      savePersisted(ADDRESSES_KEY, storedAddresses);
      return updated;
    },

    async deleteAddress(id: string): Promise<void> {
      storedAddresses = storedAddresses.filter(a => a.id !== id);
      savePersisted(ADDRESSES_KEY, storedAddresses);
    },

    // -------------------------------------------------------------
    // Orders & Tracking Management
    // -------------------------------------------------------------
    async getOrders(userId?: string | number): Promise<Order[]> {
      try {
        const res = await fetch(API_ENDPOINTS.orders, {
          method: 'GET',
          headers: getHeaders(),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      if (userId) {
        return storedOrders.filter(o => String(o.userId) === String(userId));
      }
      return storedOrders;
    },

    async getOrderById(id: string): Promise<Order> {
      try {
        const res = await fetch(API_ENDPOINTS.orderById(id), {
          method: 'GET',
          headers: getHeaders(),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      const found = storedOrders.find(o => o.id === id || o.orderNumber === id);
      if (!found) throw new Error(`Order #${id} was not found.`);
      return found;
    },

    async createOrder(payload: {
      userId: string | number;
      userName: string;
      userEmail: string;
      items: { product: Product; quantity: number }[];
      shippingAddress: Address;
      paymentMethod: 'credit_card' | 'cash_on_delivery' | 'bank_transfer';
      notes?: string;
    }): Promise<Order> {
      try {
        const res = await fetch(API_ENDPOINTS.orders, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      const subtotal = payload.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      const shippingFee = subtotal >= 100 ? 0 : 15;
      const totalAmount = subtotal + shippingFee;

      const orderNumber = `SC-${Math.floor(10000 + Math.random() * 90000)}`;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        userId: payload.userId,
        userName: payload.userName,
        userEmail: payload.userEmail,
        items: payload.items.map((i, idx) => ({
          id: `ord-item-${Date.now()}-${idx}`,
          productId: i.product.id,
          productName: i.product.name,
          productPrice: i.product.price,
          productImage: i.product.image,
          quantity: i.quantity,
          totalPrice: i.product.price * i.quantity,
        })),
        shippingAddress: payload.shippingAddress,
        paymentMethod: payload.paymentMethod,
        subtotal,
        shippingFee,
        totalAmount,
        status: 'pending',
        trackingNumber: `TRK-${Math.floor(10000000 + Math.random() * 90000000)}-US`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        notes: payload.notes,
      };

      // Deduct stock from products
      payload.items.forEach(item => {
        const pIdx = storedProducts.findIndex(p => String(p.id) === String(item.product.id));
        if (pIdx !== -1) {
          storedProducts[pIdx].stock = Math.max(0, storedProducts[pIdx].stock - item.quantity);
        }
      });
      savePersisted(PRODUCTS_KEY, storedProducts);

      storedOrders = [newOrder, ...storedOrders];
      savePersisted(ORDERS_KEY, storedOrders);

      return newOrder;
    },

    async updateOrderStatus(orderId: string, status: OrderStatus, trackingNumber?: string): Promise<Order> {
      try {
        const res = await fetch(API_ENDPOINTS.adminUpdateOrder(orderId), {
          method: 'PATCH',
          headers: getHeaders(),
          body: JSON.stringify({ status, trackingNumber }),
        });
        if (res.ok) return await res.json();
      } catch {
        // Fallback
      }

      const idx = storedOrders.findIndex(o => o.id === orderId);
      if (idx === -1) throw new Error('Order not found');

      storedOrders[idx] = {
        ...storedOrders[idx],
        status,
        trackingNumber: trackingNumber || storedOrders[idx].trackingNumber,
        updatedAt: new Date().toISOString(),
      };
      savePersisted(ORDERS_KEY, storedOrders);
      return storedOrders[idx];
    },

    // -------------------------------------------------------------
    // Authentication & Session
    // -------------------------------------------------------------
    async login(payload: { email: string; password: string }): Promise<AuthResponse> {
      const response = await fetch(API_ENDPOINTS.login, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, 'Invalid email or password')
        );
      }

      const data = await response.json();

      const user: User = {
        ...data.user,
        role: data.user.role || 'customer',
      };

      const authResponse: AuthResponse = {
        token: data.token,
        user,
        message: data.message,
      };

      authStorage.setToken(authResponse.token);
      authStorage.setUser(authResponse.user);

      return authResponse;
    },

    async register(payload: {
      name: string;
      email: string;
      password: string;
      role?: 'customer' | 'admin';
    }): Promise<AuthResponse> {
      const response = await fetch(API_ENDPOINTS.register, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          password: payload.password,
        }),
      });

      if (!response.ok) {
        throw new Error(
          await getErrorMessage(response, 'Registration failed')
        );
      }

      const data = await response.json();

      const user: User = {
        ...data.user,
        role: data.user.role || 'customer',
      };

      const authResponse: AuthResponse = {
        token: data.token,
        user,
        message: data.message,
      };

      authStorage.setToken(authResponse.token);
      authStorage.setUser(authResponse.user);

      return authResponse;
    },

    async getCurrentUser(): Promise<User | null> {
      const token = authStorage.getToken();

      if (!token) {
        return null;
      }

      const response = await fetch(API_ENDPOINTS.me, {
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        authStorage.removeToken();
        authStorage.removeUser();
        return null;
      }

      const data = await response.json();

      const user: User = {
        ...data,
        role: data.role || 'customer',
      };

      authStorage.setUser(user);

      return user;
    },
    // -------------------------------------------------------------
    // Users Management (Go REST API: GET /api/users)
    // -------------------------------------------------------------
    async getUsers(): Promise<User[]> {
      try {
        const response = await fetch(API_ENDPOINTS.users, {
          method: 'GET',
          headers: getHeaders(),
        });
        if (response.ok) {
          const data = await response.json();
          const rawList: any[] = Array.isArray(data) ? data : (data.users || []);
          return rawList.map((u: any) => ({
            id: u.id,
            name: u.name || 'Registered User',
            email: u.email || '',
            role: u.role || (u.email && u.email.toLowerCase().includes('admin') ? 'admin' : 'customer'),
            created_at: u.created_at || u.CreatedAt || new Date().toISOString(),
          }));
        }
      } catch {
        // Offline fallback
      }

      return [
        {
          id: 1,
          name: 'Admin Director',
          email: 'admin@smartcart.internal',
          role: 'admin',
          created_at: new Date().toISOString(),
        },
        {
          id: 2,
          name: 'Alex Mercer',
          email: 'alex@domain.com',
          role: 'customer',
          created_at: new Date().toISOString(),
        },
      ];
    },

    logout(): void {
      authStorage.removeToken();
      authStorage.removeUser();
    }
  };
