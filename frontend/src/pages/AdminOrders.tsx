import { useEffect, useState } from 'react'
import { getAdminOverview, getOrders, updateOrderStatus } from '../api'
import type { AdminOverview, Order } from '../api'
import MoneyDisplay from '../components/MoneyDisplay'

const STATUS_COLORS: Record<string, string> = {
  New: '#118AB2',
  Shipping: '#FFC145',
  Completed: '#06D6A0',
  Cancelled: '#EF476F',
}

const ALL_STATUSES = ['New', 'Shipping', 'Completed', 'Cancelled']

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<Set<number>>(new Set())

  function reload() {
    setLoading(true)
    Promise.all([getOrders(), getAdminOverview()])
      .then(([o, ov]) => { setOrders(o); setOverview(ov) })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(reload, [])

  function toggleExpand(id: number) {
    setExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleStatusChange(orderId: number, newStatus: string) {
    await updateOrderStatus(orderId, newStatus)
    reload()
  }

  return (
    <main style={{ padding: '24px', maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20 }}>Orders</h1>

      {/* Admin overview summary */}
      {overview && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 28, flexWrap: 'wrap' }}>
          <SummaryCard label="Revenue" value={<MoneyDisplay amount={overview.revenue} />} color="var(--color-primary)" />
          <SummaryCard label="Total orders" value={String(overview.order_count)} color="var(--color-info)" />
          <div style={{ ...cardBase, flex: 2, minWidth: 240 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>
              Low stock (≤ 3)
            </span>
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {overview.low_stock.length === 0
                ? <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>All good</span>
                : overview.low_stock.map((p) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                    <span>{p.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: p.stock === 0 ? 'var(--color-alert)' : 'var(--color-secondary-dark)', fontWeight: 700 }}>
                      {p.stock === 0 ? 'Sold out' : `${p.stock} left`}
                    </span>
                  </div>
                ))
              }
            </div>
          </div>
        </div>
      )}

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: 'var(--color-alert)' }}>Could not load orders: {error}</p>}

      {!loading && !error && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e8ea', textAlign: 'left' }}>
                {['', 'Order code', 'Customer', 'Phone', 'Total', 'Status', 'Date'].map((h) => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ ...tdStyle, color: 'var(--color-text-muted)' }}>No orders yet.</td>
                </tr>
              )}
              {orders.map((o) => (
                <>
                  <tr key={o.id} style={{ borderBottom: expanded.has(o.id) ? 'none' : '1px solid #e8f0f2' }}>
                    <td style={tdStyle}>
                      <button
                        onClick={() => toggleExpand(o.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--color-info)' }}
                        title={expanded.has(o.id) ? 'Hide lines' : 'Show lines'}
                      >
                        {expanded.has(o.id) ? '▾' : '▸'}
                      </button>
                    </td>
                    <td style={tdStyle}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{o.order_code}</span>
                    </td>
                    <td style={tdStyle}>{o.customer_name}</td>
                    <td style={tdStyle}>{o.customer_phone}</td>
                    <td style={tdStyle}><MoneyDisplay amount={o.total} /></td>
                    <td style={tdStyle}>
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: 6,
                          border: `1.5px solid ${STATUS_COLORS[o.status] ?? '#ccc'}`,
                          backgroundColor: 'transparent',
                          color: 'var(--color-text)',
                          fontWeight: 600,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                        }}
                      >
                        {ALL_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
                      {o.created_at ? new Date(o.created_at).toLocaleDateString('vi-VN') : '—'}
                    </td>
                  </tr>
                  {expanded.has(o.id) && (
                    <tr key={`${o.id}-lines`} style={{ borderBottom: '1px solid #e8f0f2', backgroundColor: 'var(--color-bg)' }}>
                      <td />
                      <td colSpan={6} style={{ padding: '8px 12px 14px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                          <thead>
                            <tr style={{ color: 'var(--color-text-muted)' }}>
                              <th style={{ textAlign: 'left', padding: '2px 8px', fontWeight: 600 }}>Product</th>
                              <th style={{ textAlign: 'right', padding: '2px 8px', fontWeight: 600 }}>Unit price</th>
                              <th style={{ textAlign: 'right', padding: '2px 8px', fontWeight: 600 }}>Qty</th>
                              <th style={{ textAlign: 'right', padding: '2px 8px', fontWeight: 600 }}>Line total</th>
                            </tr>
                          </thead>
                          <tbody>
                            {o.lines.map((l, i) => (
                              <tr key={i}>
                                <td style={{ padding: '3px 8px' }}>{l.product_name}</td>
                                <td style={{ padding: '3px 8px', textAlign: 'right' }}><MoneyDisplay amount={l.unit_price} /></td>
                                <td style={{ padding: '3px 8px', textAlign: 'right' }}>{l.quantity}</td>
                                <td style={{ padding: '3px 8px', textAlign: 'right' }}><MoneyDisplay amount={l.unit_price * l.quantity} /></td>
                              </tr>
                            ))}
                            <tr style={{ borderTop: '1px solid #e0e8ea', fontWeight: 700 }}>
                              <td colSpan={3} style={{ padding: '4px 8px', textAlign: 'right' }}>Shipping</td>
                              <td style={{ padding: '4px 8px', textAlign: 'right' }}>
                                {o.shipping_fee === 0 ? 'Free' : <MoneyDisplay amount={o.shipping_fee} />}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

function SummaryCard({ label, value, color }: { label: string; value: React.ReactNode; color: string }) {
  return (
    <div style={{ ...cardBase, flex: 1, minWidth: 160 }}>
      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>{label}</span>
      <div style={{ marginTop: 6, fontSize: '1.3rem', fontWeight: 700, color }}>{value}</div>
    </div>
  )
}

const cardBase: React.CSSProperties = {
  backgroundColor: 'var(--color-surface)',
  borderRadius: 12,
  padding: '16px 20px',
}

const thStyle: React.CSSProperties = { padding: '8px 12px', fontWeight: 600 }
const tdStyle: React.CSSProperties = { padding: '12px' }
