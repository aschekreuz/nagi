import { actionFor, installInspector } from './inspect'
import site from './site.json'
import { Arrange } from './Arrange'
import { useLayoutEffect, useState, useRef, useMemo, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Profile } from './Profile'
import { List } from './Library'
import { About, Moderation } from './Site'
import { Title, Recommendations } from './Pages'
import { Fragment } from 'react'
import { Extra, Franchise } from './Extra'
import { sections, pageLabel, pages, type Page, type Tool } from '../ui/tools'
import { previewBase, changes } from '../theme/source'

import type { Settings } from '../theme/model'

import { avatar } from './data'
import baseline from './profile.css?inline'
import { localFonts } from '../fonts/local'
const foundation = localFonts + baseline
// The portal only mounts our static JSX. Allow HTTPS for the user-supplied cover only.
const policy = document.createElement('meta')
policy.httpEquiv = 'Content-Security-Policy'
policy.content = [
  "default-src 'none'",
  "script-src 'none'",
  "style-src 'unsafe-inline'",
  'img-src data: https:',
  'font-src data:',
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')
const html = `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="referrer" content="no-referrer">
${policy.outerHTML}
</head><body></body></html>`
export type Inspect = (tool: Tool, field?: string) => void
type Props = {
  frost: boolean
  s: Settings
  page: Page
  inspect: Inspect
  navigate: (page: Page) => void
  arranging: boolean
  change: (patch: Partial<Settings>) => void
  editing: boolean
  escape: () => void
}
function Menu({
  name,
  signed,
  setSigned,
}: {
  name: string
  signed: boolean
  setSigned: (v: boolean) => void
}) {
  const [open, setOpen] = useState<'main' | 'account' | 'search'>()
  const [query, setQuery] = useState('')
  const searching = open === 'search'
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    if (searching) input.current?.focus()
    else setQuery('')
  }, [searching])
  const resultPages = searching
    ? (Object.keys(pages) as Page[]).filter((page) =>
        pageLabel(page).toLowerCase().includes(query.trim().toLowerCase()),
      )
    : []
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const header = ref.current!
    function outside(e: PointerEvent) {
      if (!header.contains(e.target as Node)) setOpen(undefined)
    }
    header.ownerDocument.addEventListener('pointerdown', outside)
    return () => header.ownerDocument.removeEventListener('pointerdown', outside)
  }, [])
  const icons: Partial<Record<Page, string>> = {
    list: 'anime_list',
    mangaList: 'manga_list',
    myClubs: 'clubs',
    reco: 'recommendations',
  }
  function link(id: Page) {
    return (
      <a
        key={id}
        href={'#' + id}
        className={'icon-' + (icons[id] ?? id)}
        data-jump={id}
        onClick={close}
      >
        <span className="text">{pageLabel(id)}</span>
      </a>
    )
  }

  function toggle(id: typeof open) {
    return (e: MouseEvent) => {
      e.stopPropagation()
      e.preventDefault()
      setOpen(open === id ? undefined : id)
    }
  }
  const close = () => setOpen(undefined)
  return (
    <header
      ref={ref}
      className={'l-top_menu-v2' + (searching ? ' is-search-focus is-search-shade' : '')}
      data-edit="interface"
      data-field="sticky"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          if (searching) {
            e.stopPropagation()
            input.current?.blur()
          }
          close()
        }
      }}
    >
      <div className="menu-logo">
        <a className="logo-container" href="#home" data-jump="home">
          <div className="glyph" />
        </a>
        <div
          className={'menu-dropdown main' + (open === 'main' ? ' active' : '')}
          onPointerLeave={(e) => {
            if (
              e.pointerType === 'mouse' &&
              e.currentTarget.ownerDocument.defaultView!.innerWidth >= 768
            )
              close()
          }}
        >
          <span
            className="submenu-triangle"
            tabIndex={0}
            role="button"
            aria-label="Разделы"
            aria-expanded={open === 'main'}
            onClick={toggle('main')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') e.currentTarget.click()
            }}
          />
          <div className="submenu">
            {sections.map(([title, ids]) => (
              <Fragment key={title}>
                <div className="legend" data-edit="interface" data-field="menuLabels">
                  {title}
                </div>
                {ids.map(link)}
              </Fragment>
            ))}
          </div>
        </div>
      </div>
      <span
        className="menu-icon search mobile"
        aria-label="Поиск"
        role="button"
        tabIndex={0}
        aria-expanded={searching}
        onClick={toggle('search')}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.currentTarget.click()
          }
        }}
        title="Поиск"
      />
      <div className="global-search">
        <label className="field" onClick={(e) => e.stopPropagation()}>
          <input
            ref={input}
            type="search"
            aria-label="Поиск по разделам макета"
            placeholder={searching ? 'Поиск по разделам…' : 'Поиск…'}
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && resultPages.length) {
                e.preventDefault()
                ref.current?.querySelector<HTMLAnchorElement>('.search-results a')?.click()
              }
            }}
            onFocus={() => setOpen('search')}
          />
          <i className="search-marker" />
        </label>
        {searching && (
          <div className="search-results sample-search">
            <div>
              <span>{resultPages.length ? 'Разделы макета' : 'Ничего не найдено'}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  close()
                }}
              >
                Закрыть
              </button>
            </div>
            {resultPages.map((id) => (
              <a href={'#' + id} data-jump={id} onClick={close} key={id}>
                {pageLabel(id)}
              </a>
            ))}
          </div>
        )}
      </div>
      {!signed ? (
        <button
          className="menu-icon sign_in"
          onClick={(e) => {
            e.stopPropagation()
            setSigned(true)
          }}
        >
          Войти
        </button>
      ) : (
        <div
          className={'menu-dropdown profile' + (open === 'account' ? ' active' : '')}
          onPointerLeave={(e) => {
            if (
              e.pointerType === 'mouse' &&
              e.currentTarget.ownerDocument.defaultView!.innerWidth >= 768
            )
              close()
          }}
        >
          <span>
            <a
              className="submenu-triangle"
              href={'/' + name}
              aria-expanded={open === 'account'}
              onClick={toggle('account')}
            >
              <img src={avatar} alt="" />
              <span className="nickname">{name}</span>
            </a>
          </span>
          <div className="submenu" onClick={close}>
            <div className="legend" data-edit="interface" data-field="menuLabels">
              Аккаунт
            </div>
            {(
              [
                'profile',
                'list',
                'mangaList',
                'mail',
                'achievements',
                'myClubs',
                'settings',
              ] as Page[]
            ).map(link)}
            <div className="legend" data-edit="interface" data-field="menuLabels">
              Сайт
            </div>
            {link('site_rules')}
            {link('faq')}
            <a
              className="icon-sign_out"
              href="#exit"
              title="Выйти в макете"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                close()
                setSigned(false)
              }}
            >
              <span className="text">Выход</span>
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
function Feedback() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <div className="b-feedback">
        <button
          type="button"
          className="marker-positioner"
          aria-label="Сообщить об ошибке"
          aria-haspopup="dialog"
          onClick={(e) => {
            e.stopPropagation()
            dialog.current?.showModal()
          }}
        >
          <span className="marker-text" data-text="Сообщить об ошибке" />
        </button>
      </div>
      <dialog
        className="b-modal"
        ref={dialog}
        aria-labelledby="feedback-title"
        onClick={(e) => {
          e.stopPropagation()
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        <div className="inner">
          <div className="b-feedback-inner">
            <h1 className="subheadline" id="feedback-title">
              Сообщение администрации
            </h1>
            <div className="about">
              <div className="b-prgrph">
                Об ошибке можно рассказать в{' '}
                <a
                  href="https://shikimori.io/s/102-Tema-ob-oshibkah"
                  target="_blank"
                  rel="noreferrer"
                >
                  теме ошибок
                </a>
                . Идеи для сайта можно предложить в{' '}
                <a
                  href="https://shikimori.io/s/10586-Pozhelaniya-po-saytu"
                  target="_blank"
                  rel="noreferrer"
                >
                  обсуждении пожеланий
                </a>
                .
              </div>
              <div className="b-prgrph">
                Это пример формы. Для отправки сообщения откройте Shikimori.
              </div>
            </div>
            <div className="b-shiki_editor-v2">
              <textarea
                aria-label="Пример сообщения администрации"
                placeholder="Опишите, что произошло…"
              />
              <footer>
                <a
                  className="b-button"
                  href="https://shikimori.io/feedback"
                  target="_blank"
                  rel="noreferrer"
                >
                  Открыть Shikimori
                </a>
                <button type="button" className="hide" onClick={() => dialog.current?.close()}>
                  Закрыть
                </button>
              </footer>
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
export function Canvas({
  frost,
  s,
  page,
  inspect,
  navigate,
  editing,
  arranging,
  change,
  escape,
}: Props) {
  const [signed, setSigned] = useState(true)
  const overrides = useMemo(() => changes(s), [s])
  const [doc, setDoc] = useState<Document>()
  useLayoutEffect(() => {
    if (doc && editing && !arranging) return installInspector(doc)
  }, [doc, editing, arranging, page])
  useLayoutEffect(() => {
    if (!doc) return
    const [classes, id] =
      (site as Partial<Record<Page, string[]>>)[page] ?? (pages[page].slice(2) as string[])
    doc.body.className = 'x1200 ' + classes
    doc.body.id = id
    doc.documentElement.scrollTop = 0
  }, [doc, page])
  useLayoutEffect(() => {
    if (!doc) return
    doc.body.toggleAttribute('data-editing', editing)
    function key(e: KeyboardEvent) {
      if (doc?.querySelector('dialog[open]')) return
      if (e.key === 'Escape' && !arranging) escape()
      if ((e.ctrlKey || e.metaKey) && ['KeyZ', 'KeyY'].includes(e.code)) {
        e.preventDefault()
        window.dispatchEvent(new KeyboardEvent('keydown', e))
      }
    }
    doc.addEventListener('keydown', key)
    return () => doc.removeEventListener('keydown', key)
  }, [doc, editing, escape, arranging])
  function choose(e: MouseEvent) {
    if ((e.target as Element).matches('.c-lists-info, .cc-2a, .cc-2a>.c-column')) return
    e.preventDefault()

    if (arranging) return
    const a = actionFor(e.target as Element, editing)
    if (a?.jump) navigate(a.jump)
    else if (a?.tool) inspect(a.tool, a.field)
  }

  return (
    <>
      <iframe
        title="Предпросмотр Shikimori"
        srcDoc={html}
        onLoad={(e) => setDoc(e.currentTarget.contentDocument!)}
      />
      {doc &&
        createPortal(
          <>
            <style>{foundation}</style>
            <style>{previewBase}</style>
            {overrides.map(([name, css]) => (
              <style key={name}>{css}</style>
            ))}
          </>,
          doc.head,
        )}
      {doc &&
        createPortal(
          page === 'franchise' ? (
            <Franchise open={(id) => navigate(id)} />
          ) : (
            <div className="demo-root" key={page} onClick={choose}>
              <Menu name="Профиль" signed={signed} setSigned={setSigned} />
              <section className="l-page">
                {page === 'profile' ? (
                  <Profile accent={s.accent} signed={signed} />
                ) : page === 'list' || page === 'mangaList' ? (
                  <List manga={page === 'mangaList'} frost={frost} />
                ) : page === 'title' || page === 'mangaTitle' || page === 'novelTitle' ? (
                  <Title
                    type={page === 'title' ? 'Аниме' : page === 'mangaTitle' ? 'Манга' : 'Ранобэ'}
                  />
                ) : page === 'info' ? (
                  <About />
                ) : page === 'moderation' ? (
                  <Moderation />
                ) : page === 'reco' ? (
                  <Recommendations signed={signed} />
                ) : (
                  <Extra key={page} page={page} signed={signed} />
                )}
              </section>
              {page === 'profile' && <Feedback />}
            </div>
          ),
          doc.body,
        )}
      {doc && arranging && <Arrange doc={doc} s={s} change={change} exit={escape} />}
    </>
  )
}
