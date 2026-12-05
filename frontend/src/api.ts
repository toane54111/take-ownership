const BASE_URL = 'http://localhost:8000'

export interface Product {
  id: string
  name: string
  category: string
  grade: 'A' | 'B' | 'C' | 'Parts'
  battery: number | null
  price: number
  stock: number
  description: string
  image: string | null
}

export interface OrderLine {
  product_id: string
  product_name: string
  quantity: number
  unit_price: number
}

export interface Order {
  id: number
  order_code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  shipping_fee: number
  total: number
  status: 'New' | 'Shipping' | 'Completed' | 'Cancelled'
  created_at: string
  lines: OrderLine[]
}

export interface CreateOrderPayload {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  lines: { product_id: string; quantity: number }[]
}

export interface CreateOrderResponse {
  order_code: string
  total: number
  shipping_fee: number
}

export interface ProductFilters {
  search?: string
  category?: string
  grade?: string
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail ?? res.statusText)
  }
  return res.json()
}

export function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = new URLSearchParams()
  if (filters.search) params.set('search', filters.search)
  if (filters.category) params.set('category', filters.category)
  if (filters.grade) params.set('grade', filters.grade)
  const qs = params.toString()
  return request<Product[]>(`/products${qs ? `?${qs}` : ''}`)
}

export function getProduct(id: string): Promise<Product> {
  return request<Product>(`/products/${id}`)
}

export function createOrder(payload: CreateOrderPayload): Promise<CreateOrderResponse> {
  return request<CreateOrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getOrders(): Promise<Order[]> {
  return request<Order[]>('/orders')
}

export function createProduct(data: Partial<Product>): Promise<Product> {
  return request<Product>('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateProduct(id: string, data: Partial<Product>): Promise<Product> {
  return request<Product>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteProduct(id: string): Promise<void> {
  return request<void>(`/products/${id}`, { method: 'DELETE' })
}

export function updateOrderStatus(id: number, status: string): Promise<Order> {
  return request<Order>(`/orders/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export interface AdminOverview {
  revenue: number
  order_count: number
  low_stock: { id: string; name: string; category: string; stock: number; price: number }[]
}

export function getAdminOverview(): Promise<AdminOverview> {
  return request<AdminOverview>('/orders/overview/summary')
}

export function lookupOrders(phone: string): Promise<Order[]> {
  return request<Order[]>(`/orders?phone=${encodeURIComponent(phone)}`)
}
