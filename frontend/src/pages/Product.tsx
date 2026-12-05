import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getProduct } from '../api'
import type { Product as ProductType } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import MoneyDisplay from '../components/MoneyDisplay'
import { useCart } from '../context/CartContext'

const API_BASE = 'http://localhost:8000'

const GRADE_MEANING: Record<string, string> = {
  A: 'Like new — no visible wear',
  B: 'Light wear — minor scratches only',
  C: 'Visible wear — scratches or dents visible',
  Parts: 'For parts — not fully functional',
}

export default function Product() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState<ProductType | null>(null)
  const [qty, setQty] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProduct(id)
      .then((p) => {
        setProduct(p)
        setQty(p.stock > 0 ? 1 : 0)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <main style={mainStyle}><p>Loading…</p></main>
  if (error || !product) return <main style={mainStyle}><p style={{ color: 'var(--color-alert)' }}>Product not found.</p></main>

  const soldOut = product.stock === 0
  const overStock = qty > product.stock

  function handleAddToCart() {
    if (!product || soldOut || overStock) return
    addToCart(product, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
    navigate('/cart')
  }

  return (
    <main style={mainStyle}>
      <button
        onClick={() => navigate(-1)}
        style={{ background: 'none', border: 'none', color: 'var(--color-info)', marginBottom: 20, fontSize: '0.9rem', padding: 0 }}
      >
        ← Back
      </button>

      <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap' }}>
        {product.image && (
          <img
            src={`${API_BASE}/${product.image}`}
            alt={product.name}
            style={{ width: 320, height: 320, objectFit: 'cover', borderRadius: 12, flexShrink: 0 }}
          />
        )}

        <div style={{ flex: 1, minWidth: 260 }}>
          <h1 style={{ fontSize: '1.4rem', marginBottom: 12 }}>{product.name}</h1>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 12 }}>
            <GradeBadge grade={product.grade} />
            <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
              {GRADE_MEANING[product.grade]}
            </span>
          </div>

          {product.battery !== null && (
            <div style={{ marginBottom: 12 }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginRight: 8 }}>Battery:</span>
              <BatteryBar percent={product.battery} />
            </div>
          )}

          <MoneyDisplay amount={product.price} style={{ fontSize: '1.4rem', fontWeight: 700, display: 'block', marginBottom: 12 }} />

          <p style={{ marginBottom: 16, color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            {soldOut ? (
              <span style={{ color: 'var(--color-alert)', fontWeight: 600 }}>Sold out</span>
            ) : (
              <span>{product.stock} in stock</span>
            )}
          </p>

          <p style={{ marginBottom: 20, lineHeight: 1.7 }}>{product.description}</p>

          {!soldOut && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <label htmlFor="qty" style={{ fontSize: '0.9rem' }}>Qty:</label>
              <input
                id="qty"
                data-testid="product-qty-input"
                type="number"
                min={1}
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
                style={{
                  width: 64,
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid #c8d4d8',
                  fontSize: '1rem',
                }}
              />
              {overStock && (
                <span style={{ color: 'var(--color-alert)', fontSize: '0.85rem' }}>
                  Max {product.stock}
                </span>
              )}
            </div>
          )}

          <button
            data-testid="product-add-to-cart"
            onClick={handleAddToCart}
            disabled={soldOut || overStock || qty < 1}
            style={{
              padding: '10px 28px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: soldOut || overStock ? '#c8d4d8' : 'var(--color-primary)',
              color: soldOut || overStock ? '#7a9099' : 'var(--color-midnight)',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: soldOut || overStock ? 'not-allowed' : 'pointer',
            }}
          >
            {added ? 'Added!' : soldOut ? 'Sold out' : 'Add to cart'}
          </button>
        </div>
      </div>
    </main>
  )
}

const mainStyle: React.CSSProperties = {
  padding: '24px',
  maxWidth: 900,
  margin: '0 auto',
}
