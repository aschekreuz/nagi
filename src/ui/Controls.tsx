import { Layouts } from './Layouts'
import { Cover } from './Cover'
import { orderFor, visibleGroups } from '../theme/rows'
import { Palette } from './Palette'
import { StatusCards } from './StatusCards'
import { Fonts } from './Fonts'
import { FromCover } from './FromCover'
import { useEffect, useRef, useState } from 'react'
import { CloudCheck, CloudOff, RotateCcw, ChevronDown, X } from 'lucide-react'
import {
  schemeOf,
  customColors,
  defaults,
  colors,
  keys,
  blocks,
  ranges,
  options,
  type Color,
  type Settings,
} from '../theme/model'
import { contrast } from '../theme/compile'
import { contentTab, tools, type Tool, type Page } from './tools'
import type { Editor } from './useEditor'

type Props = {
  device: number
  setDevice: (value: number) => void
  arrange: () => void
  editor: Editor
  reset: () => void
  tool: Tool
  select: (id: Tool, field?: string) => void
  focus?: { field: string }
  page: Page
  navigate: (page: Page) => void
  close: () => void
}
function Swatch({ field, s, change }: { field: Color } & Editor) {
  const [draft, setDraft] = useState<string>()
  const label = colors[field]
  return (
    <div className="row">
      <label htmlFor={field}>{label}</label>
      <div className="hex">
        <input
          type="color"
          aria-label={'Цвет · ' + label}
          value={s[field]}
          onChange={(e) => change({ [field]: e.target.value }, field)}
        />
        <input
          id={field}
          spellCheck={false}
          value={draft ?? s[field]}
          maxLength={7}
          onFocus={(e) => e.target.select()}
          onBlur={() => setDraft(undefined)}
          onKeyDown={(e) => {
            if (['Enter', 'Escape'].includes(e.key)) e.currentTarget.blur()
          }}
          onChange={(e) => {
            setDraft(e.target.value)
            const hex = '#' + e.target.value.replace(/^#/, '').toLowerCase()
            if (/^#[a-f0-9]{6}$/.test(hex)) change({ [field]: hex }, field)
          }}
        />
      </div>
    </div>
  )
}
export function Controls({
  device,
  setDevice,
  arrange,
  editor,
  reset,
  tool,
  select,
  focus,
  page,
  navigate,
  close,
}: Props) {
  const { s, change, saved } = editor
  const preset = defaults
  const desktop = visibleGroups(s, false)
  const separated =
    desktop.includes('stats') &&
    desktop.includes('social') &&
    Math.abs(desktop.indexOf('stats') - desktop.indexOf('social')) > 1
  function groupLists() {
    const order = orderFor(s, false)
    order.splice(order.indexOf('social'), 1)
    order.splice(order.indexOf('stats') + 1, 0, 'social')
    change({ order: order.join() })
  }
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = wrap.current!
    if (tool === 'palette' && !focus) {
      el.scrollTop = 0
      return
    }
    const item = el.querySelector<HTMLElement>(
      '[data-tool="' + tool + '"] [data-option="' + focus?.field + '"]',
    )
    const target = item ?? el.querySelector<HTMLElement>('[data-tool="' + tool + '"]')
    if (target) el.scrollTop = target.offsetTop - (item ? 80 : 0)
    if (item)
      item.animate([{ backgroundColor: '#51333f' }, { backgroundColor: 'transparent' }], {
        duration: 1400,
      })
  }, [focus, tool])
  const slider = (k: keyof typeof ranges, label: string, unit = ' px') => (
    <div className="slider" data-option={k}>
      <div className="between">
        <label htmlFor={k}>{label}</label>
        <button
          title="Вернуть исходное значение"
          disabled={s[k] === preset[k]}
          onClick={() => change({ [k]: preset[k] })}
        >
          {s[k] !== preset[k] && <RotateCcw size={12} />}
          {['height', 'avatarSize', 'gap'].includes(k) && s[k] === defaults[k]
            ? 'Авто'
            : s[k] + unit}
        </button>
      </div>
      <input
        type="range"
        id={k}
        min={ranges[k][0]}
        max={ranges[k][1]}
        value={s[k]}
        onChange={(e) => change({ [k]: Number(e.target.value) }, k)}
      />
    </div>
  )
  const switches = (...fields: (keyof typeof blocks)[]) =>
    fields.map((k) => (
      <label key={k} className="row" data-option={k}>
        {blocks[k]}
        <input
          type="checkbox"
          role="switch"
          checked={s[k]}
          onChange={(e) => change({ [k]: e.target.checked })}
        />
      </label>
    ))
  const choice = (k: keyof typeof options, label: string) => (
    <label className="row" data-option={k}>
      {label}
      <select value={s[k]} onChange={(e) => change({ [k]: e.target.value })}>
        {options[k].map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  )
  return (
    <aside>
      <div className="panel-title">
        <h1>Настройки</h1>
        <button title="Сбросить настройки" onClick={reset}>
          <RotateCcw size={15} />
          Сбросить
        </button>
        <button className="close" title="Закрыть настройки" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <div className="scroll" ref={wrap}>
        {(Object.keys(tools) as (keyof typeof tools)[]).map((id) => {
          const [title, Icon] = tools[id]
          return (
            <section key={id} data-tool={id}>
              <button
                className="section"
                aria-expanded={tool === id}
                onClick={() => select(tool === id ? 'closed' : id)}
              >
                <Icon size={18} />
                {title}
                {id === 'palette' && <small>{customColors(s) ? 'Своя' : s.scheme}</small>}
                <ChevronDown size={16} />
              </button>
              {id === 'palette' && tool === 'palette' && (
                <>
                  <Palette {...editor} openCover={() => select('cover', 'cover')} />
                </>
              )}
              {tool === id && (
                <div className="body">
                  {id === 'layouts' && (
                    <Layouts
                      s={s}
                      change={change}
                      mobile={device === 2}
                      select={setDevice}
                      arrange={arrange}
                    />
                  )}
                  {id === 'palette' && (
                    <>
                      <details className="color-details">
                        <summary>Настроить цвета вручную</summary>
                        {Math.min(
                          contrast(s.text, s.card),
                          contrast(s.text, s.header),
                          contrast(s.text, s.page),
                          contrast(s.accent, s.card),
                        ) < 4.5 && (
                          <p role="alert">
                            Низкий контраст текста или ссылок. Попробуйте изменить фон или цвет
                            текста.
                          </p>
                        )}
                        {keys.map((k) => (
                          <Swatch key={k} field={k} {...editor} />
                        ))}
                        <button className="link" onClick={() => change(schemeOf(s))}>
                          <RotateCcw size={14} />
                          Вернуть цвета «{s.scheme}»
                        </button>
                      </details>
                    </>
                  )}
                  {id === 'home' && (
                    <>
                      {choice('homeSize', 'Размер постеров')}
                      {switches(
                        'homeHot',
                        'homeShows',
                        'homeSections',
                        'homeNews',
                        'homeCommunity',
                        'homeUpdates',
                      )}
                      <p>Порядок и наполнение подборок зависят от того, что загрузил Shikimori.</p>
                    </>
                  )}
                  {id === 'cover' && (
                    <>
                      <Cover {...editor} />
                      {!s.cover && !s.coverData && switches('horizon')}
                      {(s.cover || s.coverData) && <FromCover {...editor} />}
                      {slider('height', 'Высота шапки')}
                      {(s.cover || s.coverData) && (
                        <>
                          {slider('coverGradient', 'Градиент', '%')}
                          {slider('coverDim', 'Затемнение', '%')}
                          <p>
                            Градиент усиливает тень под ником слева. Затемнение действует на всю
                            обложку.
                          </p>
                          {choice('coverFit', 'Масштаб')}
                          {slider('position', 'Кадр по вертикали', '%')}
                          {slider('mobileY', 'Кадр на телефоне', '%')}
                          <p>Сдвиг виден, когда изображение обрезается сверху или снизу.</p>
                        </>
                      )}
                    </>
                  )}
                  {id === 'avatar' && (
                    <>
                      {choice('shape', 'Форма аватара')}
                      {slider('avatarSize', 'Размер аватара')}

                      <p>
                        Подпись в углу шапки принимает акцентный цвет темы. Аватар уменьшается на
                        узких экранах.
                      </p>
                    </>
                  )}
                  {id === 'blocks' && (
                    <>
                      <h3 className="legend-title">Списки и история</h3>
                      {choice('grouping', 'Списки в профиле')}
                      <p>
                        {s.grouping === 'Вкладки'
                          ? 'На телефоне листайте списки свайпом, как время и активность. На компьютере выберите вкладку кликом или наведением.'
                          : 'У каждого списка своя карточка. На телефоне они идут друг под другом.'}
                      </p>
                      {s.grouping === 'Вкладки' && separated && (
                        <button className="link" onClick={groupLists}>
                          На ПК поставить контакты рядом со списками
                        </button>
                      )}
                      {switches('stats')}
                      {s.stats && <StatusCards {...editor} />}
                      {slider('gap', 'Между блоками')}
                      {s.history && choice('historyMode', 'История')}
                      {(s.friends || s.clubs) && (
                        <>
                          {choice('contacts', 'Друзья и клубы')}
                          {s.friends && choice('socialMode', 'Вид друзей')}
                          {s.clubs && choice('clubMode', 'Вид клубов')}
                          <p>
                            {s.contacts === 'Раздельно'
                              ? 'В «Порядке блоков» друзей и клубы можно перемещать по отдельности.'
                              : 'Друзья и клубы занимают одну карточку. На телефоне переключайте их свайпом.'}
                          </p>
                        </>
                      )}
                      {switches('history', 'lifetime', 'activity')}
                      {s.lifetime && s.activity && (
                        <p>
                          На телефоне смахните время просмотра влево, чтобы увидеть график
                          активности.
                        </p>
                      )}
                      <h3 className="legend-title">Общение и коллекции</h3>
                      {switches('friends', 'clubs', 'favorites', 'achievements')}
                      {(s.favorites || s.achievements) &&
                        choice('extrasMode', 'Избранное и награды')}
                      {switches('about', 'comments')}
                      {s.about && (
                        <p>
                          «Обо мне» показывает описание из профиля Shikimori. Оно перемещается
                          вместе с лентой и остаётся видимым, если отключить комментарии.
                        </p>
                      )}
                      {s.comments && slider('feedHeight', 'Высота ленты до')}
                      <p>
                        Прокручиваются только комментарии. Заголовок и поле ввода остаются на месте.
                        Комментарии доступны, если их показывает Shikimori.
                      </p>
                      <button
                        className="link"
                        onClick={() =>
                          change({
                            stats: true,
                            hideAnime: 0,
                            hideManga: 0,
                            history: true,
                            lifetime: true,
                            activity: true,
                            friends: true,
                            clubs: true,
                            favorites: true,
                            achievements: true,
                            about: true,
                            comments: true,
                          })
                        }
                      >
                        Показать все блоки
                      </button>
                    </>
                  )}
                  {id === 'interface' && (
                    <>
                      <Fonts {...editor} />
                      {slider('radius', 'Скругление карточек')}
                      {choice('menuLabels', 'Заголовки меню')}
                      <p>Оформление групп в меню «Разделы» и в меню профиля.</p>
                      {choice('searchMode', 'Поиск на телефоне')}
                      {switches('sticky', 'motion')}
                      <p>
                        Плавная смена вкладок, появление меню и подсветка ссылок. Учитывается
                        системное уменьшение движения.
                      </p>
                      <p>
                        Закреплённое меню остаётся у верхнего края при прокрутке. На телефоне меню
                        находится внизу.
                      </p>
                    </>
                  )}
                  {id === 'content' && (
                    <>
                      <div className="tabs">
                        {(['list', 'title', 'reco'] as Page[]).map((p, i) => (
                          <button
                            key={p}
                            aria-pressed={p === contentTab(page)}
                            onClick={() => navigate(p)}
                          >
                            {['Список', 'Тайтл', 'Подбор'][i]}
                          </button>
                        ))}
                      </div>
                      {contentTab(page) === 'list' && (
                        <>
                          {choice('listMode', 'Вид списка')}
                          {switches('listScores', 'listNotes')}
                          <p>
                            «Таблица» и «Плитки» меняют вид строк списка. Для обложек выберите
                            значок сетки рядом с поиском на Shikimori.
                          </p>
                        </>
                      )}
                      {contentTab(page) === 'title' && (
                        <>
                          {switches('titleDescription', 'titleCast', 'titleReviews')}
                          <p>Выберите разделы для страницы аниме или манги.</p>
                        </>
                      )}
                      {page === 'reco' && (
                        <>
                          {switches('recoGenres', 'recoHints')}
                          <p>
                            Кнопки в примере переключают условные тайтлы. На вашем сайте
                            рекомендации зависят от профиля.
                          </p>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>
      <div className="saved">
        {saved ? <CloudCheck size={17} /> : <CloudOff size={17} />}
        {saved ? 'Сохранено в браузере' : 'Нет доступа к хранилищу'}
      </div>
    </aside>
  )
}
