export type CartItem = { id: string; title: string; qty: number };

const STORAGE_KEY = 'cart';
const CHANGE_EVENT = 'cart:change';

function normalize(value: unknown): CartItem | null {
  if (typeof value !== 'object' || value === null) return null;
  const item = value as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.title !== 'string') return null;
  const qty = typeof item.qty === 'number' && item.qty > 0 ? Math.floor(item.qty) : 1;
  return { id: item.id, title: item.title, qty };
}

function readItems(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalize).filter((item): item is CartItem => item !== null);
  } catch {
    return [];
  }
}

function writeItems(items: CartItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    return;
  }
}

function totalQty(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.qty, 0);
}

function emitChange(count: number): void {
  window.dispatchEvent(new CustomEvent<number>(CHANGE_EVENT, { detail: count }));
}

export function getCart(): CartItem[] {
  return readItems();
}

export function getCartCount(): number {
  return totalQty(readItems());
}

export function addToCart(item: { id: string; title: string }): number {
  const items = readItems();
  const existing = items.find((entry) => entry.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    items.push({ id: item.id, title: item.title, qty: 1 });
  }
  writeItems(items);
  const count = totalQty(items);
  emitChange(count);
  return count;
}

export function removeFromCart(id: string): number {
  const items = readItems().filter((item) => item.id !== id);
  writeItems(items);
  const count = totalQty(items);
  emitChange(count);
  return count;
}

export function changeQty(id: string, delta: number): number {
  const items = readItems()
    .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
    .filter((item) => item.qty > 0);
  writeItems(items);
  const count = totalQty(items);
  emitChange(count);
  return count;
}

export function onCartChange(handler: (count: number) => void): void {
  window.addEventListener(CHANGE_EVENT, (event) => {
    handler((event as CustomEvent<number>).detail);
  });
}
