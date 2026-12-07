/**
 * Sends push notifications through Expo's push service. Uses the
 * platform's built-in fetch (Node 18+) — no extra HTTP client needed.
 *
 * Intentionally quiet about failures: a push notification is a
 * courtesy, not a critical path. If Expo's service is down or a
 * token has gone stale, we log it and move on — this must never be
 * allowed to block or fail the device update it's attached to.
 */
const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send'
const MAX_BATCH_SIZE = 100 // Expo's own per-request limit

/**
 * @param {string[]} tokens - Expo push tokens (e.g. "ExponentPushToken[...]")
 * @param {{ title: string, body: string, data?: object }} notification
 */
export async function sendPushNotifications(tokens, { title, body, data = {} }) {
  const validTokens = [...new Set(tokens)].filter(
    (t) => typeof t === 'string' && t.startsWith('ExponentPushToken')
  )
  if (!validTokens.length) return

  const messages = validTokens.map((to) => ({ to, title, body, data, sound: 'default' }))

  for (let i = 0; i < messages.length; i += MAX_BATCH_SIZE) {
    const batch = messages.slice(i, i + MAX_BATCH_SIZE)
    try {
      const res = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(batch),
      })
      if (!res.ok) {
        console.error('[Push] Expo push service returned', res.status, await res.text())
      }
    } catch (err) {
      console.error('[Push] Failed to send batch:', err.message)
    }
  }
}
