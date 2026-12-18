import { createContext, useContext } from 'react';

/**
 * Default configuration, and the shape of the context: `AppProvider` seeds its state
 * with it, and `ConfigOverride` falls back to it when a renderer is mounted outside any
 * provider.
 *
 * @Note: the callback is named `setConfig` because that is the name the provider actually
 * exposes (`AppProvider`). It was declared here as `updateConfig` while the provider
 * supplied `setConfig`, so anything trusting this declaration called a function that did
 * not exist (UPGRADE-PLAN §2.6-2).
 */
/** What the meta asks of a number a host formats. */
export type NumberFormatOptions = { decimals?: number }
/** A host's formatter of a money amount: its value, its currency code if any, and what the meta asks. */
export type FormatMoney = (amount: number, currency: string | undefined, options: NumberFormatOptions) => string
/** A host's formatter of a number. */
export type FormatNumber = (value: number, options: NumberFormatOptions) => string
/** A host's formatter of a date shown as text. */
export type FormatDate = (value: unknown) => string

/** The formatting a document renders with, and the call that changes it. */
export type ConfigState = {
    dateFormat: string
    currency: string
    language: string
    /** The language tag numbers are shown in (`de-DE`). None by default: the renderers use the runtime's. */
    locale?: string
    /** A host's formatter of the money amounts the `Currency` renderer shows. None by default: the widget's own. */
    formatMoney?: FormatMoney
    /** A host's formatter of the numbers the number renderers show. None by default: the widget's own. */
    formatNumber?: FormatNumber
    /** A host's formatter of a date shown as text. None by default: `dateFormat`. */
    formatDate?: FormatDate
    setConfig: (config: Partial<Omit<ConfigState, 'setConfig'>>) => void
}

export const initialConfigState: ConfigState = {
    dateFormat: 'MM-DD-YYYY',
    currency: 'USD',
    language: 'en',
    setConfig: () => {},
}

// No default value: outside a provider the context is `undefined`, which `ConfigOverride` falls back from.
export const ConfigContext = createContext<ConfigState | undefined>(undefined);

/** The `locale` a host configured for numbers, or `undefined` for the runtime's, outside a provider too. */
export const useNumberLocale = (): string | undefined => {
    const config = useContext(ConfigContext)
    return config && config.locale
}

/** The formatters a host gave for the values the widget shows, none outside a provider. */
export type ValueFormatters = Pick<ConfigState, 'formatMoney' | 'formatNumber' | 'formatDate'>

const NO_FORMATTERS: ValueFormatters = Object.freeze({})

/** The formatters a host configured (`formatMoney`, `formatNumber`, `formatDate`), each `undefined` without one. */
export const useValueFormatters = (): ValueFormatters => {
    const config = useContext(ConfigContext)
    return config || NO_FORMATTERS
}
