import { useLocation, useNavigate } from 'react-router-dom'
import MoneyDisplay from '../components/MoneyDisplay'

interface ConfirmationState {
  code: string
  total: number
}

export default function Confirmation() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as ConfirmationState | null

  if (!state?.code) {
    return (
      <main style={mainStyle}>
        <p>No order found. <a href="/">Go back to the store.</a></p>
      </main>
    )
  }

  return (
    <main style={mainStyle}>
      <div
        style={{
          backgroundColor: 'var(--color-surface)',
          borderRadius: 16,
          padding: '40px 32px',
          maxWidth: 480,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>✓</div>
        <h1 style={{ marginBottom: 8, fontSize: '1.4rem' }}>Order placed!</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 24 }}>
          We'll prepare your devices. No online payment needed.
        </p>
        <div style={{ backgroundColor: 'var(--color-bg)', borderRadius: 10, padding: '16px 20px', marginBottom: 24 }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 4 }}>Order code</p>
          <p
            data-testid="confirmation-code"
            style={{ fontFamily: 'var(--font-mono)', fontSize: '1.2rem', fontWeight: 700, letterSpacing: 2 }}
          >
            {state.code}
          </p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, fontSize: '1rem' }}>
          <span>Total paid</span>
          <MoneyDisplay amount={state.total} style={{ fontWeight: 700 }} />
        </div>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '10px 28px',
            borderRadius: 8,
            border: 'none',
            backgroundColor: 'var(--color-primary)',
            color: 'var(--color-midnight)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Back to store
        </button>
      </div>
    </main>
  )
}

const mainStyle: React.CSSProperties = {
  padding: '24px',
  display: 'flex',
  justifyContent: 'center',
}
