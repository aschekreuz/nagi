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
