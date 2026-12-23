import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { pageLabel, type Page } from '../ui/tools'
import { avatar, badge } from './data'
import { Hot } from './Home'

function local(e: MouseEvent) {
  e.stopPropagation()
  e.preventDefault()
}

// In Shikimori this class is managed by the site. Mirror only that behaviour here.
export function RailButton() {
  const ref = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button = ref.current!
    const section = button.closest('.l-page')!
    const view = button.ownerDocument.defaultView!
    const desktop = view.matchMedia('(min-width:1024px)')
    const close = () => {
      section.classList.remove('menu-expanded')
      button.setAttribute('aria-expanded', 'false')
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const follow = (event: Event) => {
      if ((event.target as Element)?.closest('.l-menu a')) close()
    }
    section.addEventListener('click', follow)
    view.addEventListener('keydown', escape)
    desktop.addEventListener('change', close)
    return () => {
      close()
      section.removeEventListener('click', follow)
      view.removeEventListener('keydown', escape)
      desktop.removeEventListener('change', close)
    }
  }, [])
  return (
    <div className="menu-toggler ipad-expanded">
      <button
        type="button"
        className="toggler"
        ref={ref}
        aria-label="Боковое меню"
        aria-expanded="false"
        onClick={(e) => {
          local(e)
          const b = e.currentTarget
          b.setAttribute(
            'aria-expanded',
            String(b.closest('.l-page')!.classList.toggle('menu-expanded')),
          )
        }}
      />
    </div>
  )
}

const clubs = [
  [
    'Мастерская анимации',
    2547,
    15406,
    'Обсуждаем раскадровки, движение и работу над короткими мультфильмами.',
  ],
  [
    'Книжная полка',
    1933,
    8643,
    'Делимся впечатлениями от прочитанного и выбираем следующую книгу месяца.',
  ],
  [
    'Клуб любителей саундтреков и музыкальных тем из анимационных фильмов',
    889,
    3927,
    'Ищем музыку из любимых сцен и составляем тематические плейлисты.',
  ],
  [
    'Архитектура в аниме',
    537,
    1450,
    'Сравниваем улицы и здания из аниме с их реальными прототипами.',
  ],
  [
    'Кинозал по пятницам',
    320,
    1864,
    'Каждую пятницу выбираем фильм и обсуждаем его после просмотра.',
  ],
  ['Мир фантастики', 1276, 6570, 'Исследуем вымышленные миры и их устройство.'],
  ['Иллюстрация и цвет', 642, 3155, 'Разбираем палитры, рисуем фоны и делимся находками.'],
  ['Школа перевода', 468, 2849, 'Сравниваем варианты перевода и помогаем друг другу с японским.'],
  ['Смотрим вместе', 1458, 4022, 'Обсуждаем свежие эпизоды и собираем планы на новый сезон.'],
] as const
const fmt = new Intl.NumberFormat('ru-RU')

