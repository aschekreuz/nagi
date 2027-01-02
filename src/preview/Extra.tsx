import { Achievements } from './Achievements'
import { Mail } from './Conversation'
import { useState, type ReactNode } from 'react'
import { pageLabel, type Page } from '../ui/tools'
import { ClubDirectory, Forum, RailButton } from './Community'
import { Entries, Hot, Home } from './Home'
import { avatar, portrait, poster, titles } from './data'
const forum: Partial<Record<Page, string[]>> = {
  forum: [
    'Обсуждение нового сезона',
    'Оформление профиля',
    'Что посмотреть дальше?',
    'Вопросы о списках',
  ],
  collections: ['Подборка на выходные', 'Короткие истории', 'Мир фантастики'],
  tierlists: ['Герои сезона', 'Любимые жанры', 'Итоги года'],
  critiques: ['Впечатления от сезона', 'Второй взгляд', 'Разбор финала'],
  articles: ['История анимации', 'Художники и фоны', 'Музыка в аниме'],
  socials: ['Новости проекта', 'Обсуждения сообщества'],
  faq: [
    'Как добавить тайтл в список?',
    'Где настроить оформление?',
    'Как изменить видимость списка?',
  ],
  site_rules: ['Общие положения', 'Общение на форуме', 'Публикации'],
}
const settingsRows = [
  ['Имя', 'Почта', 'Пароль'],
  ['Аватар', 'О себе', 'Приватность'],
  ['Цветовая схема', 'Фон страницы', 'Пользовательский CSS'],
  ['Список аниме', 'Список манги', 'Оценки'],
  ['Сообщения', 'Комментарии', 'Новые серии'],
  ['Язык', 'Часовой пояс', 'Формат дат'],
]
function Split({ children, nav }: { children: ReactNode; nav: ReactNode }) {
  return (
    <div className="menu-slide-outer x199">
      <div className="menu-slide-inner">
        <section className="l-content b-search-results">{children}</section>
        <aside className="l-menu">{nav}</aside>
      </div>
    </div>
  )
}
function Topics({ page }: { page: Page }) {
  const collection = page === 'tierlists' || page === 'collections'
  const single = page === 'socials' || page === 'site_rules' || page === 'faq'
  if (single)
    return (
      <article className="b-topic">
        <div className="inner">
          <header>
            <span className="poster">
              <img src={avatar} alt="" />
            </span>
            <div className="name-date">
              <a className="name">{pageLabel(page)}</a>
            </div>
          </header>
          <div className="body b-text_with_paragraphs">
            {forum[page]?.map((t, i) => (
              <div key={t} className="block">
                <div className="subheadline">{t}</div>
                <p>
                  {page === 'faq'
                    ? [
                        'Откройте страницу тайтла и выберите статус.',
                        'В настройках профиля откройте раздел «Внешний вид сайта».',
                        'Откройте настройки приватности профиля.',
                      ][i]
                    : page === 'socials'
                      ? [
                          'Анонсы, события и обновления сайта.',
                          'Обсуждения и вопросы участников сообщества.',
                        ][i]
                      : [
                          'Уважайте других участников сообщества.',
                          'Обсуждайте тему ветки и отмечайте спойлеры.',
                          'Перед публикацией проверьте оформление текста.',
                        ][i]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </article>
    )
  const content = (
    <div className="b-forum b-search-results">
      {forum[page]?.map((t, i) => (
        <article
          key={t}
          className={
            'b-topic b-topic-preview' +
            (collection
              ? ' b-topic-minified b-collection-topic'
              : page === 'articles'
                ? ' b-topic-minified b-article-topic'
                : '')
          }
        >
          <div className="inner">
            <header>
              <span className="linkeable poster">
                <img src={avatar} alt="" />
              </span>
              <div className="name-date">
                <div className="status-tags">
                  <span className="b-anime_status_tag other">{pageLabel(page)}</span>
                </div>
                <a className="name">{t}</a>
              </div>
            </header>
            <div className="body b-text_with_paragraphs">
              {collection ? (
                <div className="body-inner">
                  <div className="collection-row">
                    {titles.slice(0, 6).map(([id, name]) => (
                      <article key={id} className="c-column b-catalog_entry">
                        <a className="cover" data-jump="title">
                          <span className="image-decor">
                            <span className="image-cutter">
                              <picture>
                                <img src={poster(id + i)} alt="" />
                              </picture>
                            </span>
                          </span>
                          <span className="title two_lined">
                            <span className="name-ru">{name}</span>
                          </span>
                        </a>
                      </article>
                    ))}
                  </div>
                </div>
              ) : (
                [
                  'Новые работы и первые впечатления от просмотра.',
                  'Обсуждение деталей и ответы на вопросы участников.',
                  'Какие истории вам запомнились больше всего?',
                  'Здесь можно обсудить настройки.',
                ][i]
              )}
            </div>
            <div className="b-status-line">
              <div className="section main">
                <span className="comments">{i + 6} ответов</span>
              </div>
              <time>Сегодня</time>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
  if (page === 'articles') return content
  return (
    <Split
      nav={
        <>
          <div className="subheadline">Разделы</div>
          {(['forum', 'critiques', 'articles', 'collections', 'tierlists'] as Page[]).map((id) => (
            <a key={id} className="b-menu-line" data-jump={id}>
              {pageLabel(id)}
            </a>
          ))}
        </>
      }
    >
      {content}
    </Split>
  )
}
function Catalog({ page }: { page: Page }) {
  const [filter, set] = useState(0)
  const top = page === 'top'
  const category = top ? ['anime', 'manga', 'ranobe'][filter] : page
  const kind = category === 'manga' ? 'Манга' : category === 'ranobe' ? 'Ранобэ' : 'Сериал'
  const dest = category === 'anime' ? 'title' : category === 'ranobe' ? 'novelTitle' : 'mangaTitle'
  const choices = top ? ['Аниме', 'Манга', 'Ранобэ'] : ['Все', 'Выходит', 'Вышло', 'Анонс']
  const tags = choices.map((name, i) => (
    <a
      key={i}
      className={filter === i ? 'selected' : ''}
      href="#filter"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        set(i)
      }}
    >
      {name}
    </a>
  ))
  const [part, setPart] = useState(1)
  const entries = (
    <div className="cc-entries">
      <Entries
        destination={dest}
        ranked={top}
        kind={kind}
        shift={filter + part - 1}
        count={top || !filter ? 9 : 5}
      />
    </div>
  )
  return top ? (
    <>
      <div className="b-top_tabs">{tags}</div>
      {entries}
    </>
  ) : (
    <>
      <div className="b-pager">
        {part > 1 && (
          <a
            onClick={(e) => {
              e.stopPropagation()
              setPart(part - 1)
            }}
          >
            ← назад
          </a>
        )}
        Страница {part} из 3
        {part < 3 && (
          <a
            onClick={(e) => {
              e.stopPropagation()
              setPart(part + 1)
            }}
          >
            вперёд →
          </a>
        )}
      </div>
      <Split
        nav={
          <div className="c-filters b-collection-filters">
            <div className="block">
              <div className="subheadline">Рекомендации</div>
              <div className="b-list is-wide">
                <a className="entry" data-jump="favourites">
                  Избранное
                </a>
                <a className="entry" data-jump="collections">
                  От сообщества
                </a>
                <a className="entry" data-jump="reco">
                  Персонализированные
                </a>
              </div>
            </div>
            <div className="subheadline c-filters-head">Фильтры</div>
            {[
              ['Сортировка', 'По рейтингу', 'По популярности', 'По названию'],
              ['Статус', ...choices],
              ['Тип', 'Любой', kind, category === 'anime' ? 'Фильм' : 'Новелла'],
              ['Жанр', 'Любой', 'Комедия', 'Драма', 'Фэнтези'],
              ['Сезон и год', 'Любой', 'Зима', 'Осень', 'Лето', 'Весна'],
              ['Рейтинг', 'Любой', 'От 7', 'От 8'],
            ].map(([label, ...values]) => (
              <div className="c-ms-field" key={label}>
                <div className="c-ms-title">{label}</div>
                <select
                  aria-label={label}
                  className="c-filter-select"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    set(e.target.selectedIndex)
                    setPart(1)
                  }}
                >
                  {values.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        }
      >
        {entries}
      </Split>
    </>
  )
}
function People({ page }: { page: Page }) {
  const friends = page === 'friends'
  if (page === 'characters' || page === 'people')
    return (
      <div className="cc-8 b-search-results">
        {titles.map(([i]) => (
          <article
            className={
              'c-column b-catalog_entry ' + (page === 'characters' ? 'c-character' : 'c-person')
            }
            key={i}
          >
            <a className="cover">
              <span className="image-decor">
                <span className="image-cutter">
                  <img src={page === 'characters' ? portrait(i - 1) : avatar} alt="" />
                </span>
              </span>
              <span className="title">
                {page === 'people' ? 'Автор' : 'Персонаж'} {i}
              </span>
            </a>
          </article>
        ))}
      </div>
    )
  return (
    <div className="block">
      <div className="subheadline">{friends ? 'Друзья' : 'Пользователи в сети'}</div>
      <div className={friends ? 'cc' : 'b-search-results'}>
        {titles.slice(0, 6).map(([i, title]) => (
          <div
            key={i}
            className={'b-user c-column' + (friends ? '' : ' detailed')}
            data-jump="profile"
          >
            {friends ? (
              <>
                <a className="avatar">
                  <img src={avatar} alt="" />
                </a>
                <a className="name">Друг {i}</a>
              </>
            ) : (
              <>
                <div className="info">
                  <div className="image-name">
                    <a className="name">Пользователь {i}</a>
                    <a>
                      <img className="image" src={avatar} alt="" />
                    </a>
                  </div>
                  <div className="last-online">В сети</div>
                </div>
                <div className="history">
                  <div className="line">
                    <span className="event">Смотрит {title}</span>
                  </div>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
function Related({ page }: { page: Page }) {
  return (
    <Split
      nav={
        <>
          {(['title', 'staff', 'related', 'chronology', 'franchise'] as Page[]).map((id) => (
            <a key={id} className="b-menu-line" data-jump={id}>
              {pageLabel(id)}
            </a>
          ))}
        </>
      }
    >
      <div className="block">
        <div className="subheadline">{page === 'staff' ? 'Создатели' : 'Тайтлы серии'}</div>
        {titles.slice(0, 5).map(([id, name, genre]) => (
          <div
            key={id}
            className="b-db_entry-variant-list_item"
            data-jump={page === 'staff' ? 'people' : 'title'}
          >
            <div className="image linkeable">
              <img src={page === 'staff' ? avatar : poster(id)} alt="" />
            </div>
            <div className="info">
              <div className="name">
                <a className="b-link">{page === 'staff' ? 'Автор ' + id : name}</a>
              </div>
              <div className="line">
                <div className="key">{page === 'staff' ? 'Роль' : 'Тип'}</div>
                <div className="value">
                  {page === 'staff'
                    ? ['Режиссёр', 'Сценарист', 'Композитор', 'Художник', 'Монтаж'][id - 1]
                    : genre + ' · ' + (2016 + id)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Split>
  )
}
function SettingsPage() {
  const [tab, setTab] = useState(0)
  const tabs = ['Аккаунт', 'Профиль', 'Внешний вид', 'Списки', 'Уведомления', 'Прочее']
  const routes = ['account', 'profile', 'styles', 'list', 'notifications', 'misc']
  return (
    <div className="block">
      <div className="b-options-floated">
        {tabs.map((name, i) => (
          <a
            key={name}
            href={'/edit/' + routes[i]}
            className={i === tab ? 'selected' : ''}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setTab(i)
            }}
          >
            {name}
          </a>
        ))}
      </div>
      <h2 className="subheadline">{tabs[tab]}</h2>
      <div className={'edit-page ' + routes[tab]}>
        {settingsRows[tab].map((t, i) => (
          <div className="b-input" key={t}>
            <label>
              {t}
              <input value={i ? 'По умолчанию' : 'Пользователь'} readOnly />
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}
function Section({ page }: { page: Page }) {
  if (forum[page]) return <Topics page={page} />
  if (['anime', 'top', 'manga', 'ranobe'].includes(page)) return <Catalog page={page} />
  if (['characters', 'people', 'users', 'friends'].includes(page)) return <People page={page} />
  if (['related', 'staff', 'chronology'].includes(page)) return <Related page={page} />
  if (page === 'myClubs') return <ClubDirectory mine />
  if (page === 'settings') return <SettingsPage />
  if (page === 'history')
    return (
      <div className="block">
        <div className="subheadline">История изменений</div>
        <div className="history-page">
          <div className="mischeadline">Сегодня</div>
          <div className="history-interval">
            {titles.map(([id, name]) => (
              <div key={id} className="b-user_history-line">
                <a className="id">{id}</a>
                <span>
                  <a className="bubbled db-entry" data-jump="title">
                    {name}
                  </a>{' '}
                  · {id % 2 ? 'Просмотрено' : 'В планах'}
                </span>
                <time className="date">{10 + id}:30</time>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  if (page === 'calendar' || page === 'favourites')
    return (page === 'calendar' ? ['Сегодня', 'Завтра', 'В пятницу'] : ['Аниме', 'Манга']).map(
      (name, i) => (
        <div key={name} className="block m0">
          <div className={page === 'calendar' ? 'headline m10' : 'subheadline'}>{name}</div>
          <div className={page === 'calendar' ? 'cc-entries' : 'cc-favourites'}>
            <Entries
              count={5}
              destination={name === 'Манга' ? 'mangaTitle' : 'title'}
              shift={i}
              kind={name === 'Манга' ? 'Манга' : 'Сериал'}
              calendar={page === 'calendar'}
            />
          </div>
        </div>
      ),
    )
  if (page === 'contests')
    return (
      <div className="contests">
        <div className="block">
          <div className="subheadline">Текущие турниры</div>
          <ul>
            {['Персонаж сезона', 'Лучший саундтрек', 'Самый яркий дебют'].map((t) => (
              <li key={t} className="contest">
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  return (
    <div className="cc-2a">
      {[
        ['forum', 'articles', 'site_rules'],
        ['users', 'clubs', 'socials'],
      ].map((list, i) => (
        <div key={i} className="c-column">
          <ul className="b-list is-wide">
            {list.map((p) => (
              <li key={p}>
                <a className="entry" data-jump={p}>
                  {pageLabel(p as Page)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
function CommentArchive() {
  const [query, search] = useState('')
  const entries = [
    [
      'в профиле пользователя',
      'Haru',
      'В последнем кадре на столе остался второй стакан. Заметил только при пересмотре.',
    ],
    [
      'в обсуждении',
      'Саундтреки сезона',
      'Для прогулки под дождём идеально подходит музыка из седьмой серии.',
    ],
    [
      'в профиле пользователя',
      'Мидори',
      'Спасибо за подборку короткометражек! С чего посоветуешь начать?',
    ],
  ].filter(([, , text]) => text.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div data-edit="interface">
      <header className="head misc">
        <h1>
          <a className="back" data-jump="profile" href="#profile" aria-label="Назад к профилю" />
          Пользователь
        </h1>
      </header>
      <div className="block">
        <form className="comments-search" onSubmit={(e) => e.preventDefault()}>
          <input
            className="subheadline-input search"
            placeholder="Поиск по тексту..."
            aria-label="Поиск по комментариям"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </form>
        <h2 className="subheadline">Комментарии</h2>
        <div className="b-comments">
          {entries.map(([prefix, title, text]) => (
            <div key={title} className="b-comment">
              <div className="inner">
                <header>
                  <span className="linkeable">
                    <img src={avatar} alt="" />
                  </span>
                  <div className="name-date">
                    <a className="name" data-jump={prefix === 'в обсуждении' ? 'forum' : 'profile'}>
                      <span className="normal">{prefix} </span>
                      {title}
                    </a>
                    <span className="time">
                      <time>вчера</time>
                    </span>
                  </div>
                </header>
                <div className="body">{text}</div>
              </div>
            </div>
          ))}
          {!entries.length && <div className="b-nothing_here">Комментарии не найдены</div>}
        </div>
      </div>
    </div>
  )
}
export function Extra({ page, signed }: { page: Page; signed: boolean }) {
  if (page === 'comments') return <CommentArchive />
  if (page === 'mail') return <Mail />
  if (page === 'achievements') return <Achievements />
  if (page === 'home') return <Home signed={signed} />
  if (page === 'forum') return <Forum />
  if (page === 'clubs') return <ClubDirectory />
  return (
    <div data-edit="interface">
      {page === 'critiques' && <Hot />}
      <RailButton />
      <header className="head misc">
        <h1>{pageLabel(page)}</h1>
      </header>
      <Section page={page} />
    </div>
  )
}
export function Franchise({ open }: { open: (id: Page) => void }) {
  const nodes = [
    [55, 108],
    [225, 30],
    [225, 190],
    [395, 30],
    [395, 190],
    [565, 108],
  ]
  return (
    <>
      <header className="head misc">
        <h1>
          <a
            className="back"
            href="#title"
            data-text="назад"
            aria-label="Назад к тайтлу"
            onClick={(e) => {
              e.preventDefault()
              open('title')
            }}
          />
          Тайтл 01 <span className="b-separator inline">/</span> Title 01
        </h1>
        <div className="b-breadcrumbs">
          <span>
            <a className="b-link" onClick={() => open('anime')}>
              <span>Аниме</span>
            </a>
          </span>
          <span>
            <a className="b-link" onClick={() => open('title')}>
              <span>Тайтл 01</span>
            </a>
          </span>
          <span>
            <a className="b-link" onClick={() => open('related')}>
              <span>Связанное</span>
            </a>
          </span>
        </div>
      </header>
      <div className="graph">
        <svg width="692" height="340" viewBox="0 0 692 340" role="group" aria-label="Связи тайтлов">
          {[
            [0, 1],
            [0, 2],
            [1, 3],
            [2, 4],
            [4, 5],
          ].map(([from, to]) => {
            const [x, y] = nodes[from],
              [u, v] = nodes[to]
            return (
              <path
                key={to}
                className={'link ' + (to % 2 ? 'sequel' : 'side_story')}
                d={`M${x + 72} ${y + 48} C ${x + 136} ${y + 48} ${u - 64} ${v + 48} ${u} ${v + 48}`}
              />
            )
          })}
          {nodes.map(([x, y], i) => (
            <g key={i} className="node" transform={`translate(${x},${y})`}>
              <a
                href="#title"
                onClick={(e) => {
                  e.preventDefault()
                  open('title')
                }}
              >
                <rect
                  width="72"
                  height="100"
                  rx="6"
                  fill={i ? 'var(--m-muted)' : 'var(--m-accent)'}
                />
                <image href={poster(i + 1)} width="72" height="100" />
                <text x="36" y="120" textAnchor="middle" fill="var(--m-text)">
                  Тайтл 0{i + 1}
                </text>
              </a>
            </g>
          ))}
        </svg>
      </div>
    </>
  )
}
