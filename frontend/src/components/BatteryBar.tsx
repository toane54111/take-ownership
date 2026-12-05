interface BatteryBarProps {
  percent: number
  className?: string
}

function barColor(percent: number): string {
  if (percent >= 80) return '#06D6A0'
  if (percent >= 50) return '#FFC145'
  return '#EF476F'
}

export default function BatteryBar({ percent, className }: BatteryBarProps) {
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <div className={className} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Battery ${clamped}%`}
        style={{
          width: 80,
          height: 10,
          borderRadius: 5,
          backgroundColor: '#e0e0e0',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped}%`,
            height: '100%',
            backgroundColor: barColor(clamped),
            transition: 'width 0.3s',
          }}
        />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
        {clamped}%
      </span>
    </div>
  )
}
