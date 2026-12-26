import { avatar, pic, poster, titles, badge } from './data'

const events = [
  ['Тайтл 01', 'Просмотрено 3 эпизода', 'Сегодня'],
  ['Тайтл 02', 'Добавлено в планы', 'Вчера'],
  ['Тайтл 03', 'Выставлена оценка 8', 'Вчера'],
]
function Stats({ anime = false }: { anime?: boolean }) {
  const values = anime ? [32, 6, 124, 9, 8] : [18, 3, 54, 2, 4]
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
      <div className="compatibility">
        <a data-jump={anime ? 'list' : 'mangaList'} title="Совместимость списков">
          <span className="text full">Полная совместимость</span>
          <span className="text">&nbsp;</span>
          <span className="rate">{anime ? 87 : 74}</span>
        </a>
      </div>
      <div className="bar">
        {['first', 'second', 'third'].map((cls, i) => (
          <div
            key={i}
            className={cls}
            style={{ width: (anime ? [73, 19, 8] : [87, 12, 1])[i] + '%' }}
          />
        ))}
      </div>
      <div className="stat_names" data-edit="blocks" data-field="statusCards">
        {labels.map((label, i) => (
          <div key={label} className="stat_name" data-type={types[i]}>
            <a tabIndex={0} data-jump={anime ? 'list' : 'mangaList'}>
              {label} <span className="size">{values[i]}</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
function Recent() {
  return (
    <div className="c-history x3" data-edit="blocks" data-field="historyMode">
      <div className="subheadline">
        <a data-jump="history">История</a>
      </div>
      <div>
        {events.map(([title, desc, day], i) => (
          <div className="entry" key={title}>
            <a>
              <div className="image-name">
                <img src={poster(i + 1)} alt="" />
                <span className="title">{title}</span>
              </div>
              <span className="misc">{desc}</span>
              <time>{day}</time>
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
function Activity() {
  return (
    <div className="c-column c-left">
      <div className="lifetime b-stats_bar" data-edit="blocks" data-field="lifetime">
        <div className="title">
          <div className="value">3 месяца и 5 дней</div>
          <div className="label">Время за аниме и мангой</div>
        </div>
        <div className="bar">
          <div className="first" style={{ width: '94%' }} />
          <div className="third" style={{ width: '6%' }} />
        </div>
        <div className="times">
          {['1 неделя', '1 месяц', '3 месяца', '6 месяцев', '1 год'].map((t) => (
            <div key={t} className="time checked">
              {t}
            </div>
          ))}
        </div>
      </div>
      <div className="activity" data-edit="blocks" data-field="activity">
        <div className="title">Активность на сайте</div>
        <div className="graph x34">
          {[
            28, 38, 18, 44, 74, 52, 21, 28, 40, 46, 22, 32, 55, 80, 62, 45, 34, 25, 61, 72, 48, 62,
            88, 92, 55, 37, 48, 22, 66, 34, 59, 80,
          ].map((v, i) => (
            <div className="line" key={i}>
              <div className="bar-container">
                <div className="bar" style={{ height: v + '%' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
function Social() {
  return (
    <div className="cc-2a">
      {['Друзья', 'Клубы'].map((title, i) => (
        <div key={title} className="c-column" data-edit="blocks" data-field="socialMode">
          <div className="subheadline">
            <a data-jump={i ? 'myClubs' : 'friends'}>{title}</a>
          </div>
          <div className={i ? 'b-clubs' : 'cc-friends'}>
            {(i
              ? ['Мастерская анимации', 'Клуб любителей музыки из аниме и игр']
              : ['Друг 01', 'Друг 02', 'Друг 03']
            ).map((name, n) => (
              <div key={name} className={i ? 'b-club' : 'b-user'}>
                <a title={name}>
                  <img alt={name} src={pic(i + n * 2)} />
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Profile() {
  const name = 'Пользователь'
  return (
    <div>
      <div className="profile-head">
        <Recent />
        <div className="c-brief" data-edit="cover">
          <div className="avatar">
            <img alt={name} src={avatar} data-edit="avatar" />
          </div>
          <header className="head misc" data-edit="avatar">
            <h1 className="aliases">{name}</h1>
            <div className="misc">
              <span>Сейчас на сайте</span>
            </div>
          </header>
        </div>
        <div className="c-info" data-edit="blocks" data-field="statusCards">
          <div className="c-lists-info">
            <Stats anime />
            <Stats />
          </div>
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
                {titles.map(([id, name]) => (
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
                ))}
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
                  {i > 1 && (
                    <a className="size" data-jump="achievements">
                      {i === 2 ? '8 / 42' : '4 / 16'}
                    </a>
                  )}
                </div>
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
              </div>
            ))}{' '}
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
        <div className="block" data-edit="blocks" data-field="comments">
          <div className="subheadline" id="comments-head">
            <a href="#feed">Лента</a>
          </div>
          <div data-dynamic="topic" className="b-topic">
            <div className="b-comments" tabIndex={0} aria-label="Комментарии профиля" role="region">
              {[
                'Какой тайтл из списка посоветуешь посмотреть первым?',
                'Я бы начал со второго. В нём всего двенадцать серий.',
                'Спасибо! Добавил в планы на выходные.',
                'Ещё советую посмотреть короткометражку из той же подборки.',
                'А в каком порядке лучше смотреть?',
                'Сначала сериал, затем короткометражку.',
                'Можно добавить эту подборку в избранное?',
                'Да, нажми на закладку в шапке подборки.',
                'Нашёл, спасибо!',
              ].map((body, i) => (
                <div key={i} className="b-comment">
                  <div className="inner">
                    <header>
                      <span className="linkeable">
                        <img src={avatar} alt="" />
                      </span>
                      <div className="name-date">
                        <a className="name">{i % 2 ? 'Пользователь' : 'Гость'}</a>
                        <span className="time">
                          <time>{'Сегодня в 12:' + (15 + i * 5)}</time>
                        </span>
                      </div>
                    </header>
                    <div className="body">{body}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="editor-container">
            <div className="subheadline">Твой комментарий</div>
            <div className="b-shiki_editor">
              <div className="editor-controls">
                <b>Ж</b>
                <i>К</i>
                <u>Ч</u>
                <span>Цитата</span>
                <span>Предпросмотр</span>
              </div>
              <textarea
                placeholder="Напишите комментарий…"
                readOnly
                aria-label="Пример поля комментария"
              />
              <div className="b-buttons">
                <button disabled className="b-button">
                  Написать
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
