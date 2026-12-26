import { SampleControl } from '../preview/Sample'
import { Check, Monitor, Move, Smartphone } from 'lucide-react'
import {
  applyLayout,
  defaultLayout,
  desktopRows,
  layouts,
  selectedLayout,
  visibleGroups,
} from '../theme/rows'
import type { Editor } from './useEditor'
import './layouts.css'

type Props = Pick<Editor, 's' | 'change'> & {
  mobile: boolean
  select: (device: number) => void
  arrange: () => void
}

export function Layouts({ s, change, mobile, select, arrange }: Props) {
  const active = selectedLayout(s, mobile)
  const base = defaultLayout(mobile)
  return (
    <div className="layouts">
      <div className="layout-scope" role="group" aria-label="Версия профиля">
        <button aria-label="Шаблоны для ПК" aria-pressed={!mobile} onClick={() => select(0)}>
          <Monitor size={15} /> ПК
        </button>
        <button aria-label="Шаблоны для телефона" aria-pressed={mobile} onClick={() => select(2)}>
          <Smartphone size={15} /> Телефон
        </button>
      </div>
      <p>
        {mobile
          ? 'До 767 пикселей. Порядок на ПК сохранится.'
          : 'От 768 пикселей, включая планшеты. Порядок на телефоне сохранится.'}
      </p>
      <SampleControl />
      <div className="layout-options">
        {layouts.map((layout) => {
          const patch = applyLayout(s, mobile, layout)
          const preview = { ...s, ...patch }
          const rows = mobile
            ? visibleGroups(preview, true).map((id) => [id])
            : desktopRows(preview)
          return (
            <button
              key={layout.id}
              data-layout={layout.id}
              aria-label={layout.name}
              aria-pressed={active === layout}
              onClick={() => change(patch)}
            >
              <span className="layout-map" aria-hidden="true">
                {rows.map((row, i) => (
                  <span key={row.join()} data-banner={row.includes('banner')} data-lead={i === 1}>
                    {row.map((id) => (
                      <i key={id} data-slot={id}>
                        {id === 'stats' && [0, 1, 2, 3, 4].map((n) => <b key={n} />)}
                      </i>
                    ))}
                  </span>
                ))}
              </span>
              <span className="layout-label">
                {layout.name}
                <small>
                  {mobile
                    ? {
                        classic: 'Сначала списки и контакты',
                        time: 'График сразу под обложкой',
                        history: 'Последние записи наверху',
                        gallery: 'Постеры и награды наверху',
                        circle: 'Контакты и лента наверху',
                      }[layout.id]
                    : layout.id === 'classic' && s.grouping === 'Два списка'
                      ? 'Сначала оба списка'
                      : layout.note}
                </small>
              </span>
              {active === layout && <Check size={16} aria-hidden="true" />}
            </button>
          )
        })}
      </div>
      <div className="layout-info" aria-live="polite">
        {active
          ? active.id === 'gallery' && s.extrasMode === 'Ссылки'
            ? 'Включите «По шаблону» в блоках профиля, чтобы раскрыть витрину.'
            : 'По умолчанию — ' + base.name
          : 'Свой порядок'}
      </div>
      {active?.id === 'gallery' && s.extrasMode === 'Ссылки' && (
        <button className="link" onClick={() => change({ extrasMode: 'По шаблону' })}>
          Раскрыть витрину по шаблону
        </button>
      )}
      <button className="manual-order" onClick={arrange}>
        <Move size={15} />
        Переместить блоки
      </button>
      <p>Тяните за название блока или нажимайте стрелки. Цвета и видимость блоков сохранятся.</p>
    </div>
  )
}
