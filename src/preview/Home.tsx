import { poster, titles } from './data'
import type { Page } from '../ui/tools'
export function Entries({
  destination = 'title',
  count = 9,
  ranked = false,
  calendar = false,
  kind = 'Сериал',
  shift = 0,
  number,
}: {
  destination?: Page
  count?: number
  ranked?: boolean
  calendar?: boolean
  kind?: string
  shift?: number
  number?: number
}) {
  return Array.from({ length: count }, (_, i) => {
    const [id, name, , , score] = titles[(i + shift) % titles.length]
    return (
      <article
        key={i}
        className={
          'c-column b-catalog_entry ' + (destination === 'mangaTitle' ? 'c-manga' : 'c-anime')
        }
      >
        <div className="cover linkeable" data-jump={destination}>
          {ranked && <div className="b-top_place">#{i + 1}</div>}
          <span className="image-decor">
            <span className="image-cutter">
              <picture>
                <img src={poster(number ?? id, number === undefined)} alt="" />
              </picture>
            </span>
            <span className="collection_score">
              <span className="collection_score_marker">★ {score}</span>
            </span>
          </span>
          <a href={'#' + destination} className="title left_aligned">
            <span className="name-ru">
              {number ? 'Тайтл ' + String(number).padStart(2, '0') : name}
            </span>
          </a>
          <span className="misc">
            <span>{kind}</span>
            <span>{calendar ? 'Серия ' + (i + 2) : 2016 + id}</span>
          </span>
          {calendar && (
            <span className="calendar-episode">
              <span className="episode-time">{12 + i}:00</span>
            </span>
          )}
        </div>
      </article>
    )
  })
}
const stories = [
  'Премьеры нового сезона',
  'Дневник анимационной студии',
  'Первый трейлер сериала',
  'Новый трейлер и дата премьеры второго сезона',
  'Анонс продолжения аниме и первые кадры предстоящего сезона',
  'Интервью с режиссёром о работе над полнометражным фильмом',
  'Студия опубликовала эскизы персонажей и тизер новой экранизации',
]
const topics = [
  'Что посмотреть на выходных?',
  'Обсуждение сезона',
  'Саундтреки из аниме',
  'Клуб любителей манги',
]
export function Hot() {
  return (
    <div className="b-hot_topics-v2" data-edit="home" data-field="homeHot">
      <div className="subject">Темы дня</div>
      {topics.map((t) => (
        <a key={t} className="b-link" data-jump="forum">
          {t}
        </a>
      ))}
    </div>
  )
}
function Wall({ more = false }: { more?: boolean }) {
  return (
    <div className="block2" data-edit="home" data-field="homeNews">
      <div className="headline orange m15">{more ? 'Ещё новости' : 'Новости'}</div>
      <div className={'news_wall ' + (more ? 'other-news' : 'latest-news')}>
        {(more ? stories.slice(3) : stories.slice(0, 3)).map((text, i) => (
          <article key={text} className="b-news_wall-topic">
            <a data-jump="articles">
              <div className="poster">
                <div className="b-shiki_swiper">
                  <span className="b-image">
                    <img src={poster(i + 1)} alt="" />
                  </span>
                </div>
              </div>
              <div className="status-line">
                <div className="tags">
                  <div className="b-anime_status_tag other">Аниме</div>
                  {more && (
                    <div className="b-anime_status_tag other">
                      {['Трейлер', 'Анонс', 'Интервью', 'Тизер'][i]}
                    </div>
                  )}
                </div>
                <time>{more ? i + 1 + ' ч. назад' : 'Сегодня'}</time>
                <div className="comments">{12 + i}</div>
              </div>
              <div className="title">{text}</div>
            </a>
          </article>
        ))}
      </div>
    </div>
  )
}
export function Home({ signed }: { signed: boolean }) {
  return (
    <div data-edit="home">
      <Hot />
      <div className="v2">
        <div className="block2" data-edit="home" data-field="homeShows">
          <div className="subheadline linkheadline">
            <a data-jump="calendar">Сейчас на экранах</a>
          </div>
          <div className="fc-ongoings">
            <div className="inner">
              <Entries count={8} />
            </div>
          </div>
        </div>
        <div className="block2" data-edit="home" data-field="homeSections">
          <div className="fc-user-sections">
            <div className="f-user">
              {!signed ? (
                <div className="devise">
                  <div className="midheadline">Вход</div>
                  <a className="b-button">Вход по паролю</a>
                </div>
              ) : (
                <div className="my-list">
                  <div className="label">
                    <span>Мой список</span>
                    <div className="misc-links">
                      {['аниме', 'манга', 'история'].map((t, i) => (
                        <a key={t} data-jump={['list', 'mangaList', 'history'][i]}>
                          {t}
                        </a>
                      ))}
                    </div>
                  </div>
                  <div className="n-progress" data-jump="title">
                    <img src={poster(1)} alt="" />
                    <div>
                      <strong>Тайтл 01</strong>
                      <progress value={10} max={12} />
                      <div className="status-counter">
                        Смотрю <span className="counter">10 / 12</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="f-sections">
              <div className="fc-headlines">
                {['Аниме', 'Манга', 'Ранобэ'].map((name, i) => (
                  <div className="f-headline" key={name}>
                    <div className="midheadline linkheadline">
                      <a data-jump={['anime', 'manga', 'ranobe'][i]}>{name}</a>
                    </div>
                  </div>
                ))}
              </div>
              <div className="fc-tags">
                {[
                  ['Зима', 'Осень', '2026', '2025', 'Онгоинги', 'Избранное', 'Рекомендации'],
                  ['Манга', 'Манхва', 'Маньхуа', 'Ваншот', 'Додзинси', 'Избранное', 'Рекомендации'],
                  ['Избранное'],
                ].map((tags, i) => (
                  <div key={i} className={i === 2 ? 'f-tags ranobe-tags' : 'f-tags'}>
                    <div className="tags">
                      {tags.map((t) => (
                        <a key={t} className="tag-link" data-jump={['anime', 'manga', 'ranobe'][i]}>
                          {t}
                        </a>
                      ))}
                    </div>
                    {i === 2 && (
                      <div className="forum-container">
                        <a className="b-link_button dark arrow-right" data-jump="forum">
                          Форум
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <Wall />
        <div className="block2" data-edit="home" data-field="homeCommunity">
          <div className="fc-2_3">
            {[stories.slice(0, 4), topics].map((items, i) => (
              <div key={i} className="f-column">
                <div className="headline">{i ? 'Обсуждения' : 'Контент'}</div>
                <div className={i ? 'hot-topics' : 'content-updates'}>
                  <div className="inner">
                    {items.map((t, j) => (
                      <article className="b-news_line-topic" key={j}>
                        <a data-jump={i ? 'forum' : 'collections'}>
                          <div className="title">{t}</div>
                          <div className="status-line">
                            <time>Сегодня</time>
                            <div className="comments">{j * 5 + 2}</div>
                          </div>
                        </a>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="block2" data-edit="home" data-field="homeUpdates">
          <div className="headline">Обновления аниме</div>
          <div className="db-updates">
            <div className="inner">
              {titles.slice(0, 8).map(([id, name]) => (
                <a className="db-update" key={id} data-jump="title">
                  <div className="poster">
                    <img src={poster(id)} alt="" />
                  </div>
                  <div className="info">
                    <div className="name">{name}</div>
                    <div className="status-time">Новая серия</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
        <Wall more />
      </div>
    </div>
  )
}
