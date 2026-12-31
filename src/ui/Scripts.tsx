import { useState, type CSSProperties } from 'react'
import friends from '../../userscripts/friends/nagi-friends.user.js?raw'
import { ExternalLink, Snowflake, Users } from 'lucide-react'
import { frostScale } from '../../userscripts/frost/editor'
import type { Settings } from '../theme/model'
import { site } from '../theme/publish'

type Props = { settings: Settings; enabled: boolean; preview: () => void }

export function Scripts({ settings: s, enabled, preview }: Props) {
  const [score, setScore] = useState(7)
  const [current, setCurrent] = useState(8)
  const [repeat, setRepeat] = useState(0)
  const { start, end } = frostScale(score, current, 12, repeat)
  const palette = {
    '--m-card': s.card,
    '--m-alt': s.alt,
    '--m-accent': s.accent,
    '--m-text': s.text,
    '--m-score': s.score,
    background: s.card,
    color: s.text,
  } as CSSProperties
  return (
    <section className="addon-library">
      <p>Скрипты устанавливаются отдельно от CSS. Попробовать их в макете можно без установки.</p>
      <article>
        <h3>
          <Snowflake size={20} /> Nagi Frost <small>Аниме и манга</small>
        </h3>
        <p>
          В обычной теме шкала показывает оценку из десяти. Frost показывает просмотренные серии или
          прочитанные главы и тома. Кнопки «−» и «+» меняют счётчики в форме.
        </p>
        <div className="addon-sample" style={palette}>
          <div
            className="addon-meter"
            role="progressbar"
            aria-label="Пример прогресса"
            aria-valuenow={current}
            aria-valuemin={0}
            aria-valuemax={12}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <i
                key={i}
                style={
                  i < current
                    ? {
                        background:
                          'linear-gradient(90deg,' +
                          start +
                          ',' +
                          end +
                          ') ' +
                          (100 * i) / Math.max(current - 1, 1) +
                          '% 50% / ' +
                          current * 100 +
                          '% 100%',
                      }
                    : {}
                }
              />
            ))}
          </div>
          {(
            [
              ['Оценка', score, setScore, 10],
              ['Серии', current, setCurrent, 12],
              ['Повторы', repeat, setRepeat, 8],
            ] as const
          ).map(([label, value, set, max]) => (
            <label key={label}>
              {label}
              <output>
                {value}
                {label === 'Серии' ? ' / 12' : ''}
              </output>
              <input
                type="range"
                aria-label={label}
                min="0"
                max={max}
                value={value}
                onChange={(e) => set(Number(e.target.value))}
              />
            </label>
          ))}
        </div>
        <p>
          Оттенки зависят от палитры, оценки, прогресса и повторов. Длинные серии объединяются в
          сегменты. Если общее количество неизвестно, остаётся шкала оценки.
        </p>
        <button className="frost-toggle" aria-pressed={enabled} onClick={preview}>
          {enabled ? 'Выключить в предпросмотре' : 'Попробовать в списке'}
        </button>
        <details>
          <summary>Установка и доступ к данным</summary>
          <p>
            В браузере с Tampermonkey или Violentmonkey нажмите «Установить Nagi Frost». Подтвердите
            установку файла .user.js в менеджере и обновите страницу списка с темой Nagi.
          </p>
          <p>
            Frost читает данные открытой записи на shikimori.io и shikimori.one. Обработка идёт
            локально. Скрипт не отправляет данные и не нажимает «Сохранить».
          </p>
        </details>
        <a
          className="addon-install"
          href={site + 'userscripts/nagi-frost.user.js'}
          target="_blank"
          rel="noreferrer"
        >
          Установить Nagi Frost <ExternalLink size={15} />
        </a>
      </article>
      <article>
        <h3>
          <Users size={20} /> Nagi Friends <small>Профиль</small>
        </h3>
        <p>
          Если в блоке есть хотя бы четыре друга или клуба, скрипт добавит ссылку на полный список в
          заголовок блока. Ссылки сайта сохранятся.
        </p>
        <details>
          <summary>Установка и доступ к данным</summary>
          <p>
            Откройте файл в Tampermonkey или Violentmonkey и подтвердите установку. Обновите вкладку
            профиля.
          </p>
          <p>
            Скрипт считает карточки на странице и берёт адрес открытого профиля на shikimori.io или
            shikimori.one. Он не отправляет запросов и не меняет списки друзей и клубов.
          </p>
        </details>
        {location.protocol === 'file:' ? (
          <a
            className="addon-install"
            download="nagi-friends.user.js"
            href={'data:text/javascript;charset=utf-8,' + encodeURIComponent(friends)}
          >
            Скачать Nagi Friends
          </a>
        ) : (
          <a
            className="addon-install"
            href={site + 'userscripts/nagi-friends.user.js'}
            target="_blank"
            rel="noreferrer"
          >
            Установить Nagi Friends <ExternalLink size={15} />
          </a>
        )}
      </article>
    </section>
  )
}
