import { mountFrost } from '../../userscripts/frost/editor'
import { Fragment, useLayoutEffect, useState, useRef, useEffect, memo } from 'react'
import { RailButton } from './Community'
import { statuses } from '../theme/model'
import { avatar, poster, titles } from './data'
import { Entries } from './Home'

const groups = [...statuses, { type: 'rewatching', anime: 'Пересматриваю', manga: 'Перечитываю' }]
const sequence = [0, 1, 5, 2, 3, 4]
const count = [5, 3, 11, 2, 2, 1]
const genres = ['Фэнтези', 'Комедия', 'Драма']
const chartTitles = { scores: 'Оценки', types: 'Типы', ratings: 'Рейтинги' }
function Chart({
  id,
  labels,
  values,
}: {
  id: keyof typeof chartTitles
  labels: string[]
  values: number[]
}) {
  const max = Math.max(1, ...values)
  const stats = values.map((value, i) => ({ name: labels[i], value })).filter((s) => s.value > 0)
  return (
    <div className={id + ' block'}>
      <div className="subheadline m5">{chartTitles[id]}</div>
      <div id={id} data-stats={JSON.stringify(stats)} className="bar simple horizontal">
        {stats.map(({ name, value }) => {
          const percent = Math.floor((10000 * value) / max) / 100
          return (
            <div className="line" key={name}>
              <div className="x_label">{name}</div>
              <div className="bar-container">
                <div
                  className={
                    'bar s' +
                    (percent > 80 ? 0 : percent > 60 ? 1 : percent > 30 ? 2 : 3) +
                    (value ? ' min' : '')
                  }
                  title={String(value)}
                  style={{ width: percent + '%' }}
                >
                  <div className={value > 99 ? 'value mini' : 'value'}>
                    {percent > 20 ? value : ''}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TypeFilter({
  items,
  selected,
  change,
}: {
  items: string[]
  selected: string[]
  change: (values: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const field = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) {
      setQuery('')
      return
    }
    if (!field.current) return
    const doc = field.current.ownerDocument
    function outside(e: PointerEvent) {
      if (!field.current?.contains(e.target as Node)) setOpen(false)
    }
    doc.addEventListener('pointerdown', outside)
    return () => doc.removeEventListener('pointerdown', outside)
  }, [open])
  return (
    <div className="c-ms-field" onClick={(e) => e.stopPropagation()}>
      <div className="c-ms-title">Тип</div>
      <div
        ref={field}
        className="c-ms"
        data-field="kind"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            e.stopPropagation()
            setOpen(false)
            toggle.current?.focus()
          }
        }}
      >
        <button
          ref={toggle}
          type="button"
          className="c-ms-control"
          aria-label="Тип"
          aria-expanded={open}
          aria-controls="preview-kinds"
          onClick={() => setOpen(!open)}
        >
          <span className="c-ms-chips">
            {selected.length ? (
              selected.map((k) => (
                <span className="c-ms-chip" key={k}>
                  {k}
                </span>
              ))
            ) : (
              <span className="c-ms-placeholder">Любой</span>
            )}
          </span>
          <span className="c-ms-caret" />
        </button>
        <div className="c-ms-dropdown" id="preview-kinds" hidden={!open}>
          <input
            className="c-ms-search"
            type="search"
            aria-label="Поиск по типам"
            placeholder="Поиск…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="c-ms-options" role="group" aria-label="Типы">
            {items
              .filter((item) => item.toLowerCase().includes(query.trim().toLowerCase()))
              .map((item) => {
                const active = selected.includes(item)
                return (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={active}
                    className={'c-ms-option' + (active ? ' is-on' : '')}
                    onClick={() =>
                      change(active ? selected.filter((v) => v !== item) : [...selected, item])
                    }
                  >
                    <span className="c-ms-option-mark" />
                    {item}
                  </button>
                )
              })}
          </div>
        </div>
      </div>
    </div>
  )
}

type EntryFields = {
  tab: number
  score: number
  current: number
  volumes: number
  repeat: number
  note: string
}

type LibraryRow = EntryFields & {
  id: number
  name: string
  total: number
  studio: string
  category: string
  type: string
}

function RateEditor({
  row,
  frost,
  modal,
  manga,
  labels,
  close,
  save,
}: {
  row: LibraryRow
  frost: boolean
  modal: boolean
  manga: boolean
  labels: string[]
  close: () => void
  save: (edit: EntryFields | null) => void
}) {
  const form = useRef<HTMLFormElement>(null)
  const popup = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    if (frost) return mountFrost(form.current!)
  }, [frost])
  useLayoutEffect(() => {
    const dialog = popup.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])
  function finish(change?: EntryFields | null) {
    const el = form.current!
    if (el.classList.contains('animated-collapse')) return
    const surface = popup.current?.querySelector('.inner') || el.closest('tr')!
    el.classList.add('animated-collapse')
    function complete() {
      if (form.current !== el) return
      if (change === undefined) close()
      else save(change)
    }
    // Let the same CSS that collapses a Shikimori row drive the preview.
    // With motion disabled there is no transition to await.
    const exit = surface.getAnimations().map((animation) => animation.finished)
    if (!exit.length) return complete()
    const deadline = window.setTimeout(complete, 260)
    void Promise.allSettled(exit).then(() => {
      window.clearTimeout(deadline)
      complete()
    })
  }
  const [note, setNote] = useState(row.note)
  const length = Array.from(note).length
  const number = (key: string, label: string, value: number, max?: number) => (
    <div className={'b-input integer user_rate_' + key}>
      <label htmlFor={'edit-' + key}>{label}</label>
      <input id={'edit-' + key} name={key} type="number" min={0} max={max} defaultValue={value} />
    </div>
  )
  const fields = (
    <form
      ref={form}
      className="b-form rate-edit"
      aria-label={'Редактирование записи ' + row.name}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          finish()
        }
      }}
      onSubmit={(e) => {
        e.preventDefault()
        if (length > 8192) return
        const fields = new FormData(e.currentTarget)
        finish({
          note,
          score: Number(fields.get('score')),
          tab: Number(fields.get('status')),
          current: Number(fields.get(manga ? 'chapters' : 'episodes')),
          volumes: Number(fields.get('volumes')),
          repeat: Number(fields.get('rewatches')),
        })
      }}
    >
      <div className="b-input select user_rate_status">
        <label htmlFor="edit-status">{manga ? 'Статус чтения' : 'Статус просмотра'}</label>
        <select id="edit-status" name="status" defaultValue={row.tab}>
          {sequence.map((i) => (
            <option key={i} value={i}>
              {i === 2 ? (manga ? 'Прочитано' : 'Просмотрено') : labels[i]}
            </option>
          ))}
        </select>
      </div>
      <div className="b-input select user_rate_score">
        <label htmlFor="edit-score">Оценка</label>
        <select id="edit-score" name="score" defaultValue={row.score}>
          <option value={0}>Без оценки</option>
          {Array.from({ length: 10 }, (_, i) => (
            <option key={i} value={10 - i}>
              {10 - i}
            </option>
          ))}
        </select>
      </div>
      {number(
        manga ? 'chapters' : 'episodes',
        manga ? 'Прочитано глав' : 'Просмотрено эпизодов',
        row.current,
        row.total,
      )}
      {manga && number('volumes', 'Прочитано томов', row.volumes)}
      {number('rewatches', manga ? 'Повторные прочтения' : 'Повторные просмотры', row.repeat)}
      <div className="b-input text user_rate_text">
        <label htmlFor="edit-text">Комментарий</label>
        <textarea
          id="edit-text"
          placeholder="Ваши впечатления, заметки или мысли…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-invalid={length > 8192}
        />
        <div
          className={'user-rate-note-limit ' + (length >= 8192 ? 'error' : 'hint')}
          role="status"
        >
          {length} / 8192
        </div>
      </div>
      <div className="buttons">
        <button type="button" className="b-js-link cancel" onClick={() => finish()}>
          Отмена
        </button>
        <input type="submit" className="b-button" value="Сохранить" disabled={length > 8192} />
      </div>
      <button
        type="button"
        className="remove bottom"
        aria-label="Удалить из списка"
        title="Удалить из списка"
        onClick={() => finish(null)}
      >
        Удалить из списка
      </button>
    </form>
  )
  if (!modal)
    return (
      <tr className="edit-form">
        <td colSpan={5}>{fields}</td>
      </tr>
    )
  const [id, , , , score] = titles[(row.id - 1) % titles.length]
  const synopsis = [
    'На берегу горного озера открывается дорога в город, исчезнувший много лет назад.',
    'Соседи открывают маленькую кофейню и пытаются угодить её самому строгому гостю.',
    'Старые друзья встречаются после долгой разлуки, чтобы закончить свой первый фильм.',
  ][(row.id - 1) % 3]
  return (
    <dialog
      ref={popup}
      className="b-modal sample-rate"
      aria-label={'Редактирование записи ' + row.name}
      onCancel={(e) => {
        e.preventDefault()
        finish()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') e.stopPropagation()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          e.stopPropagation()
          finish()
        } else if (!(e.target as Element).closest('[data-jump]')) e.stopPropagation()
      }}
    >
      <div className="inner">
        <div className="b-user_rate-extended">
          <div className="subheadline">{row.name}</div>
          <div className="cc">
            <div className="c-column">{fields}</div>
            <div className="c-column">
              <article className="b-catalog_entry c-column cc">
                <a
                  className="cover"
                  href="#title"
                  data-jump={manga ? 'mangaTitle' : 'title'}
                  aria-label={row.name}
                >
                  <span className="image-decor">
                    <span className="image-cutter">
                      <img src={poster(row.id)} alt="" />
                    </span>
                  </span>
                </a>
                <div className="content">
                  <div className="b-catalog_entry-tooltip">
                    <div className="entry-tooltip_container">
                      <div className="inner">
                        <div className="text">{synopsis}</div>
                        <div className="line-container">
                          <div className="line">
                            <span className="key">Тип:</span>
                            <div className="value">
                              <span className="b-tag">{row.type}</span>
                              <span className="b-tag">{2016 + id}</span>
                              <span className="b-anime_status_tag" data-text="завершено" />
                            </div>
                          </div>
                        </div>
                        {[
                          [manga ? 'Издатель' : 'Студия', row.studio],
                          [manga ? 'Главы' : 'Эпизоды', row.total],
                          [
                            'Жанры',
                            genres.map((g) => (
                              <span className="b-tag" key={g}>
                                {g}
                              </span>
                            )),
                          ],
                        ].map(([label, value]) => (
                          <div className="line-container" key={String(label)}>
                            <div className="line">
                              <span className="key">{label}:</span>
                              <div className="value">{value}</div>
                            </div>
                          </div>
                        ))}
                        <div className="rating">
                          <span>{score.toFixed(2).replace('.', ',')}</span>
                          <span className="text">Рейтинг</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  )
}

