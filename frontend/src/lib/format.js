import { BRAND } from './brand'

// Every price on the site goes through here, so the currency is changed in one place
// (BRAND.currency in brand.js). Non-breaking space keeps "MK" attached to the number.
export function formatPrice(value) {
  return `${BRAND.currency.symbol}\u00A0${Number(value).toLocaleString('en-US')}`
}
