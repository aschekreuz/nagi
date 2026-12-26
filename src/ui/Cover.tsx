import { coverOverlay } from '../theme/compile'
import { useEffect, useRef, useState } from 'react'
import { Link2, Trash2, ImagePlus } from 'lucide-react'
import { normalizeURL } from '../theme/model'
import type { Editor } from './useEditor'

const sample = 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1600&q=80'
async function compressed(url: string) {
  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.referrerPolicy = 'no-referrer'
  img.src = url
  let timer: number | undefined
  try {
    await Promise.race([
      img.decode(),
      new Promise((_, reject) => {
        timer = window.setTimeout(reject, 12000)
      }),
    ])
  } finally {
    clearTimeout(timer)
  }
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1600 / img.width, 1200 / img.height)
  const ctx = canvas.getContext('2d')!
  for (const k of [1, 0.85, 0.7, 0.5]) {
    canvas.width = Math.max(1, Math.round(img.width * scale * k))
    canvas.height = Math.max(1, Math.round(img.height * scale * k))
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const data = canvas.toDataURL('image/jpeg', 0.84 * k)
    if (data.startsWith('data:image/jpeg;base64,') && data.length <= 245000) return data
  }
  throw Error()
}
export function Cover({ s, change }: Editor) {
  const [url, setUrl] = useState(s.cover)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [broken, setBroken] = useState(false)
  const pending = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const hasCover = !!(s.cover || s.coverData)
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    setUrl(s.cover)
    setError('')
    setBroken(false)
    setLoading(false)
    return () => {
      pending.current++
    }
  }, [s.cover, s.coverData])
  function apply(raw: string) {
    try {
      const next = normalizeURL(raw)
      pending.current++
      setLoading(false)
      if (next !== s.cover || !next) change({ cover: next, coverData: '' })
      else if (broken) {
        setBroken(false)
        setRetry((v) => v + 1)
      }
      setUrl(next)
      setError('')
    } catch {
      setError('Укажите прямую HTTPS-ссылку на изображение.')
    }
  }
  useEffect(() => {
    if (loading || url === s.cover || !url.trim()) return
    const timeout = setTimeout(() => apply(url), 650)
    return () => clearTimeout(timeout)
  }, [url, s.cover, loading])
  async function embed(local?: File) {
    const id = ++pending.current
    setLoading(true)
    setError('')
    const path = local ? URL.createObjectURL(local) : s.cover
    if (local) setUrl(s.cover)
    try {
      if (
        local &&
        (!/^image\/(jpeg|webp|png|avif|gif)$/.test(local.type) || local.size > 25 * 1024 * 1024)
      )
        throw Error()
      const coverData = await compressed(path)
      if (id === pending.current) {
        setBroken(false)
        change(local ? { coverData, cover: '' } : { coverData })
      }
    } catch {
      if (id === pending.current)
        setError(
          local
            ? 'Не удалось прочитать файл. Выберите JPEG, PNG, GIF, AVIF или WebP до 25 МБ.'
            : 'Сервер не разрешил прочитать картинку или файл слишком велик. Сохраните её и выберите «Встроить файл».',
        )
    } finally {
      if (local) URL.revokeObjectURL(path)
      if (id === pending.current) setLoading(false)
    }
  }
  return (
    <>
      <form
        data-option="cover"
        onSubmit={(e) => {
          e.preventDefault()
          apply(url)
        }}
      >
        <label htmlFor="cover">Ссылка на обложку</label>
        <div className="url">
          <Link2 size={16} />
          <input
            id="cover"
            type="url"
            placeholder="https://…"
            value={url}
            onChange={(e) => {
              pending.current++
              setLoading(false)
              setError('')
              setUrl(e.target.value)
            }}
          />
        </div>
        <div className="between">
          <button className="primary" disabled={!url && !s.cover}>
            Применить
          </button>
          {hasCover && (
            <button type="button" onClick={() => apply('')}>
              <Trash2 size={15} /> Убрать
            </button>
          )}
        </div>
      </form>
      <div className="cover-actions">
        <button
          type="button"
          className="link"
          disabled={loading}
          onClick={() => input.current?.click()}
        >
          <ImagePlus size={15} />
          Встроить файл
        </button>
        <input
          aria-label="Локальная обложка"
          ref={input}
          hidden
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
          onChange={(e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) void embed(f)
          }}
        />
        <button type="button" className="link" onClick={() => apply(sample)}>
          Пример с Unsplash
        </button>
      </div>
      {hasCover && (
        <>
          <div className="cover-frame" style={{ position: 'relative' }}>
            {!broken && (
              <img
                key={retry + (s.coverData || s.cover)}
                src={s.coverData || s.cover}
                referrerPolicy="no-referrer"
                alt="Обложка"
                onError={() => setBroken(true)}
                onLoad={() => setBroken(false)}
                style={{
                  objectPosition: '50% ' + s.position + '%',
                  objectFit: 'cover',
                }}
              />
            )}
            {!broken && (
              <span
                aria-hidden
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: coverOverlay(s),
                  pointerEvents: 'none',
                }}
              />
            )}
          </div>
          {broken && (
            <p role="alert">
              Изображение не открылось. Нужна прямая ссылка на картинку, доступная без входа. Можно
              встроить файл с устройства.
            </p>
          )}
          {s.cover && !broken && (
            <button
              type="button"
              className="link"
              disabled={loading || url !== s.cover}
              onClick={() => (s.coverData ? change({ coverData: '' }) : embed())}
            >
              {loading
                ? 'Сжимаем…'
                : s.coverData
                  ? 'Вернуть ссылку вместо копии'
                  : 'Встроить копию в CSS'}
            </button>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <p>
        {s.coverData
          ? 'Встроен сжатый JPEG. Анимация и прозрачность не сохраняются.'
          : 'Ссылка применяется автоматически. Если картинка не видна на сайте, встройте её копию перед экспортом.'}{' '}
        Файл обрабатывается в браузере. {s.cover && 'Ссылка видна в CSS.'}
      </p>
    </>
  )
}
