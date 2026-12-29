import { Layouts } from './Layouts'
import { Cover } from './Cover'
import { Palette } from './Palette'
import { FromCover } from './FromCover'
import { useEffect, useRef, useState } from 'react'
import { CloudCheck, CloudOff, RotateCcw, ChevronDown, X } from 'lucide-react'
import {
  avatarShapes,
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
import { sceneImages, sceneKey } from '../theme/landscapes'
import { contrast } from '../theme/compile'
import { tools, type Tool } from './tools'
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
                        пейзаже. «По основе» включает эффект только в Суми.
                      </p>
                      {!s.cover && !s.coverData && switches('horizon')}
                      {!s.cover && !s.coverData && s.horizon && (
                        <div
                          className="scene-picker"
                          role="group"
                          aria-label="Пейзаж"
                          data-option="landscape"
                        >
                          {options.landscape.map((landscape) => (
                            <button
                              key={landscape}
                              aria-pressed={s.landscape === landscape}
                              onClick={() => change({ landscape })}
                            >
                              {landscape !== 'По основе' && (
                                <span style={{ background: s.header }}>
                                  <i
                                    style={{
                                      maskImage: sceneImages[sceneKey({ ...s, landscape })],
                                      background: s.accent,
                                    }}
                                  />
                                </span>
                              )}
                              {landscape}
                            </button>
                          ))}
                        </div>
                      )}
                      {(s.cover || s.coverData) && <FromCover {...editor} />}
                      {slider('height', 'Высота на компьютере')}
                      {(s.cover || s.coverData) && (
                        <>
                          {slider('position', 'Кадр по вертикали', '%')}
                          {s.gradientEnabled && slider('coverGradient', 'Градиент', '%')}
                          {choice('coverTone', 'Свет и тень')}
                          {slider('coverDim', s.coverTone, '%')}
                          <p>При 0% яркость изображения остаётся исходной.</p>
                        </>
                      )}
                      <details className="seed-box">
                        <summary>Дополнительно</summary>
                        {slider('mobileHeight', 'Высота на телефоне')}
                        {(s.cover || s.coverData) && (
                          <>
                            {slider('mobileY', 'Кадр на телефоне', '%')}
                            {switches('gradientEnabled')}
                          </>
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
                    </>
                  )}
                  {id === 'blocks' && (
                    <>
                      <h3 className="legend-title">Списки и история</h3>
                      {switches('stats')}
                      {s.stats && (
                        <p>На телефоне смахните список аниме влево, чтобы увидеть мангу.</p>
                      )}
                      {slider('gap', 'Между блоками')}
                      {s.history && choice('historyMode', 'История')}
                      {switches('history', 'activity')}
                      {s.activity && choice('activityMode', 'График активности')}
                      {s.activity && (
                        <p>
                          На телефоне смахните время просмотра влево, чтобы увидеть график
                          активности.
                        </p>
                      )}
                      <h3 className="legend-title">Общение и коллекции</h3>
                      {switches('friends', 'clubs', 'favorites', 'achievements')}
                      {s.friends && choice('socialMode', 'Вид друзей')}
                      {s.clubs && choice('clubMode', 'Вид клубов')}
                      {(s.friends || s.clubs) && (
                        <p>
                          До 6 друзей и 4 клубов без прокрутки. На узких карточках видны до 4
                          друзей.
                          {s.friends &&
                            s.clubs &&
                            ' На телефоне смахните друзей влево, чтобы увидеть клубы.'}
                        </p>
                      )}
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
                  {id === 'interface' && (
                    <>
                      <div className="row">
                        Шрифт <b>Manrope</b>
                      </div>
                      {slider('radius', 'Скругление карточек')}
                      {choice('sumiDecor', 'Декор Суми')}
                      <p>
                        Тонкие блики на карточках и узор волн. Можно включить на любой основе
                        независимо от обработки обложки.
                      </p>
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
