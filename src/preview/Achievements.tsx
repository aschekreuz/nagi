import { awardArt } from './data'
const categories = [
  [
    [
      'Первый ряд',
      'Посмотреть 100 аниме',
      76,
      'От коротких историй до больших путешествий. Осталось 24 тайтла.',
    ],
    [
      'Киномарафон',
      'Завершить 30 сериалов',
      100,
      'Личная коллекция сериалов, просмотренных до конца.',
    ],
    [
      'В полном метре',
      'Посмотреть 50 фильмов',
      42,
      'Длинные вечера в компании полнометражной анимации.',
    ],
    ['Открывая новое', 'Попробовать 10 жанров', 90, 'Ещё один жанр до следующего уровня.'],
  ],
  [
    ['За горизонтом', 'Приключения второго уровня', 36, 'Посмотреть 25 приключенческих историй.'],
    ['Между строк', 'Повседневность третьего уровня', 64, 'Собрать 50 историй о простых вещах.'],
  ],
] as const
function Medallion({ i }: { i: number }) {
  return (
    <div className="c-image">
      <div className="inner">
        <a>
          <div className="border" />
          <img src={awardArt(i)} alt="" />
        </a>
      </div>
    </div>
  )
}
function Section({ genre = false }: { genre?: boolean }) {
  const cards = categories[Number(genre)]
  return (
    <div className="block2">
      <div className="b-options-floated mobile-phone">
        <a>{genre ? '2 / 19' : '4 / 15'}</a>
      </div>
      <h2 className={genre ? 'subheadline orange' : 'headline blue'}>
        {genre ? 'Жанровые' : 'Общие'}
      </h2>
      <div className="cc-achievements">
        {cards.map(([name, hint, percent, text], i) => (
          <div
            className="b-achievement level-2"
            key={name}
            data-progress={percent}
            data-title={name}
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
            <Medallion i={genre ? i + 4 : i} />
          </div>
        ))}
      </div>
    </div>
  )
}
function Gallery({ authors = false }: { authors?: boolean }) {
  return (
    <div className="block2">
      <div className="b-options-floated mobile-phone">
        <a>{authors ? '2 / 51' : '2 / 286'}</a>
      </div>
      <h2 className="subheadline green">{authors ? 'Авторы' : 'Франшизы'}</h2>
      <div className={authors ? 'cc-authors' : 'cc'}>
        {[100, 100, 81, 62, 54, 30].map((p, i) => {
          const cl = p === 100 ? 'level-1' : 'level-0'
          return authors ? (
            <div
              key={i}
              className={'b-achievement is-badge ' + cl}
              data-progress={p}
              data-title={'Автор ' + (i + 1)}
            >
              <Medallion i={5 - i} />
            </div>
          ) : (
            <a key={i} className={'b-badge ' + cl} title={'Серия ' + (i + 1)} data-progress={p}>
              <img src={awardArt(i)} alt="" />
            </a>
          )
        })}
      </div>
    </div>
  )
}
export function Achievements() {
  return (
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
  )
}
