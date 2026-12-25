import { test } from 'node:test'
import assert from 'node:assert/strict'
import { refresh } from '../scripts/refresh.mjs'
import { site } from '../src/theme/publish.ts'

test('Initial release needs no cache request', async () => {
  assert.deepEqual(await refresh([], () => assert.fail()), [])
})

test('Only the changed Nagi URL is submitted using the public cache form', async () => {
  const calls = []
  const pending = await refresh(['theme.css'], async (url, options) => {
    calls.push(url)
    if (options.method === 'POST') {
      assert.equal(options.body.get('url'), site + 'theme.css')
      assert.equal(options.body.get('authenticity_token'), 'test')
      assert.equal(options.headers.cookie, 'test=session')
      return new Response('Success. Url is used in 4 styles')
    }
    return new Response('<input name="authenticity_token" value="test"><input name="url">', {
      headers: { 'Set-Cookie': 'test=session; Path=/' },
    })
  })
  assert.deepEqual(calls, Array(2).fill('https://shikimori.io/tests/reset_styles_cache'))
  assert.deepEqual(pending, [])
})

test('If the form is unavailable, the author gets direct links instead of a false success', async () => {
  let calls = 0
  const files = ['motion.css', 'tabs.css']
  const pending = await refresh(files, async () => {
    calls++
    return new Response('', { status: 403 })
  })
  assert.equal(calls, 1)
  assert.deepEqual(
    pending.map((link) => new URL(link).searchParams.get('url')),
    files.map((file) => site + file),
  )
})
