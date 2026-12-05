import { Link, useNavigate } from 'react-router-dom'
import MoneyDisplay from '../components/MoneyDisplay'
import { useCart } from '../context/CartContext'

const SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 30000

const API_BASE = 'http://localhost:8000'

export default function Cart() {
  const { lines, updateQty, removeItem, subtotal } = useCart()
  const navigate = useNavigate()

  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  if (lines.length === 0) {
    return (
      <main style={mainStyle}>
        <h1 style={{ marginBottom: 20 }}>Cart</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>Your cart is empty.</p>
        <Link to="/" style={{ color: 'var(--color-info)' }}>Continue shopping</Link>
      </main>
    )
  }

  return (
    <main style={mainStyle}>
      <h1 style={{ marginBottom: 24 }}>Cart</h1>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 24 }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e0e8ea', textAlign: 'left' }}>
            <th style={thStyle}>Product</th>
            <th style={thStyle}>Price</th>
            <th style={thStyle}>Qty</th>
            <th style={thStyle}>Subtotal</th>
            <th style={thStyle}></th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.product.id} style={{ borderBottom: '1px solid #e8f0f2' }}>
              <td style={tdStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {line.product.image && (
                    <img
                      src={`${API_BASE}/${line.product.image}`}
                      alt={line.product.name}
                      style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6 }}
                    />
                  )}
                  <Link to={`/products/${line.product.id}`} style={{ color: 'var(--color-midnight)', fontWeight: 500 }}>
                    {line.product.name}
                  </Link>
                </div>
              </td>
              <td style={tdStyle}><MoneyDisplay amount={line.product.price} /></td>
              <td style={tdStyle}>
                <input
                  type="number"
                  min={1}
                  max={line.product.stock}
                  value={line.qty}
                  onChange={(e) => updateQty(line.product.id, Number(e.target.value))}
                  style={{ width: 60, padding: '4px 8px', borderRadius: 6, border: '1px solid #c8d4d8' }}
                />
              </td>
              <td style={tdStyle}><MoneyDisplay amount={line.product.price * line.qty} /></td>
              <td style={tdStyle}>
                <button
                  onClick={() => removeItem(line.product.id)}
                  style={{ background: 'none', border: 'none', color: 'var(--color-alert)', cursor: 'pointer', fontSize: '0.85rem' }}
                >
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div style={{ maxWidth: 320, marginLeft: 'auto' }}>
        <div style={rowStyle}>
          <span>Subtotal</span>
          <MoneyDisplay amount={subtotal} />
        </div>
        <div style={rowStyle}>
          <span>Shipping</span>
          {shipping === 0 ? (
            <span style={{ color: 'var(--color-primary-dark)', fontWeight: 600 }}>Free</span>
          ) : (
            <MoneyDisplay amount={shipping} />
          )}
        </div>
        <div style={{ ...rowStyle, fontWeight: 700, fontSize: '1.1rem', borderTop: '2px solid #e0e8ea', paddingTop: 10, marginTop: 4 }}>
          <span>Total</span>
          <MoneyDisplay amount={total} />
        </div>

        <button
          onClick={() => navigate('/checkout')}
          style={{
            marginTop: 16,
            width: '100%',
            padding: '12px',
            borderRadius: 8,
            border: 'none',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-midnight)',
            fontWeight: 700,
            fontSize: '1rem',
            cursor: 'pointer',
          }}
        >
          Checkout
        </button>
      </div>
    </main>
  )
}

const mainStyle: React.CSSProperties = { padding: '24px', maxWidth: 900, margin: '0 auto' }
const thStyle: React.CSSProperties = { padding: '8px 12px', fontWeight: 600 }
const tdStyle: React.CSSProperties = { padding: '12px' }
const rowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', padding: '6px 0' }
