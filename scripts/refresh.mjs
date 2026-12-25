import { site } from '../src/theme/publish.ts'

// Shikimori compiles @imports into saved styles. Refresh only changed, already
// published Nagi files, using the official form for theme authors.
const form = 'https://shikimori.io/tests/reset_styles_cache'
export async function refresh(files, send = fetch) {
  const pending = new Set(files.map((file) => site + file))
  for (const url of pending) {
    try {
      const response = await send(form, { redirect: 'error', signal: AbortSignal.timeout(15000) })
      if (!response.ok) throw Error('HTTP ' + response.status)
      const html = await response.text()
      const token = html.match(/<input\b[^>]*name="authenticity_token"[^>]*value="([^"]+)"/i)?.[1]
      if (!token || !html.includes('name="url"')) throw Error('Cache form unavailable')
      const cookie = response.headers
        .getSetCookie()
        .map((line) => line.split(';')[0])
        .join('; ')
      const result = await send(form, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
        headers: { cookie, referer: form, origin: new URL(form).origin },
        body: new URLSearchParams({ authenticity_token: token, url }),
      })
      if (!result.ok || !/Success\. Url is used|Cache entry not found/.test(await result.text()))
        throw Error('Cache refresh not confirmed')
      pending.delete(url)
      console.log('Refreshed', url)
    } catch (error) {
      console.warn('Shikimori:', error.message)
      break
    }
  }
  return [...pending].map((url) => form + '?url=' + encodeURIComponent(url))
}