export const List = memo(function List({
  manga = false,
  frost,
}: {
  manga?: boolean
  frost: boolean
}) {
  const [editing, setEditing] = useState<number | null>(null)
  const [edits, setEdits] = useState<Record<number, EntryFields | null>>({})
  const [closed, setClosed] = useState<number[]>([])
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('name')
  const [limits, setLimits] = useState(['', ''])
  const [studio, setStudio] = useState('')
  const companies = manga
    ? ['集英社', 'Kodansha', 'KADOKAWA', 'Square Enix']
    : [
        'A-1 Pictures',
        'CloverWorks',
        'Gonzo',
        'J.C.Staff',
        'Kinema Citrus',
        'Kyoto Animation',
        'LIDENFILMS',
        'MAPPA',
        'Madhouse',
      ]
  const range = limits.join('-')
  const [kind, setKind] = useState<string[]>([])
  const [genre, setGenre] = useState('')
  const [query, setQuery] = useState('')
  const [posters, setPosters] = useState(false)
  const progress = manga ? 'chapters' : 'episodes'
  const columns = {
    name: 'Название',
    rate_score: 'Оценка',
    [progress]: manga ? 'Главы' : 'Эпизоды',
    kind: 'Тип',
  }
  const labels = groups.map((s) => (manga ? s.manga : s.anime))
  const kinds = manga ? ['Манга', 'Манхва', 'Ваншот'] : ['Сериал', 'Фильм', 'OVA']
  const rows = count
    .flatMap((size, tab) => Array.from({ length: size }, () => tab))
    .map((tab, i) => {
      const [, , category, episodes, score] = titles[i % titles.length]
      const total = manga ? episodes * 4 : episodes
      return {
        tab,
        id: i + 1,
        name: 'Тайтл ' + String(i + 1).padStart(2, '0'),
        category: i % 4 === 1 ? genres[0] : category,
        studio: companies[i % 5 === 1 ? 0 : i % companies.length],
        type: kinds[episodes === 1 ? 1 : i % 5 === 0 ? 2 : 0],
        total,
        current: tab === 2 ? total : tab === 0 ? 0 : Math.ceil(total / 2),
        score: tab === 0 ? 0 : score,
        note: i === 1 ? (manga ? 'Начать с первой главы' : 'Посмотреть зимой') : '',
        repeat: tab === 5 ? 1 : 0,
        volumes: 0,
        ...edits[i + 1],
      }
    })
    .filter((row) => edits[row.id] !== null)
  // Simulate the five relative frequency bands supplied by Shikimori.
  function bands(key: 'studio' | 'category', labels: string[]) {
    const totals = labels.map((label) => rows.filter((row) => row[key] === label).length)
    const min = Math.min(...totals)
    const span = Math.max(...totals) - min
    return totals.map((count) => (span ? Math.round((4 * (count - min)) / span) : 0))
  }
  const genreRanks = bands('category', genres)
  const companyRanks = bands('studio', companies)
  const results = rows
    .filter(
      (row) =>
        (!filter || labels[row.tab] === filter) &&
        (!kind.length || kind.includes(row.type)) &&
        (!genre || row.category === genre) &&
        (!studio || row.studio === studio) &&
        (!limits[0] || row.score >= Number(limits[0])) &&
        (!limits[1] || (row.score > 0 && row.score <= Number(limits[1]))) &&
        (row.name + ' ' + row.note).toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'rate_score'
        ? b.score - a.score
        : sort === progress
          ? b.total - a.total
          : sort === 'rate_id'
            ? b.id - a.id
            : sort === 'kind'
              ? a.type.localeCompare(b.type, 'ru')
              : a.id - b.id,
    )
  const edited = results.find((row) => row.id === editing)
  function editor(row: LibraryRow) {
    return (
      <RateEditor
        key={row.id}
        modal={posters}
        frost={frost}
        row={row}
        manga={manga}
        labels={labels}
        close={() => setEditing(null)}
        save={(change) => {
          setEdits((prev) => ({ ...prev, [row.id]: change }))
          setEditing(null)
        }}
      />
    )
  }
  const firstGroup = sequence.find((index) => results.some((r) => r.tab === index))
  function field(
    name: string,
    value: string,
    set: (v: string) => void,
    items: string[],
    id: string,
  ) {
    return (
      <div className="c-ms-field">
        <div className="c-ms-title">{name}</div>
        <select
          className="c-filter-select"
          aria-label={id === 'mylist' ? 'Статус в списке' : name}
          data-field={id}
          value={value}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            set(e.target.value)
            setClosed([])
          }}
        >
          <option value="">Любой</option>
          {items.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
    )
  }
  return (
    <div>
      <header className="head misc">
        <h1>
          <a className="back" data-jump="profile" aria-label="Назад к профилю" />
          Пользователь
          <a
            className="misc"
            href={manga ? '/list/anime' : '/list/manga'}
            data-jump={manga ? 'list' : 'mangaList'}
          >
            {manga ? 'к аниме' : 'к манге'}
          </a>
        </h1>
        <div className="b-breadcrumbs">
          <a data-jump="profile">Профиль</a>
        </div>
      </header>
      <div className="block">
        <RailButton />
        <div className="menu-slide-outer x199">
          <div className="menu-slide-inner">
            <div className="l-content">
              <div className="b-options-floated mylist mobile-desktop">
                {sequence.map((tab) => (
                  <a
                    href="#status"
                    data-id={groups[tab].type}
                    className={'b-link always-active' + (filter === labels[tab] ? ' selected' : '')}
                    key={tab}
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setFilter(filter === labels[tab] ? '' : labels[tab])
                      setClosed([])
                    }}
                  >
                    {labels[tab]}
                    <span>{rows.filter((row) => row.tab === tab).length}</span>
                  </a>
                ))}
              </div>
              <div className="subheadline-buttons">
                <div className="b-list_switchers">
                  {['lines', 'posters'].map((view, i) => (
                    <button
                      key={view}
                      className={'switcher ' + view + (posters === !!i ? ' selected' : '')}
                      aria-pressed={posters === !!i}
                      title={i ? 'Показать постеры' : 'Показать список'}
                      onClick={(e) => {
                        e.stopPropagation()
                        setEditing(null)
                        setPosters(!!i)
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="subheadline">Список {manga ? 'манги' : 'аниме'}</div>
              <div className="b-collection_search">
                <div className="field">
                  <input
                    aria-label="Поиск по списку"
                    placeholder="Поиск"
                    value={query}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      setQuery(e.target.value)
                      setClosed([])
                    }}
                  />
                  {query && (
                    <button
                      className="clear"
                      aria-label="Очистить поиск"
                      onClick={() => setQuery('')}
                    />
                  )}
                </div>
              </div>
              <div className="list-groups">
                {!results.length && <p className="b-nothing_here">Ничего не найдено</p>}
                {sequence.map((tab) => {
                  const entries = results.filter((row) => row.tab === tab)
                  if (!entries.length) return null
                  const collapsed = closed.includes(tab)
                  return (
                    <Fragment key={tab}>
                      <header className={'status-' + (tab === 5 ? 9 : tab)}>
                        <a
                          ref={(el) => {
                            el?.setAttribute('name', String(tab))
                          }}
                        />
                        <div className="b-options-floated collapse" id={'collapse-' + tab}>
                          <button
                            className="action"
                            aria-expanded={!collapsed}
                            onClick={(e) => {
                              e.stopPropagation()
                              setClosed(
                                collapsed ? closed.filter((n) => n !== tab) : [...closed, tab],
                              )
                            }}
                          >
                            {collapsed ? 'Развернуть' : 'Свернуть'} ({entries.length})
                          </button>
                        </div>
                        <div className="subheadline m5">{labels[tab]}</div>
                        <div
                          className="collapsed tiny"
                          style={{ display: collapsed ? 'block' : 'none' }}
                        >
                          ...
                        </div>
                      </header>
                      {!collapsed &&
                        (posters ? (
                          <div className="list-posters cc-5">
                            {entries.map((row) => (
                              <div
                                className="c-column user_rate editable"
                                key={row.id}
                                onClick={(e) => {
                                  if ((e.target as Element).closest('a.title')) return
                                  e.preventDefault()
                                  e.stopPropagation()
                                  setEditing(row.id)
                                }}
                              >
                                <button
                                  type="button"
                                  className="edit-user_rate sample-edit"
                                  aria-haspopup="dialog"
                                  aria-label={'Редактировать ' + row.name}
                                />
                                <Entries
                                  count={1}
                                  destination={manga ? 'mangaTitle' : 'title'}
                                  kind={row.type}
                                  shift={row.id - 1}
                                  number={row.id}
                                />
                                {row.note && <div className="text">{row.note}</div>}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <table className="b-table list-lines">
                            {firstGroup === tab && (
                              <thead>
                                <tr>
                                  <th className="index">#</th>
                                  {Object.entries(columns).map(([field, label]) => (
                                    <th
                                      className={
                                        'order-control ' +
                                        (field === 'name' ? 'name' : 'num') +
                                        (sort === field ? ' active' : '')
                                      }
                                      key={field}
                                      data-order={field}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setSort(field)
                                      }}
                                    >
                                      {label}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                            )}
                            <tbody className="entries">
                              {entries.map((row) => (
                                <Fragment key={row.id}>
                                  <tr
                                    className="user_rate selectable editable"
                                    data-target_id={row.id}
                                    onClick={(e) => {
                                      if ((e.target as Element).closest('a')) return
                                      e.stopPropagation()
                                      if (editing === row.id)
                                        e.currentTarget.nextElementSibling
                                          ?.querySelector<HTMLButtonElement>('.cancel')
                                          ?.click()
                                      else setEditing(row.id)
                                    }}
                                  >
                                    <td className="index">{row.id}</td>
                                    <td className="name">
                                      <a href="#title" data-jump={manga ? 'mangaTitle' : 'title'}>
                                        <span className="name-ru">{row.name}</span>
                                      </a>
                                      {row.id === 3 && <span className="ongoing">онгоинг</span>}
                                      {row.repeat > 0 && (
                                        <span className="rewatches">
                                          {manga ? 'Перечитано' : 'Пересмотрено'} × {row.repeat}
                                        </span>
                                      )}
                                      <div className="rate-text">{row.note}</div>
                                    </td>
                                    <td className="num">
                                      <button
                                        type="button"
                                        className="current-value"
                                        data-field="score"
                                        aria-expanded={editing === row.id}
                                        aria-label={'Изменить оценку ' + row.name}
                                      >
                                        {row.score || '–'}
                                      </button>
                                    </td>
                                    <td className="num">
                                      <span className="current-value" data-field={progress}>
                                        <span>{row.current}</span>
                                      </span>
                                      <span className="misc-value">
                                        <span className="b-separator inline"> / </span>
                                        {row.total}
                                      </span>
                                    </td>
                                    <td className="num">{row.type}</td>
                                  </tr>
                                  {editing === row.id && editor(row)}
                                </Fragment>
                              ))}
                            </tbody>
                          </table>
                        ))}
                      <div className="summary list lines">
                        {kinds.map((kind) => {
                          const n = entries.filter((row) => row.type === kind).length
                          return (
                            n > 0 && (
                              <Fragment key={kind}>
                                {kind === 'Сериал' ? 'Сериалы' : kind === 'Фильм' ? 'Фильмы' : kind}
                                :&nbsp;<span className="stat-value">{n}</span>{' '}
                              </Fragment>
                            )
                          )
                        })}
                        {columns[progress]}:&nbsp;
                        <span className="stat-value">
                          {entries.reduce((n, row) => n + row.current, 0)}
                        </span>
                        {manga && (
                          <>
                            {' '}
                            Томов:&nbsp;
                            <span className="stat-value">
                              {entries.reduce((n, row) => n + row.volumes, 0)}
                            </span>
                          </>
                        )}
                      </div>
                    </Fragment>
                  )
                })}
              </div>
            </div>
            {posters && edited && editor(edited)}
            <aside className="l-menu">
              <div className="block avatar">
                <a title="Пользователь" data-jump="profile">
                  <img src={avatar} alt="Профиль" />
                </a>
              </div>
              <div className="block mini-charts">
                <Chart
                  id="scores"
                  labels={Array.from({ length: 10 }, (_, i) => String(10 - i))}
                  values={Array.from(
                    { length: 10 },
                    (_, i) => rows.filter((r) => r.score === 10 - i).length,
                  )}
                />
                <Chart
                  id="types"
                  labels={kinds}
                  values={kinds.map((k) => rows.filter((r) => r.type === k).length)}
                />
                {!manga && <Chart id="ratings" labels={['G', 'PG', 'PG-13']} values={[3, 7, 14]} />}
              </div>
              <div className="block">
                <div className="subheadline">Жанры</div>
                <div className="stat-categories">
                  {genres.map((g, index) => (
                    <a
                      className={
                        'category t' + genreRanks[index] + (genre === g ? ' selected' : '')
                      }
                      href="#genre"
                      key={g}
                      onClick={(e) => {
                        e.stopPropagation()
                        e.preventDefault()
                        setGenre(genre === g ? '' : g)
                        setClosed([])
                      }}
                    >
                      {g}
                    </a>
                  ))}
                </div>
              </div>
              <div className="block">
                <div className="subheadline">{manga ? 'Издательства' : 'Студии'}</div>
                <div className="stat-categories">
                  {companies.map((c, index) => (
                    <a
                      key={c}
                      href="#company"
                      className={
                        'category t' + companyRanks[index] + (c === studio ? ' selected' : '')
                      }
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setStudio(studio === c ? '' : c)
                        setClosed([])
                      }}
                    >
                      {c}
                    </a>
                  ))}
                </div>
              </div>
              <div className="c-filters b-collection-filters">
                <div className="block">
                  <div className="subheadline">Рекомендации</div>
                  <ul className="b-list is-wide">
                    <li>
                      <a data-jump="favourites">Избранное</a>
                    </li>
                    {!manga && (
                      <li>
                        <a data-jump="forum">От сообщества</a>
                      </li>
                    )}
                    <li>
                      <a data-jump="reco">Персонализированные</a>
                    </li>
                  </ul>
                </div>
                <div className="subheadline c-filters-head">
                  <span>Фильтры</span>
                </div>
                <div className="c-ms-field">
                  <div className="c-ms-title">Сортировка</div>
                  <select
                    aria-label="Сортировка"
                    data-field="order"
                    className="c-filter-select"
                    value={sort}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="rate_score">По моей оценке</option>
                    <option value="rate_id">По дате добавления</option>
                    <option value="name">По алфавиту</option>
                    <option value={progress}>По числу {manga ? 'глав' : 'серий'}</option>
                    <option value="kind">По типу</option>
                  </select>
                </div>
                {field('Статус', filter, setFilter, labels, 'mylist')}
                <TypeFilter
                  items={kinds}
                  selected={kind}
                  change={(values) => {
                    setKind(values)
                    setClosed([])
                  }}
                />
                {field('Жанры', genre, setGenre, genres, 'genre')}
                <div className="c-ms-field" onClick={(e) => e.stopPropagation()}>
                  <div className="c-ms-title">
                    Рейтинг
                    {range !== '-' && (
                      <button
                        className="c-score-reset"
                        title="Сбросить рейтинг"
                        onClick={() => setLimits(['', ''])}
                      />
                    )}
                  </div>
                  <div className="c-score">
                    <div className="c-score-inputs">
                      {['От 1', 'До 10'].map((ph, i) => (
                        <input
                          key={ph}
                          type="number"
                          min={1}
                          max={10}
                          aria-label={i ? 'Рейтинг до' : 'Рейтинг от'}
                          className="c-score-input"
                          placeholder={ph}
                          value={limits[i]}
                          onChange={(e) => {
                            const next = [...limits]
                            next[i] = e.target.value
                            setLimits(next)
                            setClosed([])
                          }}
                        />
                      ))}
                    </div>
                    <div className="c-score-presets">
                      {Object.entries({
                        '8-': 'Лучшее',
                        '7-': 'Хорошее',
                        '5-7': 'Средние',
                        '-4': 'Слабые',
                      }).map(([interval, name]) => (
                        <button
                          key={interval}
                          aria-pressed={interval === range}
                          className={'c-score-preset' + (interval === range ? ' is-on' : '')}
                          onClick={() => {
                            setLimits(interval === range ? ['', ''] : interval.split('-'))
                            setClosed([])
                          }}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
})
