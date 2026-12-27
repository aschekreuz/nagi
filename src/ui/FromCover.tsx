import { useEffect, useRef, useState } from 'react'
import { Pipette, RotateCcw } from 'lucide-react'
import { sampleCover } from '../theme/extract'
import { luminance } from '../theme/compile'
import { withBase, unpack, generatedName, customColors } from '../theme/model'
import type { Editor } from './useEditor'
export function FromCover({ s, change, openCover }: { openCover?: () => void } & Editor) {
  const [status, setStatus] = useState<'ready' | 'busy' | 'blocked' | 'error' | 'done'>('ready')
  const [light, setLight] = useState(() => luminance(s.page) > 0.45)
  const request = useRef(0)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => {
    setStatus('ready')
    return () => {
      request.current++
    }
  }, [s.cover, s.coverData])
  useEffect(() => {
    setLight(luminance(s.page) > 0.45)
  }, [s.page])
  async function generate(local?: File) {
    const id = ++request.current
    setStatus('busy')
    const url = local ? URL.createObjectURL(local) : s.coverData || s.cover
    try {
      const patch = await sampleCover(url, light)
      if (id === request.current) {
        change(withBase(patch, s.base))
        setStatus('done')
      }
    } catch {
      if (id === request.current) setStatus(local ? 'error' : 'blocked')
    } finally {
      if (local) URL.revokeObjectURL(url)
    }
  }
  const hasCover = !!(s.cover || s.coverData)
  const busy = status === 'busy'
  const active = s.scheme === generatedName && !customColors(s)
  return (
    <div className="extract">
      <div>
        <button
          type="button"
          aria-pressed={active}
          disabled={busy}
          onClick={() => (hasCover ? generate() : openCover?.())}
        >
          <Pipette size={15} />
          {busy ? 'Подбираем…' : hasCover ? 'Из обложки' : 'Подобрать цвета из обложки'}
        </button>
        {hasCover ? (
          <select
            aria-label="Яркость схемы"
            value={light ? 'light' : 'dark'}
            disabled={busy}
            onChange={(e) => setLight(e.target.value === 'light')}
          >
            <option value="dark">Тёмная</option>
            <option value="light">Светлая</option>
          </select>
        ) : null}
      </div>
      {s.generated && s.scheme === generatedName && !active && (
        <button
          type="button"
          className="link"
          onClick={() => change(withBase(unpack(s.generated), s.base))}
        >
          <RotateCcw size={14} /> Вернуть схему из обложки
        </button>
      )}
      {active && status === 'done' && (
        <p role="status">Цвета подобраны. Их можно править в разделе «Цветовая схема».</p>
      )}
      {(status === 'blocked' || status === 'error') && (
        <>
          <p role="alert">
            {status === 'blocked'
              ? 'Хостинг мог запретить чтение цветов. Выберите копию обложки на устройстве.'
              : 'Не удалось прочитать файл. Попробуйте PNG, JPEG или WebP.'}{' '}
            Файл используется только для подбора цветов в браузере. В CSS останется ссылка.
          </p>
          <input
            hidden
            ref={file}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            onChange={(e) => {
              const f = e.target.files?.[0]
              e.target.value = ''
              if (f) generate(f)
            }}
          />
          <button type="button" className="link" onClick={() => file.current?.click()}>
            Выбрать копию для анализа
          </button>
        </>
      )}
    </div>
  )
}
