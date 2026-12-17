// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { Breadcrumbs } from '@/components/shop/Breadcrumbs'
import { Faq } from '@/components/shop/Faq'
import { PriceTag } from '@/components/shop/PriceTag'

afterEach(cleanup)

const text = (s: string | null) => s?.replace(/\s/g, ' ')

describe('PriceTag', () => {
  it('shows the price in VND', () => {
    const { container } = render(<PriceTag price={450000} />)
    expect(text(container.textContent)).toBe('450.000 ₫')
    expect(container.querySelector('s')).toBeNull()
  })

  it('shows the sale price and the struck-through original with screen reader labels', () => {
    const { container } = render(
      <PriceTag price={390000} compareAtPrice={450000} note="Giá theo mùa" />,
    )
    expect(text(container.textContent)).toBe(
      'Giá khuyến mãi: 390.000 ₫Giá gốc: 450.000 ₫Giá theo mùa',
    )
    expect(container.querySelector('s')).not.toBeNull()
  })
})

describe('Breadcrumbs', () => {
  it('links every item but the last, which is the current page', () => {
    render(
      <Breadcrumbs
        items={[
          { name: 'Trang chủ', path: '/' },
          { name: 'Hoa sinh nhật', path: '/hoa/hoa-sinh-nhat' },
          { name: 'Bó hồng', path: '/san-pham/bo-hong' },
        ]}
      />,
    )
    expect(screen.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/',
      '/hoa/hoa-sinh-nhat',
    ])
    expect(screen.getByText('Bó hồng').getAttribute('aria-current')).toBe('page')
  })
})

describe('Faq', () => {
  it('renders nothing without complete questions', () => {
    const { container } = render(<Faq items={[{ question: ' ', answer: 'x' }]} />)
    expect(container.innerHTML).toBe('')
  })

  it('renders each question as a details/summary pair', () => {
    const { container } = render(
      <Faq items={[{ question: 'Giao trong bao lâu?', answer: 'Khoảng 2 giờ.' }]} />,
    )
    expect(container.querySelectorAll('details')).toHaveLength(1)
    expect(screen.getByRole('heading', { name: 'Câu hỏi thường gặp' })).toBeTruthy()
  })
})
