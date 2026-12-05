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
        {isAdmin ? (
          <>
            <Link to="/admin/products" style={navLink}>Products</Link>
            <Link to="/admin/orders" style={navLink}>Orders & Overview</Link>
            <Link to="/" style={navLink}>Store</Link>
          </>
        ) : (
          <>
            <Link to="/lookup" style={navLink}>Track order</Link>
            <Link
              to="/cart"
              style={{ ...navLink, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <span>Cart</span>
              <span
                style={{
                  backgroundColor: itemCount > 0 ? 'var(--color-alert)' : 'rgba(255,255,255,0.2)',
                  color: '#fff',
                  borderRadius: '999px',
                  padding: '1px 7px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                  minWidth: 20,
                  textAlign: 'center',
                }}
              >
                {itemCount}
              </span>
            </Link>
            <Link to="/admin/products" style={navLink}>Admin</Link>
          </>
        )}
      </nav>
    </header>
  )
}

const navLink: React.CSSProperties = {
  color: 'var(--color-sea-mist)',
  textDecoration: 'none',
}