export function ClubDirectory({ mine = false }: { mine?: boolean }) {
  const [picked, setPicked] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  function cards(from: number, to: number) {
    return (
      <div className="b-clubs">
        {clubs.slice(from, to).map(([name, members, comments], index) => {
          const i = from + index
          return (
            <div className="b-club c-colum detailed" key={name}>
              <a
                className="name-logo"
                title={name}
                href="#club"
                onClick={(e) => {
                  local(e)
                  setPicked(i)
                  dialog.current?.showModal()
                }}
              >
                <img className="logo" src={badge(i)} alt="" />
                <div className="name">{name}</div>
              </a>
              <div className="info">
                <span className="grouped">
                  <span className="number">{fmt.format(members)}</span>{' '}
                  <span className="value">{i === 1 || i === 6 ? 'участника' : 'участников'}</span>
                </span>
                <span className="grouped">
                  <span className="number">{fmt.format(comments)}</span>{' '}
                  <span className="value">
                    {i === 1 || i === 4 || i === 8 ? 'комментария' : 'комментариев'}
                  </span>
                </span>
              </div>
              <div className="info author">
                <div className="b-user16">
                  <a data-jump="profile" href="#profile">
                    <img src={avatar} alt="" />
                    <span>Автор 0{i + 1}</span>
                  </a>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    )
  }
  return (
    <div data-edit="interface">
      {!mine && (
        <header className="head misc">
          <h1>Клубы</h1>
          <p className="notice">Список всех клубов сайта в порядке активности участников</p>
        </header>
      )}
      <div className="b-clubs b-search-results index">
        {!mine && (
          <>
            <div className="subheadline">Избранные</div>
            {cards(0, 3)}
            <div className="subheadline">Все клубы</div>
          </>
        )}
        {cards(mine ? 0 : 3, mine ? 6 : 9)}
      </div>
      <dialog
        className="sample-club"
        ref={dialog}
        aria-labelledby="sample-club-name"
        onClick={(e) => {
          e.stopPropagation()
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <div>
          <img src={badge(picked)} width="62" height="62" alt="" />
          <h2 id="sample-club-name">{clubs[picked][0]}</h2>
          <p>{clubs[picked][3]}</p>
          <button type="button" onClick={() => dialog.current?.close()}>
            К списку клубов
          </button>
        </div>
      </dialog>
    </div>
  )
}

const threads = [
  [
    'Аниме и манга',
    'Что вы смотрите в этом сезоне?',
    'Первые серии уже вышли. Какие истории вас удивили и что хочется смотреть дальше?',
    'Пока больше всего нравится повседневность. Красивые фоны и много деталей.',
    'А я жду продолжения детектива. Вторая серия получилась особенно удачной.',
  ],
  [
    'Сайт',
    'Как вы оформляете профиль?',
    'Покажите интересные способы расположить списки и избранное. Особенно интересно, как это выглядит на телефоне.',
    'Объединил списки во вкладках, теперь историю видно сразу.',
    'Для меня главное, чтобы на обложке хорошо читался ник.',
  ],
  [
    'Аниме и манга',
    'Манга с необычной рисовкой',
    'Посоветуйте истории с выразительной композицией страниц и необычными ракурсами.',
    'Посмотри подборки авторских работ прошлых лет.',
    'Могу поделиться своей коллекцией.',
  ],
  [
    'Оффтопик',
    'Музыка для чтения',
    'Что слушаете, когда читаете? Собираю подборку инструментальной музыки.',
    'Люблю спокойный джаз без вокала.',
    'Чаще всего включаю музыку из игр.',
  ],
  [
    'Игры',
    'Совместное прохождение на выходных',
    'Ищем небольшую игру, которую можно пройти вдвоём за пару вечеров.',
    'Попробуйте кооперативные головоломки.',
    'Мы собираемся в субботу, присоединяйтесь.',
  ],
] as const
function Topic({ id }: { id: number }) {
  const [, title, body, first, second] = threads[id]
  const [expanded, setExpanded] = useState(false)
  const toggle = (e: MouseEvent) => {
    local(e)
    setExpanded((v) => !v)
  }
  return (
    <article className="b-topic b-topic-preview">
      <div className="inner">
        <header>
          <span className="linkeable poster">
            <img src={badge(id)} alt="" />
          </span>
          <div className="name-date">
            <a className="name" href="#replies" onClick={toggle} aria-expanded={expanded}>
              {title}
            </a>
          </div>
        </header>
        <div className="b-status-line">
          <div className="section main">
            <span className="comments">2 комментария</span>
          </div>
          <div className="section created_at">
            <time>
              {id < 2 ? 'Сегодня' : 'Вчера'}, {14 - id}:30
            </time>
          </div>
        </div>
        <div className="body b-text_with_paragraphs">
          <div className="body-inner">{body}</div>
        </div>
      </div>
      <div className="b-comments">
        <button className="comments-loader" type="button" aria-expanded={expanded} onClick={toggle}>
          {expanded ? 'Свернуть ответы' : 'Показать ещё один ответ'}
        </button>
        {[first, second].slice(expanded ? 0 : 1).map((text) => (
          <div className="b-comment" key={text}>
            <div className="inner">
              <header>
                <span className="linkeable">
                  <img src={avatar} alt="" />
                </span>
                <div className="name-date">
                  <a className="name" href="#profile" data-jump="profile">
                    Читатель 0{id + (text === first ? 1 : 2)}
                  </a>{' '}
                  <span className="time">
                    <time>{text === first ? 'час назад' : '25 минут назад'}</time>
                  </span>
                </div>
              </header>
              <div className="body">{text}</div>
            </div>
          </div>
        ))}
      </div>
    </article>
  )
}

export function Forum() {
  const [group, setGroup] = useState('')
  function filter(e: MouseEvent, next: string) {
    local(e)
    setGroup(next)
    e.currentTarget.ownerDocument.defaultView?.scrollTo(0, 0)
  }
  return (
    <div data-edit="interface">
      <Hot />
      <RailButton />
      <header className="head">
        <h1>Форум Шикимори</h1>
        <div className="b-breadcrumbs">
          <a href="#forum" onClick={(e) => filter(e, '')}>
            Форум
          </a>
          {group && <span> / {group}</span>}
        </div>
      </header>
      <div className="menu-slide-outer ipad-expanded x240">
        <div className="menu-slide-inner">
          <div className="l-content">
            <div className="b-forum b-search-results">
              {threads.map(([category], id) =>
                !group || group === category ? <Topic key={id} id={id} /> : null,
              )}
            </div>
          </div>
          <aside className="l-menu ajax-opacity">
            <div className="b-forums">
              <a
                className="b-link_button dark create-topic"
                href="#forum"
                onClick={(e) => filter(e, '')}
              >
                Все обсуждения
              </a>
              {Array.from(new Set(threads.map((t) => t[0]))).map((name, i) => (
                <div key={name} className={'forum common' + (name === group ? ' selected' : '')}>
                  <div className="topics">
                    {[1542, 236, 806, 150][i]} тем{!i ? 'ы' : ''}
                  </div>
                  <div className="link-with-input">
                    <a
                      href="#category"
                      className="link"
                      onClick={(e) => filter(e, group === name ? '' : name)}
                    >
                      {name}
                    </a>
                  </div>
                </div>
              ))}
              {(
                ['critiques', 'contests', 'collections', 'articles', 'tierlists', 'clubs'] as Page[]
              ).map((id) => (
                <div key={id} className="forum special">
                  <div className="link-with-input">
                    <a className="link" href={'#' + id} data-jump={id}>
                      {pageLabel(id)}
                    </a>
                  </div>
                </div>
              ))}
            </div>
            <div className="block2 clubs">
              <h2 className="subheadline">
                <a data-jump="clubs" href="#clubs">
                  Клубы
                </a>
              </h2>
              <ul>
                {clubs.slice(0, 3).map(([name], i) => (
                  <li className="entry" key={name}>
                    <a data-jump="clubs" href="#clubs">
                      <div className="image-name">
                        <img src={badge(i)} alt="" />
                        <span className="title">{name}</span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="block2 sticky-topics">
              <h2 className="subheadline">Прикреплённое</h2>
              <a className="topic" href="#rules" data-jump="site_rules">
                <span className="title">Правила сайта</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
