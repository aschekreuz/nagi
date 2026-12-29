import type { EditorAddon } from '../../userscripts/frost/editor'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  Move,
  Check,
  RotateCcw,
  CodeXml,
  Monitor,
  Tablet,
  Smartphone,
  ChevronDown,
  Maximize,
  Minimize,
  Copy,
  Download,
  MousePointer2,
  Eye,
  SplitSquareHorizontal,
} from 'lucide-react'
import { Canvas, type Inspect } from '../preview/Canvas'
import { buildTheme, type Format } from '../theme/source'

import { defaults, type Settings } from '../theme/model'
import { download } from './files'
import type { Page } from './tools'
const devices = [
  ['Компьютер', Monitor],
  ['Планшет', Tablet],
  ['Телефон', Smartphone],
] as const
function CodeView({
  s,
  copy,
  format,
  setFormat,
}: Pick<Props, 's' | 'copy' | 'format' | 'setFormat'>) {
  const text = useMemo(() => buildTheme(s, format), [s, format])
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = 0
  }, [format])
  return (
    <section className="code-view">
      <div>
        <select
          aria-label="Формат CSS"
          value={format}
          onChange={(e) => setFormat(e.target.value as Format)}
        >
          <option value="linked">С автообновлением</option>
          <option value="snapshot">Полный CSS</option>
        </select>
        <span>{Math.ceil(new Blob([text]).size / 1024)} КБ</span>
        <button
          className="icon-btn"
          title="Скачать выбранный CSS"
          onClick={() => download(format === 'linked' ? 'nagi.css' : 'nagi-full.css', text)}
        >
          <Download size={17} />
        </button>
        <button className="icon-btn" title="Скопировать выбранный CSS" onClick={copy}>
          <Copy size={17} />
        </button>
      </div>
      <p className="code-hint">
        {format === 'linked'
          ? 'Shikimori загрузит тему с GitHub. Оставьте строки @import в начале кода.'
          : 'Копия текущей версии. Изменения темы на GitHub на неё не повлияют.'}
      </p>
      <textarea
        aria-label="Код CSS"
        ref={ref}
        readOnly
        wrap="off"
        spellCheck={false}
        value={text}
        onFocus={(e) => e.target.select()}
      />
    </section>
  )
}

