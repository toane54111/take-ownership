import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api'
import type { Product } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import MoneyDisplay from '../components/MoneyDisplay'

const CATEGORIES = [
  { value: '', label: 'All categories' },
  { value: 'laptop', label: 'Laptop' },
  { value: 'dien-thoai', label: 'Phone' },
  { value: 'may-tinh-bang', label: 'Tablet' },
  { value: 'phu-kien', label: 'Accessory' },
]

const GRADES = [
  { value: '', label: 'All grades' },
  { value: 'A', label: 'A — Like new' },
  { value: 'B', label: 'B — Light wear' },
  { value: 'C', label: 'C — Visible wear' },
  { value: 'Parts', label: 'Parts — For parts' },
]

const SORTS = [
  { value: '', label: 'Default order' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'battery-desc', label: 'Battery: high to low' },
]

const API_BASE = 'http://localhost:8000'

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [grade, setGrade] = useState('')
  const [sort, setSort] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    getProducts({ search, category, grade })
      .then(setProducts)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [search, category, grade])

  const sorted = [...products].sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price
    if (sort === 'price-desc') return b.price - a.price
    if (sort === 'battery-desc') return (b.battery ?? -1) - (a.battery ?? -1)
    return 0
  })

  return (
    <main style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
      <h1 style={{ marginBottom: 20, fontSize: '1.5rem' }}>Refurbished devices</h1>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input
          data-testid="home-search"
          type="text"
          placeholder="Search by name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />
        <select
          data-testid="home-category-filter"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          style={inputStyle}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          data-testid="home-grade-filter"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          style={inputStyle}
        >
          {GRADES.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
        <select
          data-testid="home-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          style={inputStyle}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <p style={{ color: 'var(--color-alert)', marginBottom: 16 }}>
          Could not load products: {error}
        </p>
      )}
      {loading && <p style={{ color: 'var(--color-text-muted)' }}>Loading…</p>}

      {!loading && !error && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: 20,
          }}
        >
          {sorted.map((p) => (
            <Link
              key={p.id}
              to={`/products/${p.id}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <article
                style={{
                  backgroundColor: 'var(--color-surface)',
                  borderRadius: 12,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'box-shadow 0.2s',
                }}
                onMouseEnter={(e) => {
                  ;(e.currentTarget as HTMLElement).style.boxShadow =
                    '0 4px 16px rgba(7,59,76,0.12)'
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLElement).style.boxShadow = 'none'
                }}
              >
                <div style={{ position: 'relative' }}>
                  {p.image && (
                    <img
                      src={`${API_BASE}/${p.image}`}
                      alt={p.name}
                      style={{ width: '100%', height: 180, objectFit: 'cover' }}
                    />
                  )}
                  {p.stock === 0 && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundColor: 'rgba(7,59,76,0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '1rem',
                      }}
                    >
                      Sold out
                    </div>
                  )}
                </div>

                <div style={{ padding: '12px 14px 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <GradeBadge grade={p.grade} />
                    {p.battery !== null && <BatteryBar percent={p.battery} />}
                  </div>
                  <h2 style={{ fontSize: '0.95rem', fontWeight: 600 }}>{p.name}</h2>
                  <MoneyDisplay amount={p.price} style={{ marginTop: 'auto', fontWeight: 700, fontSize: '1rem' }} />
                </div>
              </article>
            </Link>
          ))}
          {sorted.length === 0 && (
            <p style={{ color: 'var(--color-text-muted)', gridColumn: '1/-1' }}>
              No products found.
            </p>
          )}
        </div>
      )}
    </main>
  )
}

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #c8d4d8',
  fontSize: '0.9rem',
  backgroundColor: 'var(--color-surface)',
  color: 'var(--color-text)',
  minWidth: 160,
}
