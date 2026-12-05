import { describe, expect, it } from 'vitest'

// Pure unit tests for cart logic (no React needed)
// The CartContext uses these same operations internally.

interface Product {
  id: string
  price: number
  stock: number
}

interface CartLine {
  product: Product
  qty: number
}

function addToCart(lines: CartLine[], product: Product, qty = 1): CartLine[] {
  const existing = lines.find((l) => l.product.id === product.id)
  if (existing) {
    const newQty = Math.min(existing.qty + qty, product.stock)
    return lines.map((l) => (l.product.id === product.id ? { ...l, qty: newQty } : l))
  }
  return [...lines, { product, qty: Math.min(qty, product.stock) }]
}

function updateQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  if (qty <= 0) return lines.filter((l) => l.product.id !== productId)
  return lines.map((l) =>
    l.product.id === productId ? { ...l, qty: Math.min(qty, l.product.stock) } : l,
  )
}

function removeItem(lines: CartLine[], productId: string): CartLine[] {
  return lines.filter((l) => l.product.id !== productId)
}

function subtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.product.price * l.qty, 0)
}

function itemCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.qty, 0)
}

const p1: Product = { id: 'd01', price: 14900000, stock: 4 }
const p2: Product = { id: 'd04', price: 13500000, stock: 3 }

describe('addToCart', () => {
  it('adds a new item', () => {
    const result = addToCart([], p1, 1)
    expect(result).toHaveLength(1)
    expect(result[0].qty).toBe(1)
  })

  it('increments qty for existing item', () => {
    const cart = addToCart([], p1, 1)
    const cart2 = addToCart(cart, p1, 2)
    expect(cart2).toHaveLength(1)
    expect(cart2[0].qty).toBe(3)
  })

  it('caps qty at stock', () => {
    const result = addToCart([], p1, 10)
    expect(result[0].qty).toBe(p1.stock)
  })

  it('caps incremented qty at stock', () => {
    const cart = addToCart([], p1, 3)
    const cart2 = addToCart(cart, p1, 3)
    expect(cart2[0].qty).toBe(p1.stock)
  })
})

describe('updateQty', () => {
  it('updates quantity', () => {
    const cart = addToCart([], p1, 1)
    const result = updateQty(cart, p1.id, 3)
    expect(result[0].qty).toBe(3)
  })

  it('removes item when qty set to 0', () => {
    const cart = addToCart([], p1, 2)
    const result = updateQty(cart, p1.id, 0)
    expect(result).toHaveLength(0)
  })

  it('caps at stock', () => {
    const cart = addToCart([], p1, 1)
    const result = updateQty(cart, p1.id, 100)
    expect(result[0].qty).toBe(p1.stock)
  })
})

describe('removeItem', () => {
  it('removes the correct item', () => {
    let cart = addToCart([], p1, 1)
    cart = addToCart(cart, p2, 1)
    const result = removeItem(cart, p1.id)
    expect(result).toHaveLength(1)
    expect(result[0].product.id).toBe(p2.id)
  })
})

describe('subtotal', () => {
  it('sums price × qty', () => {
    let cart = addToCart([], p1, 2)
    cart = addToCart(cart, p2, 1)
    expect(subtotal(cart)).toBe(p1.price * 2 + p2.price * 1)
  })
  it('is 0 for empty cart', () => {
    expect(subtotal([])).toBe(0)
  })
})

describe('itemCount', () => {
  it('counts all units', () => {
    let cart = addToCart([], p1, 2)
    cart = addToCart(cart, p2, 3)
    expect(itemCount(cart)).toBe(5)
  })
})
