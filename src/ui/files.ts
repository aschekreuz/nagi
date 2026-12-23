export function download(filename: string, content: string) {
  const type = filename.endsWith('.css') ? 'text/css' : 'application/json'
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }))
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

export async function clipboard(content: string) {
  try {
    await navigator.clipboard.writeText(content)
    return true
  } catch {
    const el = document.createElement('textarea')
    el.style.cssText = 'position:fixed;left:-10000px;top:0'
    el.value = content
    const focus = document.activeElement
    ;(document.querySelector('dialog[open]') ?? document.body).append(el)
    el.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      el.remove()
      if (focus instanceof HTMLElement) focus.focus()
    }
  }
}
