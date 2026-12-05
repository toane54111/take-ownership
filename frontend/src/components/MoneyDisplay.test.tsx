import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import MoneyDisplay, { formatVND } from './MoneyDisplay'

describe('formatVND', () => {
  it('formats 190000 as "190.000 ₫"', () => {
    expect(formatVND(190000)).toBe('190.000 ₫')
  })
  it('formats 14900000 as "14.900.000 ₫"', () => {
    expect(formatVND(14900000)).toBe('14.900.000 ₫')
  })
  it('formats 0 as "0 ₫"', () => {
    expect(formatVND(0)).toBe('0 ₫')
  })
  it('formats 500000 as "500.000 ₫"', () => {
    expect(formatVND(500000)).toBe('500.000 ₫')
  })
})

describe('MoneyDisplay component', () => {
  it('renders formatted VND', () => {
    render(<MoneyDisplay amount={190000} />)
    expect(screen.getByText('190.000 ₫')).toBeInTheDocument()
  })
})
