import { Fragment, useState } from 'react'
import { RailButton } from './Community'
import { statuses } from '../theme/model'
import { avatar, titles } from './data'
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

export function List({ manga = false }: { manga?: boolean }) {
  const [closed, setClosed] = useState<number[]>([])
  const [filter, setFilter] = useState('')
  const [sort, setSort] = useState('name')
  const [kind, setKind] = useState('')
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
        category,
        type: kinds[episodes === 1 ? 1 : i % 5 === 0 ? 2 : 0],
        total,
        current: tab === 2 ? total : tab === 0 ? 0 : Math.ceil(total / 2),
        score: tab === 0 ? 0 : score,
        note: i === 1 ? (manga ? 'Начать с первой главы' : 'Посмотреть зимой') : '',
      }
    })
  const results = rows
    .filter(
      (row) =>
        (!filter || labels[row.tab] === filter) &&
        (!kind || row.type === kind) &&
        (!genre || row.category === genre) &&
        (row.name + ' ' + row.note).toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'rate_score'
        ? b.score - a.score
        : sort === progress
          ? b.total - a.total
          : sort === 'kind'
            ? a.type.localeCompare(b.type, 'ru')
            : a.id - b.id,
    )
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
                    <span>{count[tab]}</span>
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
                      <header className={'status-' + tab}>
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
                      </header>
                      {!collapsed &&
                        (posters ? (
                          <div className="list-posters cc-5">
                            {entries.map((row) => (
                              <div className="c-column user_rate" key={row.id}>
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
                                <tr
                                  className="user_rate selectable"
                                  data-target_id={row.id}
                                  key={row.id}
                                >
                                  <td className="index">{row.id}</td>
                                  <td className="name">
                                    <a href="#title" data-jump={manga ? 'mangaTitle' : 'title'}>
                                      <span className="name-ru">{row.name}</span>
                                    </a>
                                    {row.id === 3 && <span className="ongoing">онгоинг</span>}
                                    {row.tab === 5 && (
                                      <span className="rewatches">
                                        {manga ? '1 повторное прочтение' : '1 повторный просмотр'}
                                      </span>
                                    )}
                                    <div className="rate-text">{row.note}</div>
                                  </td>
                                  <td className="num">
                                    <span className="current-value" data-field="score">
                                      {row.score || '–'}
                                    </span>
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
                              ))}
                            </tbody>
                          </table>
                        ))}
                    </Fragment>
                  )
                })}
              </div>
            </div>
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
                  {genres.map((g) => (
                    <a
                      className={'category' + (genre === g ? ' selected' : '')}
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
              <div className="c-filters b-collection-filters">
                <div className="block">
                  <div className="subheadline">Рекомендации</div>
                  <ul className="b-list is-wide">
                    <li>
                      <a data-jump="favourites">Избранное</a>
                    </li>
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
                    className="c-filter-select"
                    value={sort}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    {Object.entries(columns).map(([key, title]) => (
                      <option key={key} value={key}>
                        {title}
                      </option>
                    ))}
                  </select>
                </div>
                {field('Статус', filter, setFilter, labels, 'mylist')}
                {field('Тип', kind, setKind, kinds, 'kind')}
                {field('Жанры', genre, setGenre, genres, 'genre')}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}
