import { RailButton } from './Community'
import { statuses } from '../theme/model'
import { Fragment, useState } from 'react'
import { Check, ChevronRight, Info, Heart, X } from 'lucide-react'
import { avatar, poster, titles } from './data'
const synopsis =
  'Здесь будет краткое описание тайтла. Текст подстраивается под ширину страницы и выбранный шрифт.'
export function List({ manga = false }: { manga?: boolean }) {
  const [closed, setClosed] = useState<number[]>([])
  const [filter, setFilter] = useState(-1)
  const [sort, setSort] = useState('')
  return (
    <div data-edit="content">
      <header className="head">
        <h1>Список {manga ? 'манги' : 'аниме'}</h1>
      </header>
      <div className="block">
        <RailButton />
        <div className="menu-slide-outer x199">
          <div className="menu-slide-inner">
            <div className="l-content">
              <div className="list-groups">
                {statuses.map((status, tab) => {
                  if (filter !== -1 && filter !== tab) return null
                  const entries = titles.filter((_, i) => [1, 2, 2, 0, 3, 4, 0, 1, 2][i] === tab)
                  const collapsed = closed.includes(tab)
                  if (sort === 'rate_score') entries.sort((a, b) => b[4] - a[4])
                  if (sort === 'name') entries.sort((a, b) => a[1].localeCompare(b[1], 'ru'))
                  if (sort === 'episodes') entries.sort((a, b) => b[3] - a[3])
                  if (sort === 'kind') entries.sort((a, b) => a[3] - b[3])

                  return (
                    <Fragment key={status.type}>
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
                        <div className="subheadline m5">{manga ? status.manga : status.anime}</div>
                      </header>
                      {!collapsed && (
                        <table className="b-table list-lines">
                          <thead>
                            <tr>
                              <th className="index">#</th>
                              {['Название', 'Оценка', manga ? 'Главы' : 'Эпизоды', 'Тип'].map(
                                (label, i) => {
                                  const field = ['name', 'rate_score', 'episodes', 'kind'][i]
                                  return (
                                    <th
                                      className={
                                        'order-control ' +
                                        (i ? 'num' : 'name') +
                                        (sort === field ? ' active' : '')
                                      }
                                      data-order={field}
                                      key={label}
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setSort(field)
                                      }}
                                    >
                                      {label}
                                    </th>
                                  )
                                },
                              )}
                            </tr>
                          </thead>
                          <tbody className="entries">
                            {entries.map(([id, name, , episodes, score], i) => (
                              <tr className="user_rate selectable" data-target_id={id} key={id}>
                                <td className="index">{i + 1}</td>
                                <td className="name">
                                  <a href="#title" data-jump={manga ? 'mangaTitle' : 'title'}>
                                    <span className="name-ru">{name}</span>
                                  </a>
                                  <div className="rate-text">
                                    {id === 1 ? 'Пересмотреть зимой' : ''}
                                  </div>
                                </td>
                                <td className="num">
                                  <span className="current-value" data-field="score">
                                    {tab === 0 ? '—' : score}
                                  </span>
                                </td>
                                <td className="num">
                                  <span
                                    className="current-value"
                                    data-field={manga ? 'chapters' : 'episodes'}
                                  >
                                    {tab === 2
                                      ? episodes
                                      : tab === 0
                                        ? 0
                                        : Math.floor(episodes / 2)}
                                  </span>{' '}
                                  / {episodes}
                                </td>
                                <td className="num">
                                  {manga ? 'Манга' : episodes === 1 ? 'Фильм' : 'Сериал'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </Fragment>
                  )
                })}
              </div>
            </div>
            <aside className="l-menu">
              <div className="block">
                <div className="subheadline">Фильтры</div>
                {['Все статусы', ...statuses.map((s) => (manga ? s.manga : s.anime))].map(
                  (label, i) => (
                    <a
                      key={label}
                      href="#status"
                      className={'b-menu-line' + (filter === i - 1 ? ' selected' : '')}
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        setFilter(i - 1)
                        e.currentTarget.ownerDocument.defaultView?.scrollTo(0, 0)
                      }}
                    >
                      {label}
                    </a>
                  ),
                )}
              </div>
              <div className="block">
                <div className="subheadline">Списки</div>
                <a className="b-menu-line" data-jump={manga ? 'list' : 'mangaList'}>
                  Список {manga ? 'аниме' : 'манги'}
                </a>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Title({ type }: { type: string }) {
  const [review, setReview] = useState(0)
  return (
    <div data-edit="content">
      <header className="head">
        <h1>Тайтл 01</h1>
        <div className="b-breadcrumbs">{type} / Фэнтези</div>
        <div className="sample-tabs">
          <a data-jump="characters">Персонажи</a>
          <a data-jump="staff">Команда</a>
          <a data-jump="related">Связанное</a>
          <a data-jump="franchise">Франшиза</a>
          <a data-jump="chronology">Хронология</a>
        </div>
      </header>
      <div className="menu-slide-outer">
        <div className="menu-slide-inner">
          <div className="l-content">
            <div className="block">
              <div className="b-db_entry">
                <div className="c-image">
                  <div className="cc block">
                    <div className="c-poster">
                      <div className="b-db_entry-poster">
                        <img src={poster(1)} alt="Тайтл 01" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="c-about">
                  <div className="cc">
                    <div className="c-info-left">
                      <div className="subheadline">Информация</div>
                      <div className="block">
                        <div className="b-entry-info">
                          {[
                            'Тип',
                            type === 'Аниме' ? 'Эпизоды' : 'Главы',
                            type === 'Аниме' ? 'Длительность' : 'Тома',
                            'Статус',
                            'Жанры',
                          ].map((key, i) => (
                            <div className="line-container" key={key}>
                              <div className="line">
                                <div className="key">{key}</div>
                                <div className="value">
                                  {
                                    [
                                      type === 'Аниме' ? 'TV Сериал' : type,
                                      '28',
                                      type === 'Аниме' ? '24 мин.' : '4',
                                      'Вышло в 2024 г.',
                                      <>
                                        <a className="b-tag">Фэнтези</a>
                                        <a className="b-tag">Приключения</a>
                                      </>,
                                    ][i]
                                  }
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="c-info-right">
                      <div className="block" itemProp="aggregateRating">
                        <div className="subheadline">Рейтинг</div>
                        <div className="b-rate">
                          <div className="stars-container">
                            <div className="stars score score-9">★★★★★</div>
                          </div>
                          <div className="text-score">
                            <div className="score-value">8.83</div>
                            <div className="score-notice">Отлично</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="c-description" data-edit="content" data-field="titleDescription">
                  <div className="subheadline">Описание</div>
                  <div className="block">
                    <div className="description-current">
                      <div className="text">
                        <div className="b-text_with_paragraphs">{synopsis}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="c-characters" data-edit="content" data-field="titleCast">
              <div className="subheadline">Персонажи</div>
              <div className="cc">
                {['Персонаж 1', 'Персонаж 2', 'Персонаж 3', 'Персонаж 4'].map((name, i) => (
                  <article key={name} className="b-catalog_entry c-character">
                    <a className="cover">
                      <span className="image-decor">
                        <span className="image-cutter">
                          <img src={avatar} alt={name} />
                        </span>
                      </span>
                      <span className="title">{name}</span>
                    </a>
                  </article>
                ))}
              </div>
            </div>
            <div className="block" data-edit="content" data-field="titleReviews">
              <div className="subheadline">Отзывы</div>
              <div className="b-reviews_navigation">
                <div className="navigation-container">
                  {['Все отзывы', 'Положительные', 'Нейтральные', 'Отрицательные'].map(
                    (name, i) => (
                      <a
                        key={name}
                        className={
                          'navigation-node navigation-node-' +
                          ['all', 'positive', 'neutral', 'negative'][i] +
                          (i === review ? ' is-active' : '')
                        }
                        onClick={(e) => {
                          e.stopPropagation()
                          setReview(i)
                        }}
                      >
                        <span className="label">{name}</span>
                        <span className="count">{[237, 190, 33, 14][i]}</span>
                      </a>
                    ),
                  )}
                </div>
              </div>
              <div className="b-review-topic">
                {
                  [
                    'Тихая история о том, как по-разному течёт время.',
                    'Хочется возвращаться в этот мир.',
                    'Неспешный темп, красочные пейзажи.',
                    'Мне не хватило динамики.',
                  ][review]
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
export function Recommendations({ signed }: { signed: boolean }) {
  const [genre, setGenre] = useState('Все')
  const [index, setIndex] = useState(0)
  if (!signed)
    return (
      <div className="reco" data-edit="content">
        <header className="reco-hero">
          <h1>Рекомендации аниме</h1>
        </header>
        <section className="reco-login is-compact">
          <div>
            <h2>Подборка под твой вкус</h2>
            <p>Войди, чтобы получить персональные рекомендации.</p>
          </div>
        </section>
        <section className="reco-popular">
          <h2 className="reco-popular-title">Популярное аниме</h2>
          <div className="reco-grid">
            {titles.map(([id, n]) => (
              <a className="reco-tile" key={id} data-jump="title">
                <div className="reco-tile-poster">
                  <img src={poster(id)} alt="" />
                </div>
                <span className="reco-tile-name">{n}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    )
  const options = titles.filter((t) => genre === 'Все' || genre === t[2])
  const [id, name, category, episodes, score] = options[index % options.length]
  return (
    <div className="reco" data-edit="content">
      <div className="reco-hero">
        <h1>Рекомендации</h1>
        <div className="reco-hero-sub">Подборка аниме</div>
      </div>
      <div className="reco-genres" data-edit="content" data-field="recoGenres">
        <div className="reco-genres-head">
          <h2>Жанры</h2>
        </div>
        <div className="reco-chips">
          {['Все', ...new Set(titles.map((t) => t[2]))].map((g) => (
            <button
              key={g}
              className={'reco-chip' + (g === genre ? ' is-active' : '')}
              aria-pressed={g === genre}
              onClick={(e) => {
                e.stopPropagation()
                setGenre(g)
                setIndex(0)
              }}
            >
              {g}
            </button>
          ))}
        </div>
      </div>
      <div className="reco-deck-wrap">
        <div className="reco-deck">
          <div className="reco-card" data-pos="0">
            <div className="reco-card-media">
              <img src={poster(id)} alt={name} />
            </div>
            <div className="reco-card-overlay">
              <div className="reco-card-name">{name}</div>
              <div className="reco-card-meta">
                <span className="reco-score">★ {score}</span>{' '}
                {episodes === 1 ? 'Фильм' : 'Сериал · ' + episodes + ' эп.'}
              </div>
              <div className="reco-card-genres">
                <span>{category}</span>
              </div>
              {id === 1 && <div className="reco-card-descr">{synopsis}</div>}
            </div>
          </div>
        </div>
      </div>
      <div className="reco-actions">
        {[X, ChevronRight, Info, Check, Heart].map((Icon, i) => (
          <button
            key={i}
            className={'reco-act reco-act-' + ['no', 'skip', 'info', 'watched', 'yes'][i]}
            title={['Не интересно', 'Пропустить', 'О тайтле', 'Просмотрено', 'В планы'][i]}
            data-jump={i === 2 ? 'title' : undefined}
            onClick={(e) => {
              if (i !== 2) {
                e.stopPropagation()
                setIndex(index + 1)
              }
            }}
          >
            <Icon />
          </button>
        ))}
      </div>
      <div className="reco-legend" data-edit="content" data-field="recoHints">
        {[
          'Исключить из подбора',
          'Пропустить без оценки',
          'Отметить просмотренным',
          'Добавить в список',
        ].map((label, i) => (
          <div key={label} className={'reco-legend-item is-' + ['no', 'skip', 'watched', 'yes'][i]}>
            <div className="reco-legend-text">
              <b>{label}</b>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
