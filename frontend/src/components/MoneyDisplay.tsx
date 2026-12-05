interface MoneyDisplayProps {
  amount: number
  className?: string
  style?: React.CSSProperties
}

/**
 * Formats an integer VND amount as "190.000 ₫"
 */
export function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN').replace(/,/g, '.') + ' ₫'
}

export default function MoneyDisplay({ amount, className, style }: MoneyDisplayProps) {
  return (
    <span
      className={className}
      style={{ fontFamily: 'var(--font-mono)', ...style }}
    >
      {formatVND(amount)}
    </span>
  )
}
