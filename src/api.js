const resolveApiBase = () => {
  if (import.meta.env?.VITE_API_URL) {
    return String(import.meta.env.VITE_API_URL).replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const { hostname, port } = window.location;
    // When served from unified server on port 3000 or hosted preview domain, use same-origin /api
    if (
      port === '3000' ||
      (hostname !== 'localhost' && hostname !== '127.0.0.1')
    ) {
      return '/api';
    }
  }
  return 'http://localhost:3000/api';
};

export const API_BASE = resolveApiBase();

async function request(path, { method = 'GET', body, adminKey } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (adminKey) {
    headers['x-admin-key'] = adminKey;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || (data && data.success === false)) {
    const message =
      (data && data.error) || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

export async function fetchProducts({ category = '', district = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (district && district !== 'all') params.set('district', district);
  if (search && search.trim()) params.set('search', search.trim());
  const qs = params.toString();
  const data = await request(`/products${qs ? `?${qs}` : ''}`);
  return data.products || [];
}

export async function fetchProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

export async function fetchFarmers() {
  const data = await request('/farmers');
  return data.farmers || [];
}

export async function fetchFarmerById(id) {
  return request(`/farmers/${encodeURIComponent(id)}`);
}

export async function registerFarmer(payload) {
  return request('/farmers', { method: 'POST', body: payload });
}

export async function createOrder(payload) {
  return request('/orders', { method: 'POST', body: payload });
}

export async function lookupOrder(orderId, phone) {
  const params = new URLSearchParams({
    orderId: String(orderId || '').trim(),
    phone: String(phone || '').trim(),
  });
  return request(`/orders/lookup?${params.toString()}`);
}

export async function updateProduct(id, updates, adminKey) {
  return request(`/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: updates,
    adminKey,
  });
}

export async function deleteProduct(id, adminKey) {
  return request(`/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    adminKey,
  });
}

export async function fetchAdminStatus() {
  return request('/admin/status');
}

export async function claimAdminKey(adminKey) {
  return request('/admin/claim', {
    method: 'POST',
    body: { adminKey },
  });
}

export async function fetchExpiringProducts(adminKey) {
  const data = await request('/admin/expiring', { adminKey });
  return data.products || [];
}

export async function runCleanup(adminKey) {
  return request('/admin/run-cleanup', { method: 'POST', adminKey });
}
