import { Star, ArrowDownAZ, ChartNoAxesColumn, ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { awardArt } from './data'

const categories = [
  [
    [
      'Первый ряд',
      'Посмотреть 100 аниме',
      76,
      'От коротких историй до больших путешествий. Осталось 24 тайтла.',
      3,
    ],
    [
      'Киномарафон',
      'Завершить 30 сериалов',
      100,
      'Личная коллекция сериалов, просмотренных до конца.',
      5,
    ],
    [
      'В полном метре',
      'Посмотреть 50 фильмов',
      42,
      'Длинные вечера в компании полнометражной анимации.',
      2,
    ],
    ['Открывая новое', 'Попробовать 10 жанров', 90, 'Ещё один жанр до следующего уровня.', 1],
    ['Мудрость', 'Посмотреть 25 драм', 82, 'У каждого героя свой путь.', 2],
    [
      'Заводила',
      'Завершить 10 комедий',
      31,
      'Собрать свою подборку комедий для просмотра с друзьями в выходные и праздники.',
      1,
    ],
    ['Классика на все времена', 'Посмотреть 10 старых фильмов', 100, 'Из золотой коллекции.', 1],
  ],
  [
    [
      'За горизонтом',
      'Приключения второго уровня',
      36,
      'Посмотреть 25 приключенческих историй.',
      2,
    ],
    ['Между строк', 'Повседневность третьего уровня', 64, 'Собрать 50 историй о простых вещах.', 3],
    [
      'Изобретатель',
      'Фантастика 2-го уровня',
      82,
      'Вероятно, вы способны сделать пригодным для использования даже то, что является кучей мусора в глазах других.',
      2,
    ],
    ['Звуки музыки', 'Музыка 1-го уровня', 5, 'Мир в ярких красках.', 1],
  ],
] as const

function Artwork({ i, name }: { i: number; name: string }) {
  return (
    <div className="c-image">
      <div className="inner">
        <a>
          <div className="border" />
          <img src={awardArt(i)} alt={name} />
        </a>
      </div>
    </div>
  )
}

// Only the franchise and author totals link to another page on Shikimori.
function Total({ label, count }: { label: string; count: string }) {
  if (label === 'Общие' || label === 'Жанровые')
    return <div className="b-options-floated mobile-phone">{count}</div>
  return (
    <div className="b-options-floated mobile-phone before-buttons-3">
      <a
        href={'#' + label}
        aria-label={label + ' · ' + count}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          event.currentTarget.ownerDocument
            .getElementById(label)
            ?.scrollIntoView({ block: 'start' })
        }}
      >
        {count}
      </a>
    </div>
  )
}

function Section({ genre = false }: { genre?: boolean }) {
  const cards = categories[Number(genre)]
  const label = genre ? 'Жанровые' : 'Общие'
  return (
    <div className="block2">
      <Total label={label} count={genre ? '4 / 19' : '7 / 15'} />
      <h2 id={label} className={genre ? 'subheadline orange' : 'headline blue'}>
        {label}
      </h2>
      <div className="cc-achievements">
        {cards.map(([name, hint, percent, text, level], i) => (
          <div
            className={'b-achievement level-' + level}
            key={name}
            data-progress={percent}
            data-title={name}
            data-hint={hint}
          >
            <div className="c-about">
              <a className="title">{name}</a>
              <div className="percent">{percent}%</div>
              <div className="hint">{hint}</div>
              <div className="progress">
                <div className="bar" style={{ width: percent + '%' }} />
              </div>
              <div className="text">{text}</div>
            </div>
            <Artwork name={name} i={genre ? i + 4 : i} />
          </div>
        ))}
      </div>
    </div>
  )
}

const orders = [
  ['popularity', 'По популярности', Star],
  ['alphabet', 'По алфавиту', ArrowDownAZ],
  ['progress', 'По прогрессу', ChartNoAxesColumn],
] as const
function Gallery({ authors = false }: { authors?: boolean }) {
  const [sort, setSort] = useState('popularity')
  const label = authors ? 'Авторы' : 'Франшизы'
  const names = authors
    ? [
        'Хаяо Миядзаки',
        'Макото Синкай',
        'Сатоси Кон',
        'Исао Такахата',
        'Хидэаки Анно',
        'Мамору Хосода',
      ]
    : [
        'Стальной алхимик',
        'Ковбой Бибоп',
        'Сага о Винланде',
        'Мастер муси',
        'Городской охотник',
        'Психопаспорт',
      ]
  const badges = names.map((name, i) => ({ name, i, percent: [100, 100, 54, 81, 30, 62][i] }))
  if (sort === 'alphabet') badges.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  if (sort === 'progress') badges.sort((a, b) => b.percent - a.percent)
  return (
    <div className="block2">
      <Total label={label} count={authors ? '2 / 51' : '2 / 286'} />
      <div className="subheadline-buttons">
        <div className="b-list_switchers">
          {orders.map(([value, title, Icon]) => (
            <button
              type="button"
              className={'switcher ' + value + (sort === value ? ' selected' : '')}
              key={value}
              title={title}
              aria-pressed={sort === value}
              onClick={(event) => {
                event.stopPropagation()
                setSort(value)
              }}
            >
              <Icon size={16} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <h2 className="subheadline green" id={label}>
        {label}
      </h2>
      <div className={authors ? 'cc-authors' : 'cc'}>
        {badges.map(({ name, i, percent }) => {
          const cl = percent === 100 ? 'level-1' : 'level-0'
          return authors ? (
            <div
              key={name}
              className={'b-achievement is-badge ' + cl}
              data-progress={percent}
              data-title={name}
              data-hint={name}
            >
              <Artwork name={name} i={5 - i} />
            </div>
          ) : (
            <a key={name} className={'b-badge ' + cl} title={name} data-progress={percent}>
              <img src={awardArt(i, true)} alt={name} />
            </a>
          )
        })}
      </div>
    </div>
  )
}

export function Achievements() {
  return (
    <>
      <header className="head misc">
        <h1>
          <a className="back" data-jump="profile" href="#profile" aria-label="Назад">
            <ArrowLeft size={18} />
          </a>
          Nagi
        </h1>
        <div className="b-breadcrumbs">
          <span>
            <a className="b-link" data-jump="profile" href="#profile">
              Профиль
            </a>
          </span>
        </div>
      </header>
      <div className="block">
        <Section />
        <div className="cc-franchises-genres">
          <div className="c-genres">
            <Section genre />
          </div>
          <div className="c-franchises">
            <Gallery />
          </div>
        </div>
        <Gallery authors />
      </div>
    </>
  )
}
