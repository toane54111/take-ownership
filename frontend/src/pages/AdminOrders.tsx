import { useEffect, useState } from 'react'
import { getOrders } from '../api'
import type { Order } from '../api'
import MoneyDisplay from '../components/MoneyDisplay'

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <main style={{ padding: '24px', maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 24 }}>Orders</h1>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: 'var(--color-alert)' }}>Could not load orders: {error}</p>}

      {!loading && !error && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e8ea', textAlign: 'left' }}>
                {['Order code', 'Customer', 'Phone', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ ...tdStyle, color: 'var(--color-text-muted)' }}>
                    No orders yet.
                  </td>
                </tr>
              )}
              {orders.map((o) => (
                <tr key={o.id} style={{ borderBottom: '1px solid #e8f0f2' }}>
                  <td style={tdStyle}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{o.order_code}</span>
                  </td>
                  <td style={tdStyle}>{o.customer_name}</td>
                  <td style={tdStyle}>{o.customer_phone}</td>
                  <td style={tdStyle}><MoneyDisplay amount={o.total} /></td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '2px 10px',
                        borderRadius: 999,
                        backgroundColor: STATUS_COLORS[o.status] ?? '#ccc',
                        color: o.status === 'Shipping' ? '#073B4C' : '#fff',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                      }}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                    {new Date(o.created_at).toLocaleDateString('vi-VN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

const thStyle: React.CSSProperties = { padding: '8px 12px', fontWeight: 600 }
const tdStyle: React.CSSProperties = { padding: '12px' }
