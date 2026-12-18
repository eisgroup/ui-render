/**
 * THE SYMBOL AND THE MINOR UNITS OF A CURRENCY (2026-12-18).
 * =============================================================================================
 *
 * A `Currency` renderer shows the symbol of its amount's currency in the host's `locale`, and as many fraction digits
 * as the currency has minor units (`../number`). Until 2026-12-18 it knew three symbols, `$`, `€` and `£`, printed any
 * other code as itself, and showed 2 fraction digits for every currency: `JPY 1,234.00` for a yen amount.
 */
import { currencyFractionDigits, currencySymbol } from '../number'

/** The symbol `Intl` writes for `code` in `locale`: the runtime's own data, so the test does not hardcode it. */
const intlSymbol = (code, locale) => new Intl.NumberFormat(locale, { style: 'currency', currency: code }).formatToParts(0)
    .find(({ type }) => type === 'currency').value

describe('currencySymbol', () => {
    it.each([['USD', '$'], ['EUR', '€'], ['GBP', '£']])('keeps the symbol %s always had, in any locale', (code, symbol) => {
        expect(currencySymbol(code)).toBe(symbol)
        expect(currencySymbol(code, 'en-GB')).toBe(symbol)
        expect(currencySymbol(code, 'de-DE')).toBe(symbol)
        expect(currencySymbol(code, 'ja-JP')).toBe(symbol)
    })

    it('writes the yen as Intl writes it in the locale: full width in Japanese', () => {
        expect(currencySymbol('JPY', 'ja-JP')).toBe(intlSymbol('JPY', 'ja-JP'))
        expect(currencySymbol('JPY', 'ja-JP')).toBe('￥')
        expect(currencySymbol('JPY', 'en-US')).toBe('¥')
    })

    it('reads a symbol in English where the host gives no locale', () => {
        expect(currencySymbol('JPY')).toBe('¥')
        expect(currencySymbol('CAD')).toBe('CA$')
    })

    it('shows a code Intl cannot read as itself, and nothing for no code', () => {
        expect(currencySymbol('US')).toBe('US')
        expect(currencySymbol('$')).toBe('$')
        expect(currencySymbol('')).toBeUndefined()
        expect(currencySymbol(undefined)).toBeUndefined()
        expect(currencySymbol(null)).toBeUndefined()
    })
})

describe('currencyFractionDigits', () => {
    it.each([['USD', 2], ['EUR', 2], ['JPY', 0], ['KRW', 0], ['BHD', 3]])('is the minor units of %s', (code, digits) => {
        expect(currencyFractionDigits(code)).toBe(digits)
    })

    it('is none for no code, or one Intl cannot read', () => {
        expect(currencyFractionDigits('US')).toBeUndefined()
        expect(currencyFractionDigits(undefined)).toBeUndefined()
        expect(currencyFractionDigits('')).toBeUndefined()
    })
})
