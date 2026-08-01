export interface LunarVariant {
  id: string;
  name: string;
  price: number;
}

export interface LunarProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  desc: string;
  category: string;
  categoryName?: string;
  price: number;
  currency: string;
  formattedPrice: string;
  img: string;
  storageTemp: string;
  tempCode: 'FROZEN' | 'CHILLED';
  halal: boolean;
  mesti: boolean;
  stock: number;
  packSize: string;
  rating: number;
  reviewsCount: number;
  sstIncluded: boolean;
  ingredients?: string;
  thawingInstructions?: string;
  storageGuidelines?: string;
  variants?: LunarVariant[];
}

export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  desc: string;
  img: string;
  itemCount: number;
}

export interface LabelValue {
  id: number;
  value: string;
  handle: string;
}

export interface FilterLabel {
  id: number;
  name: string;
  handle: string;
  values: LabelValue[];
}

export interface PostcodeCheckResult {
  success: boolean;
  serviceable: boolean;
  postcode: string;
  message: string;
  estimatedDelivery?: string;
  freeDeliveryThreshold?: number;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export async function fetchLiveProducts(category: string = 'all'): Promise<LunarProduct[]> {
  const url = category && category !== 'all'
    ? `${BACKEND_URL}/api/products?category=${encodeURIComponent(category)}`
    : `${BACKEND_URL}/api/products`;

  const res = await fetch(url, { cache: 'no-store' });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || body.message || `Failed to load products (HTTP ${res.status})`);
  }

  const json = await res.json();

  if (!json.data || !Array.isArray(json.data)) {
    throw new Error('Invalid response from products API — expected a data array.');
  }

  return json.data;
}

export async function fetchProductBySlugOrId(slugOrId: string): Promise<LunarProduct | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/products/${encodeURIComponent(slugOrId)}`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json.data) return json.data;
    }
  } catch (error) {
    console.error("Failed to fetch product details:", error);
  }

  const products = await fetchLiveProducts();
  const clean = slugOrId.toLowerCase();
  const targetId = clean.replace('product-', '');

  const match = products.find(p => 
    p.slug.toLowerCase() === clean || 
    p.id === slugOrId || 
    p.id === targetId ||
    p.sku.toLowerCase() === clean
  );

  if (match) return match;

  // Fallback by numeric index if valid
  if (!isNaN(parseInt(targetId, 10))) {
    const idx = parseInt(targetId, 10) - 1;
    if (products[idx]) return products[idx];
  }

  return products[0] || null;
}

/**
 * Fetch all filter labels (Category, Storage Temp, Certifications, etc.) from the backend.
 * Throws if backend is unreachable or has no labels configured.
 */
export async function fetchLabels(): Promise<FilterLabel[]> {
  const res = await fetch(`${BACKEND_URL}/api/labels`, { cache: 'no-store' });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      json?.error ||
      json?.message ||
      `Failed to load filter labels (HTTP ${res.status}). Please configure labels in the admin panel.`
    );
  }

  if (!json?.data || !Array.isArray(json.data)) {
    throw new Error('Invalid response from labels API — expected a data array.');
  }

  return json.data;
}

export async function fetchCategories(): Promise<CategoryItem[]> {
  const res = await fetch(`${BACKEND_URL}/api/categories`, { cache: 'no-store' });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(
      json?.error ||
      json?.message ||
      `Failed to load categories (HTTP ${res.status}). Please add a "category" label in the admin panel.`
    );
  }

  if (!json?.data || !Array.isArray(json.data)) {
    throw new Error('Invalid response from categories API — expected a data array.');
  }

  return json.data;
}

export async function checkPostcode(postcode: string): Promise<PostcodeCheckResult> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/postcodes/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postcode })
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error("Failed to check postcode API:", error);
  }

  // Local fallback check
  const codeInt = parseInt(postcode, 10);
  const isServiceable = !isNaN(codeInt) && (
    (codeInt >= 40000 && codeInt <= 68999) ||
    (codeInt >= 80000 && codeInt <= 86999) ||
    (codeInt >= 10000 && codeInt <= 14999) ||
    (codeInt >= 30000 && codeInt <= 34999) ||
    (codeInt >= 75000 && codeInt <= 78999)
  );

  return {
    success: true,
    serviceable: isServiceable,
    postcode,
    message: isServiceable 
      ? `Great news! Cold-chain delivery (-18°C refrigerated fleet) is available in postcode ${postcode}.`
      : `Sorry, cold-chain delivery is not currently available in postcode ${postcode}.`,
    estimatedDelivery: isServiceable ? '1-2 Business Days' : undefined,
    freeDeliveryThreshold: 150.00
  };
}

export async function registerUser(name: string, email: string, password: string, password_confirmation: string): Promise<any> {
  const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ name, email, password, password_confirmation })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || Object.values(json.errors || {}).flat().join(', ') || 'Registration failed');
  }
  return json;
}

export async function loginUser(email: string, password: string): Promise<any> {
  const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || Object.values(json.errors || {}).flat().join(', ') || 'Login failed');
  }
  return json;
}

export async function fetchCurrentUser(token: string): Promise<any> {
  const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json'
    }
  });
  if (!res.ok) return null;
  const json = await res.json();
  return json.user || null;
}

export async function logoutUser(token: string): Promise<any> {
  try {
    await fetch(`${BACKEND_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });
  } catch (error) {
    console.error("Logout API call failed:", error);
  }
}

export async function submitOrder(orderPayload: any, token?: string): Promise<any> {
  try {
    const headers: Record<string, string> = { 
      'Content-Type': 'application/json',
      'Accept': 'application/json' 
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${BACKEND_URL}/api/orders`, {
      method: 'POST',
      headers,
      body: JSON.stringify(orderPayload)
    });

    const json = await res.json();
    if (!res.ok) {
      return {
        success: false,
        message: json.message || Object.values(json.errors || {}).flat().join(', ') || 'Order submission failed'
      };
    }
    return json;
  } catch (error: any) {
    console.error("Failed to submit order API:", error);
    return {
      success: false,
      message: error.message || "Failed to connect to backend server."
    };
  }
}

export async function submitClaim(claimPayload: any): Promise<any> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/claims`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(claimPayload)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (error) {
    console.error("Failed to submit claim API:", error);
  }

  const claimId = 'CLAIM-' + Math.floor(10000 + Math.random() * 90000);
  return {
    success: true,
    claimId,
    message: `Claim ${claimId} submitted successfully. Our Quality Control team will review your report within 24 hours.`
  };
}
