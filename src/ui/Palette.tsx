import { useEffect, useState } from 'react'
import { Sun, Moon, Shuffle, Check } from 'lucide-react'
import {
  schemes,
  customColors,
  isLight,
  fromSeed,
  generatedName,
  customName,
  unpack,
} from '../theme/model'
import type { Editor } from './useEditor'

export function Palette({ s, change }: Editor) {
  const light = isLight(s)
  const [seed, setSeed] = useState(s.accent)
  useEffect(() => {
    if (s.scheme !== customName) setSeed(s.accent)
  }, [s.scheme, s.accent])
  const custom = customColors(s)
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
                <span style={{ background: p.card, color: p.accent, borderColor: p.page }}>
                  <i />
                </span>
                {p.scheme}
                {selected && <Check size={14} />}
              </button>
            )
          })}
      </div>
      <div className="seed-box">
        <div className="between">
          <strong>Генератор схем</strong>
          <button title="Случайная схема" onClick={random}>
            <Shuffle size={16} />
            Случайная
          </button>
        </div>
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
            {seed.toUpperCase()}
          </label>
          <button onClick={() => change(fromSeed(seed, light))}>Создать схему</button>
        </div>
      </div>
    </>
  )
}