type Props = {
  frost: EditorAddon
  scripts: () => void
  device: number
  setDevice: (value: number) => void
  setAutomatic: (value: number) => void
  moving: boolean
  setMoving: (value: boolean) => void
  s: Settings
  change: (patch: Partial<Settings>) => void
  inspect: Inspect
  navigate: (page: Page) => void
  page: Page
  full: boolean
  expand: () => void
  format: Format
  setFormat: (value: Format) => void
  copy: () => void
  code: boolean
  toggle: (v: boolean) => void
  compare: boolean
  compareTo: (v: boolean) => void
}
export function Workspace({
  frost,
  scripts,
  device,
  setDevice,
  setAutomatic,
  moving,
  setMoving,
  s,
  change,
  inspect,
  navigate,
  page,
  full,
  expand,
  copy,
  format,
  setFormat,
  code,
  toggle,
  compare,
  compareTo,
}: Props) {
  const [width, setWidth] = useState(0)
  const library = page === 'list' || page === 'mangaList'
  const [zoom, setZoom] = useState(100)
  const [editing, setEditing] = useState(true)
  const wrap = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = wrap.current!
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  useLayoutEffect(() => setAutomatic(width < 555 ? 2 : width < 685 ? 1 : 0), [width, setAutomatic])
  const frameWidth = [Math.max(860, Math.min(width, 1390)), 768, Math.max(1, Math.min(390, width))][
    device
  ]
  const factor = (Math.min(1, width / frameWidth) * zoom) / 100
  const canMove = page === 'profile' && !compare && !code
  const arranging = moving && canMove
  useEffect(() => {
    if (!canMove) setMoving(false)
  }, [canMove])
  useEffect(() => {
    function end(e: KeyboardEvent) {
      if (e.key === 'Escape') setMoving(false)
    }
    document.addEventListener('keydown', end)
    return () => document.removeEventListener('keydown', end)
  }, [])
  const canEdit = !arranging && editing && !compare && !full
  useEffect(() => {
    wrap.current?.scrollTo(0, 0)
  }, [device, code, page])
  return (
    <main className={full ? 'expanded' : ''}>
      <div className="tools">
        <div className="modes">
          <button onClick={() => toggle(!code)} title={code ? 'Просмотр' : 'Код CSS'}>
            {code ? (
              <>
                <Eye size={16} />
                Просмотр
              </>
            ) : (
              <>
                <CodeXml size={17} />
                CSS
              </>
            )}
          </button>
        </div>
        {!code && (
          <div className="devices">
            {devices.map(([title, Icon], index) => (
              <button
                key={title}
                aria-label={title}
                title={title}
                aria-pressed={device === index}
                onClick={() => setDevice(index)}
              >
                <Icon size={17} />
              </button>
            ))}
          </div>
        )}
        <div className="view-options">
          {!code && (
            <label className="zoom">
              {zoom}%<ChevronDown size={14} />
              <select
                aria-label="Масштаб предпросмотра"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
              >
                {[60, 75, 90, 100, 110, 125, 150].map((n) => (
                  <option key={n} value={n}>
                    {n}%
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            className="icon-btn"
            onClick={expand}
            title={full ? 'Свернуть (Esc)' : 'Развернуть'}
          >
            {full ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </div>
      <div ref={wrap} className="canvas">
        {code ? (
          <CodeView s={s} copy={copy} format={format} setFormat={setFormat} />
        ) : (
          <div
            className={'screen' + (compare ? ' compare' : '')}
            style={{ width: frameWidth * factor, visibility: width ? 'visible' : 'hidden' }}
          >
            <div className="viewport" style={{ zoom: factor || 1 }}>
              <Canvas
                frost={frost}
                page={page}
                navigate={navigate}
                s={compare ? defaults : s}
                inspect={inspect}
                editing={canEdit}
                arranging={arranging}
                change={change}
                escape={() => {
                  if (arranging) setMoving(false)
                  else if (full) expand()
                  else if (compare) compareTo(false)
                }}
              />
            </div>
          </div>
        )}
      </div>
      {!code && (
        <div className="inspector">
          {arranging ? (
            <>
              <button className="arrange" aria-pressed="true" onClick={() => setMoving(false)}>
                <Check size={16} />
                Готово
              </button>
              <button
                className="layout-link"
                onClick={() => {
                  if (full) expand()
                  setMoving(false)
                  inspect('layouts')
                }}
                title="Выбрать шаблон для этого устройства"
              >
                Шаблоны
              </button>
              <span className="drag-hint">
                {device === 2
                  ? 'Изменения только для телефона'
                  : 'Изменения только для ПК и планшета'}
              </span>
              <button
                className="reset-order"
                disabled={device === 2 ? !s.mobileOrder : !s.order}
                onClick={() => change(device === 2 ? { mobileOrder: '' } : { order: '' })}
              >
                <RotateCcw size={15} />
                Вернуть порядок
              </button>
            </>
          ) : (
            <>
              {library && frost && (
                <button
                  className="script-enabled"
                  aria-pressed={true}
                  title={'Предпросмотр надстройки ' + frost}
                  onClick={scripts}
                >
                  {frost}
                </button>
              )}
              {!library && !canMove && !full && !compare && (
                <span className="model-note">
                  {['mail', 'settings', 'franchise', 'reco', 'moderation'].includes(page)
                    ? 'Упрощённый макет'
                    : 'Макет с условными данными'}
                </span>
              )}
              {canMove && (
                <button
                  className="arrange"
                  aria-pressed="false"
                  onClick={() => setMoving(true)}
                  title="Изменить порядок блоков перетаскиванием"
                >
                  <Move size={15} />
                  Порядок блоков
                </button>
              )}
              {!full && !compare ? (
                <button
                  className="pick"
                  aria-pressed={editing}
                  onClick={() => setEditing(!editing)}
                  title={editing ? 'Выключить выбор элементов' : 'Включить выбор элементов'}
                >
                  <MousePointer2 size={15} />
                  <span>{editing ? 'Настройка по клику' : 'Выбор элементов выключен'}</span>
                </button>
              ) : (
                <span>{compare ? 'Оригинал' : 'Просмотр'}</span>
              )}
              <button
                className="comparison"
                title="Показать исходную компоновку и цвета темы"
                aria-pressed={compare}
                onClick={() => compareTo(!compare)}
              >
                <SplitSquareHorizontal size={16} />
                {compare ? 'К моей теме' : 'Сравнить'}
                <i />
              </button>
            </>
          )}
        </div>
      )}
    </main>
  )
}
