import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import BatteryBar from './BatteryBar'

describe('BatteryBar', () => {
  it('shows the percentage number', () => {
    render(<BatteryBar percent={92} />)
    expect(screen.getByText('92%')).toBeInTheDocument()
  })
  it('renders a progressbar with correct aria value', () => {
    render(<BatteryBar percent={75} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '75')
  })
  it('clamps values above 100', () => {
    render(<BatteryBar percent={150} />)
    expect(screen.getByText('100%')).toBeInTheDocument()
  })
  it('clamps values below 0', () => {
    render(<BatteryBar percent={-10} />)
    expect(screen.getByText('0%')).toBeInTheDocument()
  })
})
