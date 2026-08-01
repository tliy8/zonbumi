export interface LunarProduct {
  id: string;
  variant_id: number;
  name: string;
  sku: string;
  price: number; // in cents
  formattedPrice: string;
  description: string;
  imageUrl: string;
  images: string[];
}

const API_BASE = 'http://localhost:8000/api';

export async function fetchLiveProducts(): Promise<LunarProduct[]> {
  try {
    const res = await fetch(`${API_BASE}/products`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      if (json.data && json.data.length > 0) {
        return json.data.map((p: any) => ({
          id: p.id,
          variant_id: p.variant_id,
          name: p.title,
          sku: p.slug,
          price: p.price * 100, // assuming backend returns decimal
          formattedPrice: `${p.currency === 'USD' ? '$' : p.currency} ${p.price}`,
          description: p.desc,
          imageUrl: (p.img || 'https://placehold.co/600x400/e9c176/412d00?text=' + encodeURIComponent(p.title)).replace('http://127.0.0.1:8000', '').replace('http://localhost:8000', ''),
          images: (p.images || []).map((img: string) => img.replace('http://127.0.0.1:8000', '').replace('http://localhost:8000', ''))
        }));
      }
    }
  } catch (error) {
    console.error("Failed to fetch from Lunar API, falling back to mock data.", error);
  }
  
  // Fallback data
  return [
    {
      id: '1',
      variant_id: 1,
      sku: 'product-1',
      name: 'Premium LVL Timber Beam',
      price: 15000,
      formattedPrice: '$150.00',
      description: 'High strength Laminated Veneer Lumber (LVL) ideal for structural applications.',
      imageUrl: 'https://placehold.co/600x400/e9c176/412d00?text=LVL+Beam',
      images: ['https://placehold.co/600x400/e9c176/412d00?text=LVL+Beam']
    },
    {
      id: '2',
      variant_id: 2,
      sku: 'product-2',
      name: 'Heavy Duty Solid Wood Pallet',
      price: 4500,
      formattedPrice: '$45.00',
      description: 'Industrial grade solid wood pallet designed for heavy loads and export.',
      imageUrl: 'https://placehold.co/600x400/e9c176/412d00?text=Solid+Pallet',
      images: ['https://placehold.co/600x400/e9c176/412d00?text=Solid+Pallet']
    },
    {
      id: '3',
      variant_id: 3,
      sku: 'product-3',
      name: 'Precision Finger Joint',
      price: 1250,
      formattedPrice: '$12.50',
      description: 'Flawlessly engineered finger joint timber for seamless construction.',
      imageUrl: 'https://placehold.co/600x400/e9c176/412d00?text=Finger+Joint',
      images: ['https://placehold.co/600x400/e9c176/412d00?text=Finger+Joint']
    }
  ];
}

export async function fetchProductBySku(sku: string): Promise<LunarProduct | null> {
  const products = await fetchLiveProducts();
  const product = products.find((p) => p.sku.toLowerCase() === sku.toLowerCase());
  return product || null;
}

// -----------------------------------------------------------------------------
// Auth & Cart API Helpers
// -----------------------------------------------------------------------------

export async function fetchWithAuth(url: string, token: string | null, options: RequestInit = {}) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...options.headers,
  } as any;

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });
}
