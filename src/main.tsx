import { Roadmap } from './ui/Roadmap'
import graphic from './nagi.svg?raw'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  Puzzle,
  Milestone,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileDown,
  FileUp,
  SlidersHorizontal,
  Eye,
  Undo2,
  Redo2,
  RotateCcw,
  X,
  ExternalLink,
} from 'lucide-react'
import { SampleProvider } from './preview/Sample'
import { Scripts } from './ui/Scripts'
import { release } from './theme/release'
import { useEditor } from './ui/useEditor'
import { Controls } from './ui/Controls'
import { Workspace } from './ui/Workspace'
import { buildTheme, nagiFonts, type Format } from './theme/source'
import { PageDirectory } from './ui/PageDirectory'
import { primary, pages, pageLabel, type Page, type Tool } from './ui/tools'

import { glint, luminance, mix } from './theme/color'
import { defaults, restoreSettings } from './theme/model'
import { clipboard, download } from './ui/files'
import './ui/editor.css'
import { localFonts } from './fonts/local'
const typefaces = document.createElement('style')
typefaces.textContent = localFonts + nagiFonts
document.head.append(typefaces)

function Brand({ disc, glint }: { disc: string; glint: string }) {
  const svg = graphic.replace(
    /<style>[\s\S]*?<\/style>/,
    '<style>g{fill:' + disc + '}.glint{fill:' + glint + '}</style>',
  )
  const brand = 'data:image/svg+xml,' + encodeURIComponent(svg)
  useEffect(() => {
    const icon = document.querySelector<HTMLLinkElement>('link[rel=icon]')
    if (icon) icon.href = brand
  }, [brand])
  return (
    <div className="brand">
      <img src={brand} width="35" height="35" alt="" />
      Nagi<small className="build-number">{release}</small>
      <a
        className="progress-tab"
        href="#roadmap"
        title="Прогресс разработки"
        aria-label="Прогресс разработки"
      >
        <Milestone size={17} />
        <span>Прогресс</span>
      </a>
    </div>
  )
}
function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-content">
        <div className="dialog-title">
          <h2>{title}</h2>
          <button className="icon-btn" title="Закрыть" onClick={close}>
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
function App() {
  const editor = useEditor()
  const { s, change } = editor
  const [menu, setMenu] = useState(false)
  const [dialog, setDialog] = useState<'help' | 'scripts' | 'reset' | 'directory' | null>(null)
  const [progress, setProgress] = useState(location.hash === '#roadmap')
  useEffect(() => {
    const route = () => {
      setMenu(false)
      setDialog(null)
      setProgress(location.hash === '#roadmap')
    }
    window.addEventListener('hashchange', route)
    return () => window.removeEventListener('hashchange', route)
  }, [])
  const [message, setMessage] = useState('')
  const [frost, setFrost] = useState(false)
  const [copied, setCopied] = useState(false)
  const [full, setFull] = useState(false)
  const [code, showCode] = useState(false)
  // An offline review build may be ahead of the hosted styles.
  const defaultFormat = location.protocol === 'file:' ? 'snapshot' : 'linked'
  const [format, setFormat] = useState<Format>(defaultFormat)
  function setCode(open: boolean) {
    if (!open) setFormat(defaultFormat)
    showCode(open)
  }
  const [selected, setDevice] = useState<number>()
  const [automatic, setAutomatic] = useState(0)
  const device = selected ?? automatic
  const [moving, setMoving] = useState(false)

  const [mobilePreview, setMobilePreview] = useState(true)
  const [page, setPage] = useState<Page>('profile')
  const [tool, setTool] = useState<Tool>('palette')
  const [focus, setFocus] = useState<{ field: string }>()
  const [compare, setCompare] = useState(false)
  const [comparing, setComparing] = useState(s)
  const isOriginal = compare && comparing === s
  function compareTo(v: boolean) {
    setCompare(v)
    setComparing(s)
  }
  function inspect(t: Tool, field?: string) {
    setTool(t)
    setFocus(field ? { field } : undefined)
    setMobilePreview(false)
    setCode(false)
    if (t === 'home') setPage('home')
    if (['avatar', 'blocks', 'cover', 'layouts', 'decor'].includes(t)) setPage('profile')
  }
  function navigate(id: Page) {
    setPage(id)
    setCode(false)
    setMobilePreview(true)
    if (id === 'profile' && (tool === 'home' || tool === 'interface')) setTool('blocks')
    if (id === 'home') setTool('home')
    else if (id !== 'profile' && tool !== 'palette') setTool('interface')
    setFocus(undefined)
  }

  const menuRef = useRef<HTMLDivElement>(null)
  const importRef = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  function notify(msg: string) {
    clearTimeout(timer.current)
    setMessage(msg)
    timer.current = window.setTimeout(() => {
      setMessage('')
      setCopied(false)
    }, 3000)
  }
  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape' && !dialog && !document.querySelector('dialog[open]')) {
        if (menu) setMenu(false)
        else if (full) setFull(false)
        else if (isOriginal) setCompare(false)
        else setMobilePreview(true)
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [menu, dialog, full, isOriginal])
  async function copy(mode: Format = format) {
    const ok = await clipboard(buildTheme(s, mode))
    setCopied(ok)
    setDialog(null)
    if (ok) notify(mode === 'linked' ? 'CSS с автообновлением скопирован' : 'Полный CSS скопирован')
    else {
      setFormat(mode)
      setCode(true)
      setMobilePreview(true)
      notify('Выделите весь код и скопируйте вручную')
    }
  }
  const accent = luminance(s.accent) > 0.39 ? s.accent : mix(s.accent, '#ffffff', 0.66)
  if (progress)
    return (
      <div className="progress-page" style={{ '--accent': accent } as React.CSSProperties}>
        <header>
          <a href="#builder">← К сборщику</a>
          <span>Nagi · {release}</span>
        </header>
        <section aria-label="Прогресс разработки">
          <h1>Прогресс разработки</h1>
          <Roadmap />
        </section>
      </div>
    )
  return (
    <div
      className="app"
      style={{ '--accent': accent, '--tint': mix('#16161b', accent, 0.12) } as React.CSSProperties}
      data-mobile={mobilePreview ? 'preview' : 'settings'}
    >
      <header className="top">
        <Brand disc={accent} glint={glint(accent, '#16161a')} />
        <nav className="pages">
          {(Object.keys(primary) as Page[]).map((id) => {
            const [name, Icon] = pages[id]
            return (
              <button key={id} onClick={() => navigate(id)} aria-pressed={id === page}>
                <Icon size={17} />
                {name}
              </button>
            )
          })}
          <button
            className="all-pages"
            title="Все разделы"
            aria-pressed={!(page in primary)}
            onClick={() => setDialog('directory')}
          >
            {page in primary ? 'Ещё' : <span>{pageLabel(page)}</span>}
            <ChevronDown size={14} />
          </button>
        </nav>
        <div className="actions">
          <button
            className="icon-btn undo"
            disabled={!editor.canUndo}
            title="Отменить (Ctrl + Z)"
            onClick={editor.undo}
          >
            <Undo2 size={18} />
          </button>
          <button
            className="icon-btn redo"
            disabled={!editor.canRedo}
            title="Повторить (Ctrl + Shift + Z)"
            onClick={editor.redo}
          >
            <Redo2 size={18} />
          </button>
          <button
            className="icon-btn guide scripts-open"
            title="Пользовательские скрипты"
            aria-label="Скрипты"
            onClick={() => setDialog('scripts')}
          >
            <Puzzle size={18} />
            <span>Скрипты</span>
          </button>
          <button
            className="icon-btn guide"
            title="Как установить"
            onClick={() => setDialog('help')}
          >
            <BookOpen size={18} />
            <span>Установка</span>
          </button>
          <div ref={menuRef} className="file-menu">
            <button
              className="download"
              title="Скачать или загрузить"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Download size={18} />
            </button>
            {menu && (
              <div className="dropdown">
                <button
                  aria-description="С автообновлением"
                  onClick={() => {
                    download('nagi.css', buildTheme(s))
                    setMenu(false)
                  }}
                >
                  <Download />
                  Скачать CSS
                  <small aria-hidden="true">С автообновлением</small>
                </button>
                <button
                  aria-description="Без обновлений"
                  onClick={() => {
                    download('nagi-full.css', buildTheme(s, 'snapshot'))
                    setMenu(false)
                  }}
                >
                  <FileDown />
                  Полный CSS
                  <small aria-hidden="true">Без обновлений</small>
                </button>
                <button
                  onClick={() => {
                    download('nagi.json', JSON.stringify(s, null, 2))
                    setMenu(false)
                  }}
                >
                  <FileDown />
                  Сохранить настройки
                </button>
                <button
                  onClick={() => {
                    importRef.current?.click()
                    setMenu(false)
                  }}
                >
                  <FileUp />
                  Импорт CSS или JSON
                </button>
              </div>
            )}
            <input
              type="file"
              ref={importRef}
              hidden
              accept=".json,.css,application/json,text/css"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                e.target.value = ''
                try {
                  if (file.size > 2050000) throw Error()
                  change(restoreSettings(await file.text()))
                  notify('Настройки загружены')
                } catch {
                  notify('Выберите CSS или JSON, сохранённый в Nagi')
                }
              }}
            />
          </div>
          <button
            className="primary copy"
            title={
              format === 'linked' ? 'Скопировать CSS с автообновлением' : 'Скопировать полный CSS'
            }
            onClick={() => copy()}
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            <span>{copied ? 'Скопировано' : 'Скопировать CSS'}</span>
            <b>CSS</b>
          </button>
        </div>
      </header>
      <Controls
        device={device}
        setDevice={setDevice}
        arrange={() => {
          setCompare(false)
          setCode(false)
          setMobilePreview(true)
          setMoving(true)
        }}
        tool={tool}
        focus={focus}
        select={inspect}
        close={() => setMobilePreview(true)}
        editor={editor}
        reset={() => setDialog('reset')}
      />
      <Workspace
        frost={frost}
        scripts={() => setDialog('scripts')}
        device={device}
        setDevice={setDevice}
        setAutomatic={setAutomatic}
        moving={moving}
        setMoving={setMoving}
        change={change}
        compare={isOriginal}
        compareTo={compareTo}
        page={page}
        inspect={inspect}
        navigate={navigate}
        s={s}
        copy={() => copy()}
        format={format}
        setFormat={setFormat}
        full={full}
        expand={() => setFull(!full)}
        code={code}
        toggle={setCode}
      />
      <nav className="mobile-tabs">
        <button aria-pressed={!mobilePreview} onClick={() => setMobilePreview(false)}>
          <SlidersHorizontal />
          Настройки
        </button>
        <button aria-pressed={mobilePreview} onClick={() => setMobilePreview(true)}>
          <Eye />
          Предпросмотр
        </button>
      </nav>
      {dialog === 'directory' && (
        <Modal title="Все разделы" close={() => setDialog(null)}>
          <PageDirectory
            page={page}
            select={(id) => {
              navigate(id)
              setDialog(null)
            }}
          />
        </Modal>
      )}
      {dialog === 'reset' && (
        <Modal title="Сбросить настройки?" close={() => setDialog(null)}>
          <p>
            Вернуть исходные настройки с тёмной «Сакурой» и убрать обложку? Сброс можно отменить.
          </p>
          <div className="dialog-actions">
            <button onClick={() => setDialog(null)}>Отмена</button>
            <button
              className="primary"
              onClick={() => {
                change(defaults)
                setDialog(null)
                notify('Настройки сброшены')
              }}
            >
              Сбросить
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'scripts' && (
        <Modal title="Пользовательские скрипты" close={() => setDialog(null)}>
          <Scripts
            settings={s}
            enabled={frost}
            preview={() => {
              setDialog(null)
              setFrost(!frost)
              if (!frost) {
                setMoving(false)
                compareTo(false)
                navigate(page === 'mangaList' ? 'mangaList' : 'list')
                notify('Frost включён в макете. Нажмите на строку тайтла.')
              }
            }}
          />
        </Modal>
      )}
      {dialog === 'help' && (
        <Modal title="Как установить Nagi" close={() => setDialog(null)}>
          <p className="update-note">
            {defaultFormat === 'snapshot' ? (
              <>
                <strong>Локальная версия {release}</strong>
                Здесь копируется полный CSS без автообновлений. Вариант с автообновлением берёт
                стили из опубликованной версии, которая может отличаться от этого макета.
              </>
            ) : (
              <>
                <strong>Обновления с GitHub</strong>
                Установите тему один раз. Shikimori загружает стили Nagi по ссылкам, а ваши
                настройки остаются в вашем CSS. Shikimori может временно использовать сохранённую
                копию стилей.
              </>
            )}
          </p>
          <ol>
            <li>Настройте тему и нажмите «Скопировать CSS» внизу этого окна.</li>
            <li>
              Войдите на{' '}
              <a href="https://shikimori.io/" target="_blank" rel="noreferrer">
                Shikimori <ExternalLink size={13} />
              </a>{' '}
              и откройте «Настройки» → «Внешний вид сайта».
            </li>
            <li>
              Сохраните копию старого CSS. Замените его целиком, чтобы строки <code>@import</code>{' '}
              стояли в самом начале. Сохраните изменения.
            </li>
          </ol>
          <p>
            После изменения настроек в сборщике скопируйте код заново. Чтобы сохранить стили этой
            версии в файле, скачайте «Полный CSS» в меню загрузки.
          </p>
          <details>
            <summary>Всё ещё видна старая версия</summary>
            <p>
              Проверьте номер на обложке профиля. Если он устарел, импортируйте свой CSS или JSON в
              сборщик и скопируйте код заново. В ссылках этой версии есть <code>?v={release}</code>.
              Они ведут на обновляемые файлы GitHub Pages. Сбрасывать кеш через форму Shikimori не
              нужно.
            </p>
          </details>
          <details>
            <summary>Как перенести настройки из старой версии</summary>
            <p>
              В меню «Скачать или загрузить» выберите «Импорт CSS или JSON». Откройте сохранённый
              файл Nagi и скопируйте новый код. Для переноса на другое устройство выберите
              «Сохранить настройки» и импортируйте <code>nagi.json</code> там.
            </p>
          </details>
          <div className="dialog-actions">
            <button className="primary" onClick={() => copy(defaultFormat)}>
              <Copy size={16} />
              Скопировать CSS
            </button>
          </div>
        </Modal>
      )}
      <div className={message ? 'toast visible' : 'toast'} role="status">
        {message}
      </div>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <SampleProvider>
    <App />
  </SampleProvider>,
)
