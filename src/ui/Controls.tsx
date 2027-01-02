import { kiriko } from '../theme/kiriko'
import { yomi } from '../theme/yomi'
import { matsuri } from '../theme/matsuri'
import { shio, render } from '../theme/shio'
import { ornamentImage } from '../theme/ornaments'
import { Layouts } from './Layouts'
import { Cover } from './Cover'
import { Palette } from './Palette'
import { FromCover } from './FromCover'
import { useEffect, useRef, useState } from 'react'
import { Check, CloudCheck, CloudOff, RotateCcw, ChevronDown, X } from 'lucide-react'
import {
  avatarShapes,
  sceneGroups,
  schemeOf,
  sumiEnabled,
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
import { sceneImages, sceneNames } from '../theme/landscapes'
import { contrast } from '../theme/compile'
import { tools, type Tool } from './tools'
import type { Editor } from './useEditor'

const iconSets = { Shio: shio, Kiriko: kiriko, Matsuri: matsuri, Yomi: yomi }
const samples = {
  Shio: ['Лунный прилив', 'У берега тихо. На воде дрожит свет.'],
  Kiriko: ['Грани света', 'Луна дробится в стекле Эдо.'],
  Matsuri: ['Ночной фестиваль', 'Вдоль реки зажигают фонарики.'],
  Yomi: ['Ночная процессия', 'За воротами мелькнул лисий огонь.'],
}
const iconGroups = {
  Сдержанные: ['Shio', 'Kiriko'],
  Сюжетные: ['Matsuri', 'Yomi'],
} as const
const pairs = {
  Shio: ['Nagi Sora', 'Nagi Kaku', defaults.titleWeight],
  Kiriko: ['Nagi Nami', 'Nagi Tsuki', 610],
  Matsuri: ['Nagi Mochi', 'Nagi Raijin', 650],
  Yomi: ['Nagi Kairo', 'Nagi Fude', 600],
} as const
const fontGroups = {
  Нейтральные: ['Nagi Sora', 'Nagi Nami', 'Manrope'],
  Геометрические: ['Nagi Kaku', 'Nagi Kairo'],
  'С засечками': ['Nagi Tsuki'],
  Рукописные: ['Nagi Mochi', 'Nagi Fude'],
  Акцентные: ['Nagi Raijin'],
} as const
const proofIcons = ['shiki-gate', 'grid', 'book', 'user', 'heart', 'bell', 'search'] as const
const glyphSample = (set: Settings['iconSet'], key: (typeof proofIcons)[number]) =>
  'url("data:image/svg+xml;base64,' +
  btoa(render(iconSets[set], key)) +
  '") center/contain no-repeat'
const proofs = options.iconSet.map((set) => ({
  set,
  images: proofIcons.map((key) => glyphSample(set, key)),
}))

type FontRole = 'textFace' | 'titleFace'
function FontPicker({
  role,
  label,
  s,
  change,
}: { role: FontRole; label: string } & Pick<Editor, 's' | 'change'>) {
  const ref = useRef<HTMLDialogElement>(null)
  const [sample, setSample] = useState('')
  const weight = role === 'textFace' ? 500 : s.titleWeight
  const placeholder = role === 'textFace' ? 'Луна над Киото' : 'Наги'
  return (
    <>
      <button
        type="button"
        data-option={role}
        className="font-trigger"
        aria-haspopup="dialog"
        aria-label={label + ', ' + s[role]}
        onClick={() => {
          ref.current?.showModal()
          ref.current?.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.focus()
        }}
      >
        <span>
          {label}
          <strong>{s[role]}</strong>
        </span>
        <span style={{ fontFamily: s[role], fontWeight: weight }} aria-hidden="true">
          Аа
        </span>
        <ChevronDown size={16} />
      </button>
      <dialog
        ref={ref}
        className="font-gallery"
        aria-label={label}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close()
        }}
      >
        <div className="font-inner">
          <div className="font-bar">
            <div className="dialog-title">
              <h2>{label}</h2>
              <button
                type="button"
                className="icon-btn"
                aria-label="Закрыть выбор шрифта"
                onClick={() => ref.current?.close()}
              >
                <X size={19} />
              </button>
            </div>
            <input
              type="text"
              placeholder="Примерить свой текст"
              aria-label="Текст для сравнения"
              value={sample}
              maxLength={36}
              onChange={(e) => setSample(e.target.value)}
            />
          </div>
          {Object.entries(fontGroups).map(([group, names]) => {
            const allowed = names.filter((name) => options[role].some((option) => name === option))
            return (
              allowed.length > 0 && (
                <div key={group} role="group" aria-label={group} className="font-section">
                  <h3>{group}</h3>
                  <div className="font-tiles" data-comparing={sample.trim().length > 8}>
                    {allowed.map((name) => (
                      <button
                        type="button"
                        key={name}
                        aria-label={name}
                        aria-pressed={s[role] === name}
                        onClick={() => {
                          change({ [role]: name })
                          ref.current?.close()
                        }}
                      >
                        <span style={{ fontFamily: name, fontWeight: weight }}>
                          {sample.trim() || placeholder}
                        </span>
                        <small>
                          {name}
                          {s[role] === name && <Check size={14} />}
                        </small>
                      </button>
                    ))}
                  </div>
                </div>
              )
            )
          })}
        </div>
      </dialog>
    </>
  )
}
function TypePanel({ s, change }: Editor) {
  const [textFace, titleFace, titleWeight] = pairs[s.iconSet]
  return (
    <>
      <div className="font-proof" style={{ color: s.text, background: s.card }}>
        <div className="glyph-proof" style={{ color: s.accent }} aria-hidden="true">
          {proofs
            .find((p) => p.set === s.iconSet)!
            .images.map((mask, i) => (
              <i key={i} style={{ mask }} />
            ))}
        </div>
        <strong style={{ fontFamily: s.titleFace, fontWeight: s.titleWeight }}>
          {samples[s.iconSet][0]}
        </strong>
        <div style={{ fontFamily: s.textFace }}>{samples[s.iconSet][1]}</div>
        <small style={{ fontFamily: s.textFace, color: s.muted }}>
          Nagi · Аа Бб Ёё · 0123456789
        </small>
      </div>
      <div
        className="collection-picker"
        data-option="iconSet"
        role="group"
        aria-label="Набор иконок"
      >
        {Object.entries(iconGroups).map(([group, names]) => (
          <div key={group}>
            <h3>{group}</h3>
            <div className="icon-choices">
              {names.map((set) => (
                <button
                  type="button"
                  key={set}
                  aria-pressed={s.iconSet === set}
                  onClick={() => change({ iconSet: set })}
                >
                  <span>{set}</span>
                  <span className="glyph-proof" aria-hidden="true">
                    {proofs
                      .find((p) => p.set === set)!
                      .images.filter((_, i) => [0, 2, 3, 4].includes(i))
                      .map((mask, i) => (
                        <i key={i} style={{ mask }} />
                      ))}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <h3 className="legend-title">Шрифты</h3>
      <FontPicker role="textFace" label="Основной текст" s={s} change={change} />
      <FontPicker role="titleFace" label="Заголовки и имя" s={s} change={change} />
      <button className="type-pair" onClick={() => change({ textFace, titleFace, titleWeight })}>
        <span>Шрифты для {s.iconSet}</span>
        <span>
          {textFace.slice(5)} + {titleFace.slice(5)}
        </span>
      </button>
    </>
  )
}

type Props = {
  device: number
  setDevice: (value: number) => void
  arrange: () => void
  editor: Editor
  reset: () => void
  tool: Tool
  select: (id: Tool, field?: string) => void
  focus?: { field: string }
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
  close,
}: Props) {
  const { s, change, saved } = editor
  const preset = defaults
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
    const details = item?.closest('details')
    if (details) details.open = true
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
          {['height', 'gap'].includes(k) && s[k] === defaults[k] ? 'Авто' : s[k] + unit}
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
              {id === 'palette' && <h2 className="tool-group">Оформление</h2>}
              {id === 'layouts' && <h2 className="tool-group">Профиль</h2>}
              {id === 'interface' && <h2 className="tool-group">Страницы сайта</h2>}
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
                    <>
                      {slider('gap', 'Между блоками')}
                      <Layouts
                        s={s}
                        change={change}
                        mobile={device === 2}
                        select={setDevice}
                        arrange={arrange}
                      />
                    </>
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
                      {choice('sumiCover', 'Обработка Суми')}
                      <p>
                        Тонирует фото в цвета схемы или добавляет переход от акцента к цвету туши на
                        иллюстрации. «По основе» включает эффект только в Суми.
                      </p>
                      {!s.cover && !s.coverData && switches('horizon')}
                      {!s.cover && !s.coverData && s.horizon && (
                        <div
                          className="scene-picker"
                          role="group"
                          aria-label="Иллюстрация Nagi"
                          data-option="landscape"
                        >
                          <button
                            aria-pressed={s.landscape === 'По основе'}
                            onClick={() => change({ landscape: 'По основе' })}
                          >
                            По основе
                          </button>
                          {Object.entries(sceneGroups).map(([group, names]) => (
                            <div key={group} role="group" aria-label={group}>
                              <strong>{group}</strong>
                              {names.map((landscape) => (
                                <button
                                  key={landscape}
                                  aria-pressed={s.landscape === landscape}
                                  onClick={() => change({ landscape })}
                                >
                                  <span style={{ background: s.header }}>
                                    <i
                                      style={{
                                        maskImage: sceneImages[sceneNames[landscape]],
                                        background: s.accent,
                                      }}
                                    />
                                  </span>
                                  {landscape}
                                </button>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                      {(s.cover || s.coverData || s.horizon) &&
                        (s.motion ? (
                          switches('coverMotion')
                        ) : (
                          <p>Движение обложки отключено в разделе «Карточки и анимации».</p>
                        ))}
                      {(s.cover || s.coverData) && <FromCover {...editor} />}
                      {slider('height', 'Высота на компьютере')}
                      {(s.cover || s.coverData) && (
                        <>
                          {slider('position', 'Кадр по вертикали', '%')}
                          {switches('gradientEnabled')}
                          {s.gradientEnabled && slider('coverGradient', 'Градиент', '%')}
                          {choice('coverTone', 'Свет и тень')}
                          {slider('coverDim', s.coverTone, '%')}
                          <p>При 0% яркость изображения остаётся исходной.</p>
                        </>
                      )}
                      <details className="seed-box">
                        <summary>Обложка на телефоне</summary>
                        {slider('mobileHeight', 'Высота на телефоне')}
                        {(s.cover || s.coverData) && (
                          <>{slider('mobileY', 'Кадр на телефоне', '%')}</>
                        )}
                      </details>
                    </>
                  )}
                  {id === 'avatar' && (
                    <>
                      <div
                        className="shape-grid"
                        data-option="shape"
                        role="group"
                        aria-label="Форма аватара"
                      >
                        {options.shape.map((shape) => (
                          <button
                            key={shape}
                            aria-label={shape}
                            aria-pressed={s.shape === shape}
                            onClick={() => change({ shape })}
                          >
                            <span aria-hidden style={{ borderRadius: avatarShapes[shape] }} />
                            {shape === 'Скруглённый квадрат' ? 'Скруглённый' : shape}
                          </button>
                        ))}
                      </div>
                      {switches('avatarFrame')}
                      <h3 className="legend-title">Действия на обложке</h3>
                      <div
                        className="action-styles"
                        role="group"
                        aria-label="Кнопки на обложке"
                        data-option="profileActions"
                      >
                        {options.profileActions.map((style) => (
                          <button
                            key={style}
                            aria-pressed={style === s.profileActions}
                            onClick={() => change({ profileActions: style })}
                          >
                            <span aria-hidden>
                              {[0, 1, 2, 3].map((i) => (
                                <i key={i} />
                              ))}
                            </span>
                            {style}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {id === 'blocks' && (
                    <>
                      <h3 className="legend-title">Списки и история</h3>
                      {switches('stats')}
                      {s.stats && (
                        <p>На телефоне смахните список аниме влево, чтобы увидеть мангу.</p>
                      )}
                      {switches('history')}
                      {s.history && choice('historyMode', 'Вид истории')}
                      {switches('activity')}
                      {s.activity && choice('activityMode', 'График активности')}
                      {s.activity && (
                        <p>
                          На телефоне смахните время просмотра влево, чтобы увидеть график
                          активности.
                        </p>
                      )}
                      <h3 className="legend-title">Друзья и клубы</h3>
                      {switches('friends', 'clubs')}
                      {(s.friends || s.clubs) && (
                        <>
                          {choice('socialMode', 'Общий вид')}
                          <p>
                            {s.socialMode === 'Список'
                              ? 'До 4 строк в каждом блоке.'
                              : s.socialMode === 'Аватары'
                                ? 'До 6 аватаров в ряд. На телефоне до 4.'
                                : 'До 6 карточек в каждом блоке. На телефоне и в узких блоках до 4.'}
                            {s.friends &&
                              s.clubs &&
                              ' На телефоне смахните друзей влево, чтобы увидеть клубы.'}
                          </p>
                        </>
                      )}
                      <h3 className="legend-title">Коллекции</h3>
                      {switches('favorites', 'achievements')}
                      {(s.favorites || s.achievements) &&
                        choice('extrasMode', 'Избранное и награды')}
                      <h3 className="legend-title">Описание и лента</h3>
                      {switches('about')}
                      {s.about && (
                        <p>
                          «Обо мне» показывает описание из профиля Shikimori. Оно перемещается
                          вместе с лентой и остаётся видимым, если отключить комментарии.
                        </p>
                      )}
                      {switches('comments')}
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
                            history: true,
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
                  {id === 'typography' && (
                    <>
                      <TypePanel {...editor} />
                      {slider('titleWeight', 'Насыщенность заголовков', '')}
                    </>
                  )}
                  {id === 'appearance' && (
                    <>
                      {slider('radius', 'Скругление карточек')}
                      {switches('glass')}
                      <p>
                        Блики в углах карточек и обложки, размытие под выпадающими меню на
                        компьютере.
                      </p>
                      {switches('motion')}
                      <p>Плавные переходы учитывают системное ограничение движения.</p>
                    </>
                  )}
                  {id === 'decor' && (
                    <>
                      {choice('sumiDecor', 'Узор на карточках')}
                      <p>
                        «По основе» добавляет узор только в Суми. Выберите «Включить», чтобы
                        использовать его в любой палитре.
                      </p>
                      {sumiEnabled(s, 'sumiDecor') && (
                        <div
                          className="pattern-list"
                          data-option="ornament"
                          role="group"
                          aria-label="Узор"
                        >
                          {options.ornament.map((ornament) => (
                            <button
                              key={ornament}
                              aria-pressed={ornament === s.ornament}
                              onClick={() => change({ ornament })}
                            >
                              <span
                                aria-hidden
                                style={{
                                  backgroundImage: ornamentImage(ornament, '#efadbe', 0.88),
                                }}
                              />
                              {ornament}
                            </button>
                          ))}
                        </div>
                      )}
                      <button className="link" onClick={() => select('cover', 'sumiCover')}>
                        Обработка обложки Суми
                      </button>
                    </>
                  )}
                  {id === 'interface' && (
                    <>
                      {choice('menuLabels', 'Заголовки меню')}
                      {switches('sticky')}
                      <p>
                        На компьютере меню остаётся сверху при прокрутке. На телефоне панель
                        находится внизу.
                      </p>
                      {choice('searchMode', 'Поиск на телефоне')}
                      <p>
                        {s.searchMode === 'Сбоку'
                          ? 'Лупа у правого края экрана. В списках кнопка фильтров находится выше.'
                          : 'Лупа в центре нижней панели между разделами и профилем.'}
                      </p>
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
