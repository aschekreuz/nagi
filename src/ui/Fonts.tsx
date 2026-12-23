import { options } from '../theme/model'
import type { Editor } from './useEditor'
export function Fonts({ s, change }: Editor) {
  return (
    <div data-option="font" className="fonts">
      {options.font.map((f) => (
        <button
          key={f}
          type="button"
          aria-pressed={f === s.font}
          onClick={() => change({ font: f })}
          style={{ fontFamily: f === 'Системный' ? 'system-ui' : f }}
        >
          <span>Аа</span>
          {f}
        </button>
      ))}
    </div>
  )
}
