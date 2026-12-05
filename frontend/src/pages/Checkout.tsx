import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createOrder } from '../api'
import MoneyDisplay from '../components/MoneyDisplay'
import { useCart } from '../context/CartContext'

const SHIPPING_THRESHOLD = 500000
const SHIPPING_FEE = 30000

function validatePhone(phone: string): boolean {
  return /^0\d{9}$/.test(phone)
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

interface FormErrors {
  name?: string
  phone?: string
  email?: string
  address?: string
}

export default function Checkout() {
  const { lines, subtotal, clearCart } = useCart()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const total = subtotal + shipping

  function validate(): FormErrors {
    const e: FormErrors = {}
    if (!name.trim()) e.name = 'Name is required.'
    if (!phone.trim()) e.phone = 'Phone is required.'
    else if (!validatePhone(phone)) e.phone = 'Phone must be 10 digits starting with 0.'
    if (!email.trim()) e.email = 'Email is required.'
    else if (!validateEmail(email)) e.email = 'Enter a valid email address.'
    if (!address.trim()) e.address = 'Address is required.'
    return e
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSubmitting(true)
    setServerError(null)
    try {
      const result = await createOrder({
        customer_name: name,
        customer_phone: phone,
        customer_email: email,
        customer_address: address,
        lines: lines.map((l) => ({ product_id: l.product.id, quantity: l.qty })),
      })
      clearCart()
      navigate('/confirmation', { state: { code: result.order_code, total: result.total } })
    } catch (err: unknown) {
      setServerError(err instanceof Error ? err.message : 'Order failed.')
    } finally {
      setSubmitting(false)
    }
  }

  if (lines.length === 0) {
    return (
      <main style={mainStyle}>
        <p>Your cart is empty. <a href="/">Go back to the store.</a></p>
      </main>
    )
  }

  return (
    <main style={mainStyle}>
      <h1 style={{ marginBottom: 24 }}>Checkout</h1>

      <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <form onSubmit={handleSubmit} noValidate style={{ flex: 1, minWidth: 280 }}>
          <Field label="Name" error={errors.name}>
            <input
              data-testid="checkout-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle(!!errors.name)}
            />
          </Field>
          <Field label="Phone" error={errors.phone}>
            <input
              data-testid="checkout-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={inputStyle(!!errors.phone)}
            />
          </Field>
          <Field label="Email" error={errors.email}>
            <input
              data-testid="checkout-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle(!!errors.email)}
            />
          </Field>
          <Field label="Address" error={errors.address}>
            <textarea
              data-testid="checkout-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              style={{ ...inputStyle(!!errors.address), resize: 'vertical' }}
            />
          </Field>

          {serverError && (
            <p style={{ color: 'var(--color-alert)', marginBottom: 12, fontSize: '0.9rem' }}>{serverError}</p>
          )}

          <button
            data-testid="checkout-submit"
            type="submit"
            disabled={submitting}
            style={{
              padding: '12px 32px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-midnight)',
              fontWeight: 700,
              fontSize: '1rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1,
            }}
          >
            {submitting ? 'Placing order…' : 'Place order'}
          </button>
        </form>

        {/* Order summary */}
        <div style={{ width: 280, backgroundColor: 'var(--color-surface)', borderRadius: 12, padding: 20 }}>
          <h2 style={{ fontSize: '1rem', marginBottom: 16 }}>Order summary</h2>
          {lines.map((l) => (
            <div key={l.product.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: 8 }}>
              <span>{l.product.name} × {l.qty}</span>
              <MoneyDisplay amount={l.product.price * l.qty} />
            </div>
          ))}
          <div style={{ borderTop: '1px solid #e0e8ea', marginTop: 12, paddingTop: 12 }}>
            <div style={rowStyle}>
              <span>Subtotal</span>
              <MoneyDisplay amount={subtotal} />
            </div>
            <div style={rowStyle}>
              <span>Shipping</span>
              {shipping === 0 ? <span>Free</span> : <MoneyDisplay amount={shipping} />}
            </div>
            <div style={{ ...rowStyle, fontWeight: 700, marginTop: 4 }}>
              <span>Total</span>
              <MoneyDisplay amount={total} />
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: 'block', fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }}>{label}</label>
      {children}
      {error && <p style={{ color: 'var(--color-alert)', fontSize: '0.8rem', marginTop: 4 }}>{error}</p>}
    </div>
  )
}

const mainStyle: React.CSSProperties = { padding: '24px', maxWidth: 900, margin: '0 auto' }
const rowStyle: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', padding: '4px 0' }

function inputStyle(hasError: boolean): React.CSSProperties {
  return {
    width: '100%',
    padding: '8px 12px',
    borderRadius: 8,
    border: `1px solid ${hasError ? 'var(--color-alert)' : '#c8d4d8'}`,
    fontSize: '0.95rem',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-text)',
  }
}
