/**
 * MONEY, NUMBERS AND DATES AS THE HOST SHOWS THEM, AND A CURRENCY'S OWN SYMBOL AND MINOR UNITS (2026-12-18).
 * =============================================================================================
 *
 * A host passes the formatters the rest of its pages use (`formatMoney`, `formatNumber`, `formatDate`), and the
 * document shows its amounts, numbers and dates with them. Without them, a `Currency` value shows the symbol of its
 * currency in the host's `locale` and the currency's minor units: `￥1,234,568` for a yen amount in `ja-JP`, where it
 * showed `JPY 1,234,567.60` until 2026-12-18.
 */
import React from 'react'
import { render } from '@testing-library/react'
import UIRender from '../main'

const data = { amount: 1234567.6, rate: 0.125, start: '2026-03-04' }

/** A document that shows `amount` with the renderer `renderLabel`, in `currencyCode`. */
const amountMeta = (renderLabel, currencyCode) => ({
    view: 'Col',
    ...currencyCode && { currencyCode },
    items: [{ view: 'Text', children: { name: 'amount' }, renderLabel }],
})

const shown = (meta, props = {}) => render(<UIRender meta={meta} data={data} initialValues={data} {...props}/>)
    .container.textContent

describe('a Currency value with no formatter of the host', () => {
    it('shows a yen amount with the symbol Japanese writes and no fraction', () => {
        expect(shown(amountMeta('Currency', 'JPY'), { locale: 'ja-JP' })).toBe('￥1,234,568')
    })

    it('shows the yen as English writes it where the locale is English, or none is given', () => {
        expect(shown(amountMeta('Currency', 'JPY'), { locale: 'en-US' })).toBe('¥1,234,568')
        expect(shown(amountMeta('Currency', 'JPY'))).toMatch(/^¥1.234.568$/)
    })

    it('shows the minor units of each currency, and the dollar, euro and pound as before', () => {
        expect(shown(amountMeta('Currency', 'KRW'), { locale: 'en-US' })).toBe('₩1,234,568')
        expect(shown(amountMeta('Currency', 'BHD'), { locale: 'en-US' })).toBe('BHD1,234,567.600')
        expect(shown(amountMeta('Currency', 'USD'), { locale: 'en-GB' })).toBe('$1,234,567.60')
        expect(shown(amountMeta('Currency', 'EUR'), { locale: 'de-DE' })).toBe('€1.234.567,60')
    })

    it('keeps the decimals and the symbol a meta gives', () => {
        expect(shown(amountMeta({ name: 'Currency', decimals: 2 }, 'JPY'), { locale: 'ja-JP' })).toBe('￥1,234,567.60')
        expect(shown(amountMeta({ name: 'Currency', symbol: '円' }, 'JPY'), { locale: 'ja-JP' })).toBe('円1,234,568')
    })

    it('shows a dollar, as it always has, for a document that names no currency', () => {
        expect(shown(amountMeta('Currency'), { locale: 'en-US' })).toBe('$1,234,567.60')
    })
})

describe('the formatters of the host', () => {
    it('formats a Currency value with `formatMoney`, handed the amount, its currency and the meta\'s decimals', () => {
        const calls = []
        const formatMoney = (amount, currency, options) => {
            calls.push([amount, currency, options])
            return `${currency} ${amount}`
        }
        expect(shown(amountMeta('Currency', 'JPY'), { formatMoney })).toBe('JPY 1234567.6')
        expect(calls[calls.length - 1]).toEqual([1234567.6, 'JPY', { decimals: undefined }])
        shown(amountMeta({ name: 'Currency', decimals: 0 }, 'JPY'), { formatMoney })
        expect(calls[calls.length - 1]).toEqual([1234567.6, 'JPY', { decimals: 0 }])
    })

    it('formats the number renderers with `formatNumber`, a percentage as its value times 100', () => {
        const formatNumber = (value, { decimals }) => `n(${value},${decimals})`
        expect(shown(amountMeta({ name: 'Float', decimals: 1 }), { formatNumber })).toBe('n(1234567.6,1)')
        const percentMeta = { view: 'Text', children: { name: 'rate' }, renderLabel: 'Percent' }
        expect(shown(percentMeta, { formatNumber })).toBe('n(12.5,undefined)%')
    })

    it('formats a Date value and an ISO date shown as text with `formatDate`', () => {
        const formatDate = value => `d(${value})`
        const dateMeta = { view: 'Text', children: { name: 'start' }, renderLabel: 'Date' }
        expect(shown(dateMeta, { formatDate })).toBe('d(2026-03-04)')
        expect(shown({ view: 'Text', name: 'start' }, { formatDate })).toBe('d(2026-03-04)')
    })

    it('shows the values again with a new formatter', () => {
        const meta = amountMeta('Currency', 'JPY')
        const view = render(<UIRender meta={meta} data={data} initialValues={data} formatMoney={() => 'first'}/>)
        expect(view.container.textContent).toBe('first')
        view.rerender(<UIRender meta={meta} data={data} initialValues={data} formatMoney={() => 'second'}/>)
        expect(view.container.textContent).toBe('second')
    })

    it('takes a formatter that is no function for none', () => {
        expect(shown(amountMeta('Currency', 'JPY'), { locale: 'ja-JP', formatMoney: 'yen' })).toBe('￥1,234,568')
    })
})
