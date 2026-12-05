import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import GradeBadge from './GradeBadge'

describe('GradeBadge', () => {
  it('renders grade A', () => {
    render(<GradeBadge grade="A" />)
    const badge = screen.getByText('A')
    expect(badge).toBeInTheDocument()
    expect(badge).toHaveAttribute('data-grade', 'A')
  })
  it('renders grade B', () => {
    render(<GradeBadge grade="B" />)
    expect(screen.getByText('B')).toBeInTheDocument()
  })
  it('renders grade C', () => {
    render(<GradeBadge grade="C" />)
    expect(screen.getByText('C')).toBeInTheDocument()
  })
  it('renders grade Parts', () => {
    render(<GradeBadge grade="Parts" />)
    expect(screen.getByText('Parts')).toBeInTheDocument()
  })
  it('shows full label when showLabel=true', () => {
    render(<GradeBadge grade="A" showLabel />)
    expect(screen.getByText('A — Like new')).toBeInTheDocument()
  })
})
