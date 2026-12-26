import { useEffect, useState } from 'react'
import { Sun, Moon, Shuffle, Check } from 'lucide-react'
import {
  schemes,
  schemeOf,
  isLight,
  fromSeed,
  generatedName,
  customName,
  unpack,
} from '../theme/model'
import { FromCover } from './FromCover'
import type { Editor } from './useEditor'

export function Palette({ openCover, ...editor }: Editor & { openCover: () => void }) {
  const { s, change } = editor
  const [hex, setHex] = useState<string>()
  const light = isLight(s)
  const [seed, setSeed] = useState(s.accent)
  useEffect(() => {
    if (s.scheme !== customName) setSeed(s.accent)
  }, [s.scheme, s.accent])
  const current = schemeOf(s)
  const bases = [
    { name: 'По схеме', page: current.page, card: current.card, header: current.header },
    ...(light
      ? [
          { name: 'Бумага', page: '#f2eadc', card: '#fffdf7', header: '#ece1d1' },
          { name: 'Фарфор', page: '#e7edf5', card: '#fbfcff', header: '#dee7f2' },
          { name: 'Мел', page: '#efefef', card: '#ffffff', header: '#e4e4e4' },
        ]
      : [
          { name: 'Кофе', page: '#171310', card: '#251e1a', header: '#2e2521' },
          { name: 'Ночь', page: '#0c1020', card: '#171e31', header: '#1c263d' },
          { name: 'OLED', page: '#000000', card: '#101012', header: '#18181c' },
        ]),
  ]
  const baseIndex = bases.findIndex(
    (b) => b.page === s.page && b.card === s.card && b.header === s.header,
  )
  const custom =
    current.accent !== s.accent || current.alt !== s.alt || current.positive !== s.positive
  function mode(target: boolean) {
    if (light === target) return
    if ([generatedName, customName].includes(s.scheme) && s.partner) {
      change({ ...unpack(s.partner, s.scheme), generated: s.partner, partner: s.generated })
    } else
      change(
        schemes.find((p) => p.scheme === s.scheme && isLight(p) === target) ??
          fromSeed(s.accent, target),
      )
  }
  function random() {
    const value =
      '#' +
      Math.floor(Math.random() * 16777216)
        .toString(16)
        .padStart(6, '0')
    setSeed(value)
    change(fromSeed(value, light))
  }
  return (
    <>
      <div className="theme-mode">
        <button aria-pressed={!light} onClick={() => mode(false)}>
          <Moon size={15} />
          Тёмная
        </button>
        <button aria-pressed={light} onClick={() => mode(true)}>
          <Sun size={15} />
          Светлая
        </button>
      </div>
      <div className="color-pairs">
        {schemes
          .filter((p) => isLight(p) === light)
          .map((p) => {
            const selected = p.scheme === s.scheme && !custom
            return (
              <button key={p.scheme} aria-pressed={selected} onClick={() => change(p)}>
                <span aria-hidden="true">
                  {[p.accent, p.alt, p.positive].map((color, index) => (
                    <i key={index} style={{ background: color }} />
                  ))}
                </span>
                {p.scheme}
                {selected && <Check size={14} />}
              </button>
            )
          })}
      </div>
      <div className="base-tones" role="group" aria-label="Основа палитры">
        <span>
          Основа <small>{bases[baseIndex]?.name ?? 'Своя'}</small>
        </span>
        {bases.map(({ name, page, card, header }, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === baseIndex}
            title={name}
            aria-label={'Основа · ' + name}
            onClick={() => change({ page, card, header })}
          >
            <i style={{ background: page }}>
              <i style={{ background: card }} />
            </i>
          </button>
        ))}
      </div>
      <details className="seed-box">
        <summary>Своя схема</summary>
        <div className="seed-input">
          <label>
            <input
              type="color"
              aria-label="Цвет для генератора"
              value={seed}
              onChange={(e) => {
                setSeed(e.target.value)
                change(fromSeed(e.target.value, light), 'seed')
              }}
            />
          </label>
          <input
            aria-label="HEX для генератора"
            value={hex ?? seed.toUpperCase()}
            spellCheck={false}
            maxLength={7}
            onChange={(e) => {
              const raw = e.target.value
              setHex(raw)
              if (/^#?[0-9a-f]{6}$/i.test(raw)) {
                const value = '#' + raw.replace('#', '').toLowerCase()
                setSeed(value)
                change(fromSeed(value, light), 'seed')
              }
            }}
            onBlur={() => setHex(undefined)}
          />
          <button title="Случайная схема" onClick={random}>
            <Shuffle size={16} />
            Случайная
          </button>
        </div>
        <FromCover {...editor} openCover={openCover} />
      </details>
    </>
  )
}
