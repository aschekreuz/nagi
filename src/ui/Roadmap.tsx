import { useRef, useState, useEffect } from 'react'
import { Check, Copy } from 'lucide-react'
import { clipboard } from './files'
import type { buildRoadmap } from '../../roadmap/build'
declare const __ROADMAP__: ReturnType<typeof buildRoadmap>
const model = __ROADMAP__
const data = { __html: model.html }
const links = ['@import url("https://aschekreuz.github.io/nagi/roadmap.css");', model.bbcode]
export function Roadmap() {
  const [copied, setCopied] = useState(-1)
  const [manual, setManual] = useState('')
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const toggle = content.current?.querySelector('.ng-toggle')
    toggle?.classList.add('active')
    toggle?.setAttribute('aria-expanded', 'true')
  }, [])
  async function copy(i: number) {
    const ok = await clipboard(links[i])
    setCopied(ok ? i : -1)
    setManual(ok ? '' : links[i])
  }
  return (
    <section className="roadmap-tool">
      <style>{model.css}</style>
      <div
        ref={content}
        onClick={(e) => {
          const button = (e.target as HTMLElement).closest('button.user-defined')
          if (button && content.current?.contains(button))
            button.setAttribute('aria-expanded', String(button.classList.toggle('active')))
        }}
        dangerouslySetInnerHTML={data}
      />
      <details>
        <summary>Добавить трекер в профиль</summary>
        <div className="roadmap-actions">
          {['Импорт CSS', 'BBCode для «Обо мне»'].map((title, i) => (
            <button key={title} onClick={() => copy(i)}>
              {copied === i ? <Check size={16} /> : <Copy size={16} />}
              {copied === i ? 'Скопировано' : title}
            </button>
          ))}
        </div>
        {manual && (
          <textarea
            aria-label="Скопируйте вручную"
            readOnly
            value={manual}
            onFocus={(e) => e.target.select()}
          />
        )}
        <p>
          Добавьте импорт в начало стилей профиля и замените им прежний CSS трекера. Если разметка в
          «Обо мне» уже есть, оставьте её. Для первой установки скопируйте и BBCode.
        </p>
      </details>
      <details>
        <summary>Как считается готовность</summary>
        <p>
          Каждая задача имеет одинаковый вес. Основа даёт 15%, работа над разделом — 35%, доработка
          — 60%, проверка — до 70%. Пройденные автотесты дают 85%. Только принятые задачи получают
          100%. Неоценённые задачи остаются в расчёте с нулём.
        </p>
        <p>
          Сводка обновляется при выпуске. Статус теста относится к проверенному сценарию. Shikimori
          может кешировать стили.
        </p>
      </details>
    </section>
  )
}
