
import type {
  Category,
  Order,
  Product,
  ProductType,
  WebsiteSettings,
} from '../types';

export const API =
  import.meta.env.VITE_API_URL ||
  'http://localhost:8080/api';

type Auth = {
  user: string;
  password: string;
};

async function request<T>(
  url: string,
  options?: RequestInit,
  auth?: Auth
): Promise<T> {
  const headers = new Headers(options?.headers);

  headers.set('Content-Type', 'application/json');

  if (auth) {
    headers.set(
      'Authorization',
      'Basic ' + btoa(`${auth.user}:${auth.password}`)
    );
  }

  const res = await fetch(API + url, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const message = await res.text();
    throw new Error(message || `Request failed: ${res.status}`);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json();
}

export const api = {
  products: (params = '') =>
    request<Product[]>(`/products${params}`),

  categories: () =>
    request<Category[]>('/categories'),

  types: (category: string) =>
    request<ProductType[]>(
      `/product-types?category=${encodeURIComponent(category)}`
    ),

  product: (id: string) =>
    request<Product>(`/products/${id}`),

  placeOrder: (order: Order) =>
    request<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),

  track: (orderNumber: string) =>
    request<Order>(
      `/orders/${encodeURIComponent(orderNumber)}`
    ),

  websiteSettings: () =>
    request<WebsiteSettings>('/website/settings'),

  admin: {
    products: (auth: Auth) =>
      request<Product[]>('/admin/products', undefined, auth),

    create: (product: Partial<Product>, auth: Auth) =>
      request<Product>(
        '/admin/products',
        {
          method: 'POST',
          body: JSON.stringify(product),
        },
        auth
      ),

    update: (
      id: string,
      product: Partial<Product>,
      auth: Auth
    ) =>
      request<Product>(
        `/admin/products/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(product),
        },
        auth
      ),

    remove: (id: string, auth: Auth) =>
      request<void>(
        `/admin/products/${id}`,
        { method: 'DELETE' },
        auth
      ),

    categories: (auth: Auth) =>
      request<Category[]>(
        '/admin/categories',
        undefined,
        auth
      ),

    createCategory: (
      category: Partial<Category>,
      auth: Auth
    ) =>
      request<Category>(
        '/admin/categories',
        {
          method: 'POST',
          body: JSON.stringify(category),
        },
        auth
      ),

    updateCategory: (
      id: string,
      category: Partial<Category>,
      auth: Auth
    ) =>
      request<Category>(
        `/admin/categories/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(category),
        },
        auth
      ),

    removeCategory: (id: string, auth: Auth) =>
      request<void>(
        `/admin/categories/${id}`,
        { method: 'DELETE' },
        auth
      ),

    types: (auth: Auth) =>
      request<ProductType[]>(
        '/admin/product-types',
        undefined,
        auth
      ),

    createType: (
      type: Partial<ProductType>,
      auth: Auth
    ) =>
      request<ProductType>(
        '/admin/product-types',
        {
          method: 'POST',
          body: JSON.stringify(type),
        },
        auth
      ),

    updateType: (
      id: string,
      type: Partial<ProductType>,
      auth: Auth
    ) =>
      request<ProductType>(
        `/admin/product-types/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify(type),
        },
        auth
      ),

    removeType: (id: string, auth: Auth) =>
      request<void>(
        `/admin/product-types/${id}`,
        { method: 'DELETE' },
        auth
      ),

    orders: (auth: Auth) =>
      request<Order[]>('/admin/orders', undefined, auth),

    updateOrderStatus: (
      id: string,
      status: string,
      auth: Auth
    ) =>
      request<Order>(
        `/admin/orders/${id}/status?value=${encodeURIComponent(status)}`,
        { method: 'PUT' },
        auth
      ),

    updateWebsiteSettings: (
      settings: Partial<WebsiteSettings>,
      auth: Auth
    ) =>
      request<WebsiteSettings>(
        '/website/settings',
        {
          method: 'PUT',
          body: JSON.stringify(settings),
        },
        auth
      ),
  },

  uploadImage: async (
    file: File,
    auth: Auth
  ): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const headers = new Headers();
    headers.set(
      'Authorization',
      'Basic ' + btoa(`${auth.user}:${auth.password}`)
    );

    const res = await fetch(`${API}/uploads/image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!res.ok) {
      const message = await res.text();
      throw new Error(message || `Image upload failed: ${res.status}`);
    }

    return res.json();
  },

  uploadMedia: async (
    file: File,
    auth: Auth
  ): Promise<{ url: string; filename: string }> => {
    const formData = new FormData();
    formData.append('file', file);

    const headers = new Headers();
    headers.set(
      'Authorization',
      'Basic ' + btoa(`${auth.user}:${auth.password}`)
    );

    const res = await fetch(`${API}/uploads/image`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!res.ok) {
      const message = await res.text();
      throw new Error(message || `Media upload failed: ${res.status}`);
    }

    return res.json();
  },
};
