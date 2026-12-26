import { avatar, pic } from './data'
import type { Page } from '../ui/tools'

const entries: [string, string, Page?][] = [
  ['Правила сайта', '/forum/site/rules', 'site_rules'],
  ['FAQ', '/clubs/faq', 'faq'],
  ['Мы в соц. сетях', '#socials', 'socials'],
  ['Индустрия аниме', '/anime-industry'],
  ['Модерация', '/moderations', 'moderation'],
  ['API', '/api/doc'],
]

function Members({ count }: { count: number }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="b-user c-column avatar">
      <a className="avatar" data-jump="profile" title={'Участник ' + (i + 1)}>
        <img alt="" src={pic(i)} />
      </a>
    </div>
  ))
}

function Traffic({ comments = false }: { comments?: boolean }) {
  const values = comments
    ? [
        52, 46, 74, 59, 80, 54, 41, 58, 87, 68, 95, 89, 101, 94, 112, 91, 107, 128, 112, 125, 103,
        127, 116, 132,
      ]
    : [
        15, 26, 23, 42, 37, 48, 54, 47, 63, 70, 65, 56, 85, 76, 92, 79, 73, 97, 104, 101, 119, 108,
        115, 131,
      ]
  const line = 'M' + values.map((v, i) => [i * 20, 147 - v].join(',')).join(' L')
  return (
    <div className="c-chart">
      <div className="b-options-floated">
        <span>Всего</span>
        <a className="b-link">{comments ? '14 567 890' : '1 234 560'}</a>
      </div>
      <div className="subheadline m5">{comments ? 'Комментарии' : 'Пользователи'}</div>
      <div className={'block ' + (comments ? 'comments' : 'users') + '-chart'}>
        <svg viewBox="0 0 460 180" width="100%" height="100%" aria-hidden="true">
          {[27, 67, 107, 147].map((y) => (
            <path key={y} className="highcharts-grid-line" d={'M0 ' + y + 'h460'} />
          ))}
          <path className="highcharts-area" d={line + ' V147 H0 Z'} />
          <path className="highcharts-graph" fill="none" strokeLinejoin="round" d={line} />
          <g className="highcharts-axis-labels" fontSize="13">
            {['Янв', 'Мар', 'Май', 'Июл', 'Сен', 'Ноя'].map((m, i) => (
              <text key={m} x={i * 85} y="172">
                {m}
              </text>
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}

export function About() {
  return (
    <div>
      <header className="head">
        <h1>О сайте</h1>
        <p className="notice">
          По вопросам рекламы обращайтесь на <a>mail@example.org</a>
        </p>
      </header>
      <div className="cc-2a">
        {[entries.slice(0, 4), entries.slice(4)].map((links, i) => (
          <div key={i} className="c-column">
            <ul className="b-list is-wide">
              {links.map(([name, href, jump]) => (
                <li key={name}>
                  <a
                    className="entry"
                    data-jump={jump}
                    href={jump ? href : 'https://shikimori.io' + href}
                    target={jump ? undefined : '_blank'}
                    rel="noreferrer"
                    onClick={jump ? undefined : (e) => e.stopPropagation()}
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="b-brief">
        <div className="description">
          <div className="members-block">
            <div className="subheadline">Модерация</div>
            {[
              'Сайт',
              'Форум',
              'База сайта',
              'Турниры',
              'Рецензии и статьи',
              'Коллекции',
              'Новости',
              'Группа в VK',
              'Канал в Discord',
              'В отставке',
            ].map((name, i) => (
              <div className="members-block left" key={name}>
                <p>{name}</p>
                <Members count={[4, 10, 7, 2, 5, 4, 7, 3, 6, 9][i]} />
              </div>
            ))}
          </div>
          {['Правки контента', 'Новости', 'Рецензии', 'Достижения', 'Отдельная помощь и идеи'].map(
            (name, i) => (
              <div className="members-block" key={name}>
                <div className="subheadline">{name}</div>
                <Members count={[78, 20, 16, 7, 12][i]} />
              </div>
            ),
          )}
        </div>
      </div>
      <div className="cc block">
        <Traffic />
        <Traffic comments />
      </div>
      <div className="subheadline">Комментарии</div>
      <div className="b-comments">
        <div className="b-comment">
          <header>
            <a data-jump="profile">
              <img width="40" height="40" src={avatar} alt="" />
            </a>
            <div className="name-date">
              <a className="name" data-jump="profile">
                Участник
              </a>{' '}
              <time>вчера</time>
            </div>
          </header>
          <div className="body">Спасибо за обновление!</div>
        </div>
      </div>
    </div>
  )
}

type Item = [name: string, path?: string, count?: number, offset?: boolean]
function Section({ name, items }: { name: string; items: Item[] }) {
  return (
    <>
      <div className="subheadline">{name}</div>
      <ul className="b-list is-wide block">
        {items.map(([label, path, num, offset]) => (
          <li key={label} className={offset ? 'offset' : undefined}>
            {path ? (
              <a
                className="b-link"
                href={'https://shikimori.io/' + path}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                {label}
                {num && <span className="size">{num}</span>}
              </a>
            ) : (
              <span>{label}</span>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

export function Moderation() {
  return (
    <div>
      <header className="head">
        <h1>Модерация и контент</h1>
        <p className="notice">Журналы модерации и информация о контенте сайта</p>
      </header>
      <div className="block">
        <div className="fc-3">
          <div className="f-column">
            <Section
              name="Модерация"
              items={[
                ['Журнал любых изменений контента', 'moderations/versions', 38],
                ['Журнал изменений названий', 'moderations/versions/names', 7, true],
                ['Журнал изменений текстов', 'moderations/versions/texts', 12, true],
                ['Журнал изменений контента', 'moderations/versions/content', 8, true],
                ['Журнал изменений фансаба', 'moderations/versions/fansub', 3, true],
                ['Журнал изменений видео', 'moderations/versions/videos', 2, true],
                ['Журнал изменений изображений', 'moderations/versions/images', 4, true],
                ['Журнал изменений ссылок', 'moderations/versions/links', 2, true],
                ['Журнал банов', 'moderations/bans'],
                ['Журнал жалоб', 'moderations/abuse_requests', 5],
                ['Журнал рецензий', 'moderations/critiques'],
                ['Журнал коллекций', 'moderations/collections', 2],
                ['Журнал новостей', 'moderations/news'],
                ['Журнал статей', 'moderations/articles'],
              ]}
            />
          </div>
          <div className="f-column">
            <Section
              name="Контент"
              items={[
                ['Аниме без русских названий', 'translations/name/anime'],
                ['Аниме без описаний', 'translations/description/anime'],
                ['Манга без русских названий', 'translations/name/manga'],
                ['Манга без описаний', 'translations/description/manga'],
                ['Аниме без кадров', 'moderations/missing_screenshots'],
                ['Авторы фансаба/фандаба', 'moderations/authors'],
                ['Жанры'],
                ['Жанры V2'],
                ['Студии'],
                ['Издатели'],
                ['Форумы'],
                ['MAL More Info', 'moderations/mal_more_infos', 6],
              ]}
            />
          </div>
          <div className="f-column">
            <Section
              name="Пользователи"
              items={[
                ['Пользователи', 'moderations/users'],
                ['Роли пользователей', 'moderations/roles'],
                ['История изменений списков', 'moderations/user_rate_logs'],
              ]}
            />
            <div className="subheadline">Клубы</div>
            <div className="block">
              <ul className="b-list is-wide">
                {['Модерация контента', 'Модерация форума'].map((name) => (
                  <li key={name}>
                    <a className="b-link" data-jump="clubs" href="#clubs">
                      {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
