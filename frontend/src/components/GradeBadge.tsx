export type Grade = 'A' | 'B' | 'C' | 'Parts'

const GRADE_CONFIG: Record<Grade, { label: string; bg: string; text: string }> = {
  A: { label: 'A — Like new', bg: '#06D6A0', text: '#073B4C' },
  B: { label: 'B — Light wear', bg: '#FFC145', text: '#073B4C' },
  C: { label: 'C — Visible wear', bg: '#F78C6B', text: '#073B4C' },
  Parts: { label: 'Parts — For parts', bg: '#EF476F', text: '#ffffff' },
}

interface GradeBadgeProps {
  grade: Grade
  showLabel?: boolean
  className?: string
}

export default function GradeBadge({ grade, showLabel = false, className }: GradeBadgeProps) {
  const config = GRADE_CONFIG[grade] ?? GRADE_CONFIG['C']
  return (
    <span
      className={className}
      data-grade={grade}
      style={{
        display: 'inline-block',
        padding: '2px 8px',
        borderRadius: '999px',
        backgroundColor: config.bg,
        color: config.text,
        fontWeight: 600,
        fontSize: '0.78rem',
        fontFamily: 'var(--font-heading)',
        whiteSpace: 'nowrap',
      }}
    >
      {showLabel ? config.label : grade}
    </span>
  )
}
