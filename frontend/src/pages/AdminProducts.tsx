import { useEffect, useRef, useState } from 'react'
import { createProduct, deleteProduct, getProducts, updateProduct } from '../api'
import type { Product } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import MoneyDisplay from '../components/MoneyDisplay'

type Grade = 'A' | 'B' | 'C' | 'Parts'

const CATEGORIES = ['laptop', 'dien-thoai', 'may-tinh-bang', 'phu-kien']
const GRADES: Grade[] = ['A', 'B', 'C', 'Parts']

const AVAILABLE_IMAGES = [
  'images/macbook-air-m1.jpg',
  'images/thinkpad-t14.jpg',
  'images/dell-xps-13.jpg',
  'images/iphone-13-pro.jpg',
  'images/pixel-6.jpg',
  'images/fairphone-4.jpg',
  'images/ipad-9th-generation.jpg',
  'images/galaxy-tab-s8-ultra.jpg',
  'images/usb-c-charger-20w.jpg',
  'images/airpods-pro.jpg',
]

interface FormData {
  name: string
  category: string
  grade: Grade
  battery: string
  price: string
  stock: string
  description: string
  image: string
}

const emptyForm: FormData = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: '',
  price: '',
  stock: '',
  description: '',
  image: '',
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [form, setForm] = useState<FormData>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<Product | null>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)

  function loadProducts() {
    setLoading(true)
    getProducts()
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadProducts() }, [])

  function openAdd() {
    setEditProduct(null)
    setForm(emptyForm)
    setError(null)
    setShowModal(true)
    setTimeout(() => firstInputRef.current?.focus(), 50)
  }

  function openEdit(p: Product) {
    setEditProduct(p)
    setForm({
      name: p.name,
      category: p.category,
      grade: p.grade,
      battery: p.battery !== null ? String(p.battery) : '',
      price: String(p.price),
      stock: String(p.stock),
      description: p.description,
      image: p.image ?? '',
    })
    setError(null)
    setShowModal(true)
    setTimeout(() => firstInputRef.current?.focus(), 50)
  }

  function set(field: keyof FormData, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload: Partial<Product> = {
        name: form.name,
        category: form.category,
        grade: form.grade,
        battery: form.battery === '' ? null : Number(form.battery),
        price: Number(form.price),
        stock: Number(form.stock),
        description: form.description,
        image: form.image || null,
      }
      if (editProduct) {
        await updateProduct(editProduct.id, payload)
      } else {
        await createProduct(payload)
      }
      setShowModal(false)
      loadProducts()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main style={{ padding: '24px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1>Products</h1>
        <button onClick={openAdd} style={btnPrimary}>Add product</button>
      </div>

      {loading && <p>Loading…</p>}
      {!loading && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e0e8ea', textAlign: 'left' }}>
                {['Name', 'Category', 'Grade', 'Battery', 'Price', 'Stock', ''].map((h) => (
                  <th key={h} style={thStyle}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #e8f0f2' }}>
                  <td style={tdStyle}>{p.name}</td>
                  <td style={tdStyle}>{p.category}</td>
                  <td style={tdStyle}><GradeBadge grade={p.grade} /></td>
                  <td style={tdStyle}>
                    {p.battery !== null ? <BatteryBar percent={p.battery} /> : '—'}
                  </td>
                  <td style={tdStyle}><MoneyDisplay amount={p.price} /></td>
                  <td style={tdStyle}>{p.stock}</td>
                  <td style={tdStyle}>
                    <button onClick={() => openEdit(p)} style={btnSecondary}>Edit</button>
                    {' '}
                    <button
                      onClick={() => setConfirmDelete(p)}
                      style={{ ...btnSecondary, color: 'var(--color-alert)', borderColor: 'var(--color-alert)' }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div style={overlay} onClick={() => setShowModal(false)}>
          <div style={modal} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 20 }}>{editProduct ? 'Edit product' : 'Add product'}</h2>
            <form onSubmit={handleSave}>
              <div style={grid2}>
                <FormField label="Name">
                  <input ref={firstInputRef} required value={form.name} onChange={(e) => set('name', e.target.value)} style={inp} />
                </FormField>
                <FormField label="Category">
                  <select value={form.category} onChange={(e) => set('category', e.target.value)} style={inp}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </FormField>
                <FormField label="Grade">
                  <select value={form.grade} onChange={(e) => set('grade', e.target.value as Grade)} style={inp}>
                    {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </FormField>
                <FormField label="Battery % (blank for accessories)">
                  <input type="number" min={0} max={100} value={form.battery} onChange={(e) => set('battery', e.target.value)} style={inp} />
                </FormField>
                <FormField label="Price (VND)">
                  <input required type="number" min={0} value={form.price} onChange={(e) => set('price', e.target.value)} style={inp} />
                </FormField>
                <FormField label="Stock">
                  <input required type="number" min={0} value={form.stock} onChange={(e) => set('stock', e.target.value)} style={inp} />
                </FormField>
              </div>
              <FormField label="Description">
                <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} style={{ ...inp, resize: 'vertical' }} />
              </FormField>
              <FormField label="Image (from seed/images/, optional)">
                <select value={form.image} onChange={(e) => set('image', e.target.value)} style={inp}>
                  <option value="">— No image —</option>
                  {AVAILABLE_IMAGES.map((img) => <option key={img} value={img}>{img}</option>)}
                </select>
              </FormField>

              {error && <p style={{ color: 'var(--color-alert)', fontSize: '0.85rem', marginBottom: 12 }}>{error}</p>}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)} style={btnSecondary}>Cancel</button>
                <button type="submit" disabled={saving} style={btnPrimary}>{saving ? 'Saving…' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete confirmation */}
      {confirmDelete && (
        <div style={overlay} onClick={() => setConfirmDelete(null)}>
          <div style={{ ...modal, maxWidth: 400, textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: 12, fontSize: '1.1rem' }}>Delete product?</h2>
            <p style={{ marginBottom: 20, color: 'var(--color-text-muted)' }}>
              <strong>{confirmDelete.name}</strong> will be permanently deleted.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button onClick={() => setConfirmDelete(null)} style={btnSecondary}>Cancel</button>
              <button
                onClick={async () => {
                  await deleteProduct(confirmDelete.id)
                  setConfirmDelete(null)
                  loadProducts()
                }}
                style={{ ...btnPrimary, backgroundColor: 'var(--color-alert)', color: '#fff' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>{label}</label>
      {children}
    </div>
  )
}

const thStyle: React.CSSProperties = { padding: '8px 12px', fontWeight: 600 }
const tdStyle: React.CSSProperties = { padding: '12px' }
const inp: React.CSSProperties = {
  width: '100%', padding: '7px 10px', borderRadius: 7,
  border: '1px solid #c8d4d8', fontSize: '0.9rem',
  backgroundColor: 'var(--color-bg)', color: 'var(--color-text)',
}
const btnPrimary: React.CSSProperties = {
  padding: '8px 20px', borderRadius: 8, border: 'none',
  backgroundColor: 'var(--color-primary)', color: 'var(--color-midnight)',
  fontWeight: 700, cursor: 'pointer',
}
const btnSecondary: React.CSSProperties = {
  padding: '7px 16px', borderRadius: 8,
  border: '1px solid #c8d4d8', backgroundColor: 'transparent',
  color: 'var(--color-text)', cursor: 'pointer', fontSize: '0.9rem',
}
const overlay: React.CSSProperties = {
  position: 'fixed', inset: 0, backgroundColor: 'rgba(7,59,76,0.4)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
}
const modal: React.CSSProperties = {
  backgroundColor: 'var(--color-surface)', borderRadius: 16, padding: '28px 32px',
  width: '90%', maxWidth: 640, maxHeight: '90vh', overflowY: 'auto',
}
const grid2: React.CSSProperties = {
  display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px',
}
