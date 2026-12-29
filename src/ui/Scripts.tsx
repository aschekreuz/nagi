import type { EditorAddon } from '../../userscripts/frost/editor'
import { useState, type CSSProperties } from 'react'
import { ExternalLink, Snowflake, Plus } from 'lucide-react'
import { frostScale } from '../../userscripts/frost/editor'
import type { Settings } from '../theme/model'
import { site } from '../theme/publish'

type Props = { settings: Settings; enabled: EditorAddon; preview: (next: EditorAddon) => void }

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
      <p>
        Это расширения темы на JavaScript. Выберите одно из двух. Предпросмотр меняет только макет в
        сборщике.
      </p>
      <details>
        <summary>Установка и доступ к данным</summary>
        <p>
          Установите менеджер пользовательских скриптов, например Tampermonkey или Violentmonkey.
          Нажмите «Установить» под выбранным вариантом и подтвердите установку файла .user.js в
          менеджере. Обновите страницу списка с темой Nagi.
        </p>
        <p>
          Оба скрипта читают поля открытой записи на shikimori.io и shikimori.one. Изменения
          остаются в форме, пока вы сами не нажмёте «Сохранить». Скрипты можно отключить в
          менеджере.
        </p>
      </details>
      <article>
        <h3>
          <Plus size={20} /> Nagi Steps <small>Только кнопки</small>
        </h3>
        <p>
          Добавляет «−» и «+» к сериям, главам, томам и повторам. Число можно ввести вручную. На
          шкале остаётся ваша оценка из десяти.
        </p>
        <button
          className="steps-toggle"
          aria-pressed={enabled === 'Steps'}
          onClick={() => preview(enabled === 'Steps' ? false : 'Steps')}
        >
          {enabled === 'Steps' ? 'Выключить в предпросмотре' : 'Попробовать в списке'}
        </button>
        <a
          className="addon-install"
          href={site + 'userscripts/nagi-steps.user.js'}
          target="_blank"
          rel="noreferrer"
        >
          Установить Nagi Steps <ExternalLink size={15} />
        </a>
      </article>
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
        <button
          className="frost-toggle"
          aria-pressed={enabled === 'Frost'}
          onClick={() => preview(enabled === 'Frost' ? false : 'Frost')}
        >
          {enabled === 'Frost' ? 'Выключить в предпросмотре' : 'Попробовать в списке'}
        </button>
        <a
          className="addon-install"
          href={site + 'userscripts/nagi-frost.user.js'}
          target="_blank"
          rel="noreferrer"
        >
          Установить Nagi Frost <ExternalLink size={15} />
        </a>
      </article>
    </section>
  )
}
