import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Header() {
  const { itemCount } = useCart()
  const location = useLocation()

  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <header
      style={{
        backgroundColor: 'var(--color-midnight)',
        color: 'var(--color-sea-mist)',
        padding: '0 24px',
        height: 56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link
        to="/"
        style={{
          color: 'var(--color-primary)',
          fontWeight: 700,
          fontSize: '1.1rem',
          fontFamily: 'var(--font-heading)',
          textDecoration: 'none',
        }}
      >
        Take Ownership
      </Link>

      <nav style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {!isAdmin && (
          <>
            <Link
              to="/lookup"
              style={{ color: 'var(--color-sea-mist)', textDecoration: 'none', fontSize: '0.9rem' }}
            >
              Track order
            </Link>
            <Link
              to="/cart"
              style={{
                color: 'var(--color-sea-mist)',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>Cart</span>
              {itemCount > 0 && (
                <span
                  style={{
                    backgroundColor: 'var(--color-alert)',
                    color: '#fff',
                    borderRadius: '999px',
                    padding: '1px 7px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {itemCount}
                </span>
              )}
            </Link>
          </>
        )}
        {isAdmin ? (
          <Link to="/" style={{ color: 'var(--color-sea-mist)', textDecoration: 'none' }}>
            Store
          </Link>
        ) : (
          <Link to="/admin/products" style={{ color: 'var(--color-sea-mist)', textDecoration: 'none' }}>
            Admin
          </Link>
        )}
      </nav>
    </header>
  )
}
