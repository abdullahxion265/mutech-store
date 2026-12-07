import { BRAND } from './brand'
import { formatPrice } from './format'

const WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_NUMBER || BRAND.whatsapp.number

export function whatsappLinkForDevice(device) {
  const message = [
    `Hi, I'm interested in this item on ${BRAND.name}:`,
    `${device.name} — ${formatPrice(device.price)} (${device.condition})`,
    `Location: ${device.location}`,
    `Is it still available?`,
  ].join('\n')

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function whatsappLinkForCart(items) {
  const lines = items.map((i) => `- ${i.name} x${i.qty} — ${formatPrice(i.price * i.qty)}`)
  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)

  const message = [
    `Hi, I'd like to enquire about these items from ${BRAND.name}:`,
    ...lines,
    `Total: ${formatPrice(total)}`,
    `Please let me know availability and next steps.`,
  ].join('\n')

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function whatsappLinkGeneral(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}
