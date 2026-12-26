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
  // Ink and captions change with the surface. Keep semantic accent roles intact.
  const bases = [
    {
      name: 'По схеме',
      page: current.page,
      card: current.card,
      header: current.header,
      text: current.text,
      muted: current.muted,
    },
    ...(light
      ? [
          {
            name: 'Снег',
            page: '#e9edf0',
            card: '#ffffff',
            header: '#dce4e9',
            text: '#091926',
            muted: '#415566',
          },
          {
            name: 'Шёлк',
            page: '#f2eee9',
            card: '#fffcf6',
            header: '#ede4da',
            text: '#2c2117',
            muted: '#624932',
          },
          {
            name: 'Тушь',
            page: '#eeeeee',
            card: '#ffffff',
            header: '#e5e5e5',
            text: '#000000',
            muted: '#4a4a4a',
          },
        ]
      : [
          {
            name: 'Снег',
            page: '#080f17',
            card: '#151f2a',
            header: '#202e3d',
            text: '#f7fdff',
            muted: '#a6c2d9',
          },
          {
            name: 'Шёлк',
            page: '#191514',
            card: '#251e1d',
            header: '#322623',
            text: '#fff6e8',
            muted: '#d5b9a2',
          },
          {
            name: 'Тушь',
            page: '#000000',
            card: '#101010',
            header: '#1c1c1c',
            text: '#ffffff',
            muted: '#bcbcbc',
          },
        ]),
  ]
  const baseIndex = bases.findIndex(
    (b) =>
      b.page === s.page &&
      b.card === s.card &&
      b.header === s.header &&
      b.text === s.text &&
      b.muted === s.muted,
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
                  {(['Лёд', 'Графит'].includes(p.scheme)
                    ? [p.text, p.muted, light ? p.card : p.page]
                    : [p.accent, p.alt, p.positive]
                  ).map((color, index) => (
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
        <strong>Основа</strong>
        {bases.map(({ name, page, card, header, text, muted }, i) => (
          <button
            type="button"
            key={name}
            aria-pressed={i === baseIndex}
            title={name}
            aria-label={'Основа · ' + name}
            onClick={() => change({ page, card, header, text, muted })}
          >
            <span aria-hidden>
              {[page, muted, text].map((tone, i) => (
                <i key={i} style={{ background: tone }} />
              ))}
            </span>
            {name}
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
