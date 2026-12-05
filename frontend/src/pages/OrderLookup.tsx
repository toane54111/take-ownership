import { useState } from 'react'
import { lookupOrders } from '../api'
import type { Order } from '../api'
import MoneyDisplay from '../components/MoneyDisplay'

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

export default function OrderLookup() {
  const [phone, setPhone] = useState('')
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!phone.trim()) return
    setLoading(true)
    setError(null)
    try {
      const result = await lookupOrders(phone.trim())
      setOrders(result)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Lookup failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ padding: '24px', maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Order lookup</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
        Enter your phone number to see your orders.
      </p>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
        <input
          data-testid="lookup-phone"
          type="tel"
          placeholder="e.g. 0901234567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          style={{
            flex: 1, minWidth: 200, padding: '8px 14px', borderRadius: 8,
            border: '1px solid #c8d4d8', fontSize: '0.95rem',
            backgroundColor: 'var(--color-surface)', color: 'var(--color-text)',
          }}
        />
        <button
          data-testid="lookup-submit"
          type="submit"
          disabled={loading}
          style={{
            padding: '8px 24px', borderRadius: 8, border: 'none',
            backgroundColor: 'var(--color-primary)', color: 'var(--color-midnight)',
            fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

      {error && <p style={{ color: 'var(--color-alert)', marginBottom: 16 }}>{error}</p>}

      {orders !== null && orders.length === 0 && (
        <p style={{ color: 'var(--color-text-muted)' }}>No orders found for this phone number.</p>
      )}

      {orders && orders.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map((o) => (
            <div
              key={o.id}
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 12,
                padding: '16px 20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1rem' }}>
                  {o.order_code}
                </span>
                <span
                  style={{
                    padding: '2px 12px',
                    borderRadius: 999,
                    backgroundColor: STATUS_COLORS[o.status] ?? '#ccc',
                    color: o.status === 'Shipping' ? '#073B4C' : '#fff',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {o.status}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                <span>{o.created_at ? new Date(o.created_at).toLocaleDateString('vi-VN') : '—'}</span>
                <span style={{ fontWeight: 700, color: 'var(--color-text)' }}>
                  <MoneyDisplay amount={o.total} />
                </span>
              </div>
              {o.lines.length > 0 && (
                <ul style={{ marginTop: 10, paddingLeft: 16, fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                  {o.lines.map((l, i) => (
                    <li key={i}>{l.product_name} × {l.quantity}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
