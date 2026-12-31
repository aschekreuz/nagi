import { useState } from 'react'
import { ProfileFeed } from './Conversation'
import { useSample } from './Sample'
import { mix } from '../theme/color'
import { lake, pic, poster, titles, badge } from './data'

const events = [
  ['Тайтл 01', 'Просмотрено 3 эпизода', 'Сегодня'],
  ['Тайтл 02', 'Добавлено в планы', 'Вчера'],
  ['Тайтл 03', 'Выставлена оценка 8', 'Вчера'],
]
function Stats({ anime = false }: { anime?: boolean }) {
  const sample = useSample()
  const values =
    sample === 1
      ? anime
        ? [4, 0, 11, 1, 1]
        : [0, 0, 3, 0, 0]
      : anime
        ? [32, 6, 124, 9, 8]
        : [18, 3, 54, 2, 4]
  const labels = [
    'Запланировано',
    anime ? 'Смотрю' : 'Читаю',
    anime ? 'Просмотрено' : 'Прочитано',
    'Отложено',
    'Брошено',
  ]
  const types = ['planned', 'watching,rewatching', 'completed', 'on_hold', 'dropped']
  return (
    <div className={'b-stats_bar ' + (anime ? 'anime' : 'manga')}>
      <a className="title" tabIndex={0} data-jump={anime ? 'list' : 'mangaList'}>
        Список {anime ? 'аниме' : 'манги'}
      </a>
      {sample === 1 && !anime && (
        <div className="compatibility">
          <span className="link-replacement">
            <span className="text zero">нет совместимости</span>
          </span>
        </div>
      )}
      {!sample && (
        <div className="compatibility">
          <a data-jump={anime ? 'list' : 'mangaList'} title="Совместимость списков">
            <span className="text full">Полная совместимость</span>
            <span className="text">&nbsp;</span>
            <span className="rate">{anime ? 87 : 74}</span>
          </a>
        </div>
      )}
      <div className="bar">
        {['first', 'second', 'third'].map((cls, i) => (
          <div
            key={i}
            className={cls}
            style={{ width: (anime ? [73, 19, 8] : [87, 12, 1])[i] + '%' }}
          />
        ))}
      </div>
      <div className="stat_names" data-edit="blocks" data-field="stats">
        {sample !== 2 &&
          labels.map(
            (label, i) =>
              values[i] > 0 && (
                <div key={label} className="stat_name" data-type={types[i]}>
                  <a tabIndex={0} data-jump={anime ? 'list' : 'mangaList'}>
                    {label} <span className="size">{values[i]}</span>
                  </a>
                </div>
              ),
          )}
      </div>
    </div>
  )
}
function Recent() {
  const sample = useSample()
  if (sample === 2) return null
  return (
    <div className="c-history x3" data-edit="blocks" data-field="historyMode">
      <div className="subheadline">
        <a data-jump="history">История</a>
      </div>
      <div>
        {events.slice(0, sample ? 1 : 3).map(([title, desc, day], i) => (
          <div className="entry" key={title}>
            <a>
              <div className="image-name">
                <picture>
                  <img src={poster(i + 1)} alt="" />
                </picture>
                <span className="title">{title}</span>
              </div>
              <span className="misc">{desc}</span>
              <time className="misc date">{day}</time>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
const period = new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric' })
const exampleDates = Array.from({ length: 32 }, (_, i) =>
  period.format(new Date(2022, Math.round((i * 48) / 31), 1)),
)
function Activity() {
  const sample = useSample()
  return (
    <div className="c-column c-left">
      <div className="lifetime b-stats_bar" data-edit="blocks" data-field="activity">
        <div className="title">
          {sample === 2 ? (
            'Нет данных о времени просмотра'
          ) : (
            <>
              <div
                className="value"
                title={
                  sample
                    ? 'Всего 7 дней: 5 дней аниме и 2 дня манги'
                    : 'Всего 95 дней: 72 дня аниме и 23 дня манги'
                }
              >
                {sample ? '1 неделя' : '3 месяца и 5 дней'}
              </div>
              <div className="label">Время за аниме и мангой</div>
            </>
          )}
        </div>
        <div className="bar">
          <div
            className="first"
            style={{ width: sample === 2 ? '0%' : sample === 1 ? '7%' : '94%' }}
          />
          <div
            className="third"
            style={{ width: sample === 2 ? '100%' : sample === 1 ? '93%' : '6%' }}
          />
        </div>
        <div className="times">
          {['1 неделя', '1 месяц', '3 месяца', '6 месяцев', '1 год'].map((t, i) => (
            <div key={t} className={i <= (sample ? 0 : 2) ? 'time checked' : 'time'}>
              {t}
            </div>
          ))}
        </div>
      </div>
      <div className="activity" data-edit="blocks" data-field="activity">
        <div className="title">Активность на сайте</div>
        {sample === 2 ? (
          <div className="b-nothing_here">Нет данных об активности</div>
        ) : (
          <div className="graph x34 bar simple vertical">
            {(sample
              ? [100]
              : [
                  28, 38, 0, 44, 74, 52, 21, 0, 0, 46, 22, 32, 55, 80, 62, 45, 34, 25, 61, 72, 48,
                  62, 88, 92, 55, 37, 48, 0, 66, 34, 59, 80,
                ]
            ).map((v, i) => (
              <div className="line" key={i}>
                <div className="x_label">
                  {i % 8 === 0 || i === 31 ? 2022 + Math.round(i / 8) : ''}
                </div>
                <div className="bar-container">
                  <div
                    className={'bar min s' + (v > 80 ? 0 : v > 60 ? 1 : v > 30 ? 2 : 3)}
                    title={exampleDates[i] + ' · ' + v + ' ч'}
                    style={{ height: v + '%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
function Social() {
  const sample = useSample()
  return (
    <div className="cc-2a">
      {['Друзья', 'Клубы'].map((title, i) => (
        <div key={title} className="c-column" data-edit="blocks" data-field="socialMode">
          <div className="subheadline">
            {sample === 2 && !i ? (
              title
            ) : (
              <a href={i ? '#clubs' : '#friends'} data-jump={i ? 'myClubs' : 'friends'}>
                {title}
              </a>
            )}
          </div>
          <div className={i ? 'b-clubs one-line' : 'cc-friends'}>
            {sample === 2 || (sample === 1 && i === 1) ? (
              <div className="b-nothing_here">
                {i ? 'Не состоит ни в одном из клубов' : 'Пока нет друзей'}
              </div>
            ) : (
              (i
                ? [
                    'Мастерская анимации',
                    'Клуб любителей музыки из аниме и игр',
                    'Киноклуб',
                    'Студия рисования',
                    'Библиотека',
                    'Каллиграфия',
                    'Клуб настольных игр',
                  ]
                : [
                    'Друг 01',
                    'Друг 02',
                    'Друг 03',
                    'Друг 04',
                    'Друг 05',
                    'Друг 06',
                    'Друг 07',
                    'Друг 08',
                  ]
              )
                .slice(0, sample ? 1 : undefined)
                .map((name, n) => (
                  <div key={name} className={i ? 'b-club' : 'b-user'}>
                    <a title={name}>
                      <img alt={name} src={pic(i + n * 2)} />
                    </a>
                  </div>
                ))
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function ProfileActions() {
  const [friend, setFriend] = useState(false)
  const [ignored, setIgnored] = useState(false)
  return (
    <div className="profile-actions" data-edit="avatar" data-field="profileActions">
      <a className="talk" title="Написать" aria-label="Написать" href="#dialogs" data-jump="mail" />
      <button
        type="button"
        className={'friend-action ' + (friend ? 'fav-remove' : 'fav-add')}
        title={friend ? 'Удалить из друзей' : 'Добавить в друзья'}
        aria-label={friend ? 'Удалить из друзей' : 'Добавить в друзья'}
        aria-pressed={friend}
        onClick={() => setFriend(!friend)}
      />
      <button
        type="button"
        className={'ignore-action ' + (ignored ? 'ignore-remove' : 'ignore-add')}
        title={ignored ? 'Убрать из игнора' : 'Добавить в игнор'}
        aria-label={ignored ? 'Убрать из игнора' : 'Добавить в игнор'}
        aria-pressed={ignored}
        onClick={() => setIgnored(!ignored)}
      />
      <a
        className="ban"
        href="#moderation"
        data-jump="moderation"
        title="История банов"
        aria-label="История банов"
      />
    </div>
  )
}
export function Profile({ accent, signed }: { accent: string; signed: boolean }) {
  const sample = useSample()
  const name = 'Пользователь'
  return (
    <div>
      <div className="profile-head">
        <Recent />
        <div className="c-brief" data-edit="cover">
          <div className="avatar">
            <img alt={name} src={lake(mix(accent, '#ffffff', 0.4))} data-edit="avatar" />
            {signed && <ProfileActions />}
          </div>
          <header className="head misc" data-edit="avatar">
            <h1 className="aliases">{name}</h1>
            <div className="misc">
              <span>Сейчас на сайте</span>
            </div>
          </header>
        </div>
        <div className="c-info" data-edit="blocks" data-field="stats">
          <div className="c-lists-info">
            <Stats anime />
            <Stats />
          </div>
          {sample !== 2 && (
            <div className="c-additionals">
              <b>Активность</b>
              <div data-type="comments" title="Комментарии">
                <a
                  href="#comments-head"
                  onClick={(e) =>
                    e.currentTarget.ownerDocument.getElementById('comments-head')?.scrollIntoView()
                  }
                >
                  9 комментариев
                </a>
              </div>
              <div data-type="video_uploads" title="Загруженные видео">
                <span>3 видео</span>
              </div>
              <div data-type="versions" title="Правки">
                <span>12 правок</span>
              </div>
              <div data-type="collections" title="Коллекции">
                <a data-jump="collections">2 коллекции</a>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="profile-content">
        <div className="cc-2 block">
          <Activity />
          <div className="c-column c-right">
            <Social />
            <div className="block" data-edit="blocks" data-field="favorites">
              <div className="subheadline">
                <a data-jump="favourites">Избранное</a>
              </div>
              <div className="cc-favourites">
                {sample === 2 ? (
                  <div className="b-nothing_here">Пока ничего нет</div>
                ) : (
                  titles.slice(0, sample ? 2 : undefined).map(([id, name]) => (
                    <article key={id} className="c-column b-catalog_entry">
                      <a className="cover" title={name} data-jump="title">
                        <span className="image-decor">
                          <span className="image-cutter">
                            <picture>
                              <img src={poster(id)} alt={name} />
                            </picture>
                          </span>
                        </span>
                      </a>
                    </article>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="block achievements" data-edit="blocks" data-field="achievements">
          <div className="subheadline">
            <a data-jump="achievements">Достижения</a>
          </div>
          <div className="cc-2">
            {['Общие', 'Жанровые', 'Франшизы', 'Авторы'].map((name, i) => (
              <div key={name} className="c-column">
                <div className="header">
                  <div className="title">{name}</div>
                  {!sample && i > 1 && (
                    <a className="size" data-jump="achievements">
                      {i === 2 ? '8 / 42' : '4 / 16'}
                    </a>
                  )}
                </div>
                {sample && (i > 0 || sample === 2) ? (
                  <p className="b-nothing_here">Нет достижений</p>
                ) : (
                  <div
                    className={
                      ['cc-achievements', 'cc-achievements', 'cc-franchises', 'cc-authors'][i]
                    }
                  >
                    {[0, 1, 2, 3].map((n) => (
                      <div key={n} className="b-achievement is-badge">
                        <div className="c-image">
                          <div className="inner">
                            <a data-jump="achievements">
                              <div className="border" />
                              <img src={badge(i + n)} alt="" />
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="block about" data-edit="blocks" data-field="about">
          <div className="subheadline">Обо мне</div>
          <div className="b-text_with_paragraphs">
            Люблю короткие сериалы и истории о путешествиях. В{' '}
            <a data-jump="favourites" href="#favourites">
              избранном
            </a>{' '}
            собираю то, к чему хочется вернуться.
          </div>
        </div>
        <ProfileFeed />
      </div>
    </div>
  )
}
