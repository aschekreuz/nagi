import { useEffect, useReducer, useState } from 'react'
import { defaults, parseSettings, type Settings } from '../theme/model'
import { release } from '../theme/release'
const storageKey = 'nagi:' + release
type State = {
  past: Settings[]
  present: Settings
  future: Settings[]
  last?: string
  time?: number
}
type Action =
  | { type: 'change'; patch: Partial<Settings>; time: number; group?: string }
  | { type: 'undo' | 'redo' }
function init(): State {
  let present = defaults
  try {
    const current =
      localStorage.getItem(storageKey) ??
      localStorage.getItem('nagi:2.29.0') ??
      localStorage.getItem('nagi:2.28.0') ??
      localStorage.getItem('nagi:2.27.0') ??
      localStorage.getItem('nagi:2.26.0') ??
      localStorage.getItem('nagi:2.25.0') ??
      localStorage.getItem('nagi:2.24.0') ??
      localStorage.getItem('nagi:2.23.0') ??
      localStorage.getItem('nagi:2.22.0') ??
      localStorage.getItem('nagi:2.21.0') ??
      localStorage.getItem('nagi:2.20.2') ??
      localStorage.getItem('nagi:2.20.1') ??
      localStorage.getItem('nagi:2.20.0') ??
      localStorage.getItem('nagi:2.19.5') ??
      localStorage.getItem('nagi:2.19.4') ??
      localStorage.getItem('nagi:2.19.3') ??
      localStorage.getItem('nagi:2.19.2') ??
      localStorage.getItem('nagi:2.19.1') ??
      localStorage.getItem('nagi:2.19.0') ??
      localStorage.getItem('nagi:2.18.1') ??
      localStorage.getItem('nagi:2.18.0') ??
      localStorage.getItem('nagi:2.17.0') ??
      localStorage.getItem('nagi:2.16.0') ??
      localStorage.getItem('nagi:2.15.0') ??
      localStorage.getItem('nagi:2.14.0') ??
      localStorage.getItem('nagi:2.13.2') ??
      localStorage.getItem('nagi:2.13.1') ??
      localStorage.getItem('nagi:2.13.0') ??
      localStorage.getItem('nagi:2.12.0') ??
      localStorage.getItem('nagi:2.11.0') ??
      localStorage.getItem('nagi:2.10.1') ??
      localStorage.getItem('nagi:2.10.0') ??
      localStorage.getItem('nagi:2.9.6') ??
      localStorage.getItem('nagi:2.9.5') ??
      localStorage.getItem('nagi:2.9.3') ??
      localStorage.getItem('nagi:2.9.4') ??
      localStorage.getItem('nagi:2.9.2') ??
      localStorage.getItem('nagi:2.9.1') ??
      localStorage.getItem('nagi:2.9')
    const data =
      current ??
      localStorage.getItem('nagi:2.8') ??
      localStorage.getItem('nagi:2') ??
      localStorage.getItem('nagi:1') ??
      localStorage.getItem('mori:4') ??
      localStorage.getItem('mori:3') ??
      localStorage.getItem('mori:2')
    if (data) present = parseSettings(data)
    if (!current && present.radius === 7) present = { ...present, radius: defaults.radius }
    // Older builds saved even untouched defaults on the first page load.
    if (
      !current &&
      (Object.keys(defaults) as (keyof Settings)[]).every(
        (key) => key === 'menuLabels' || present[key] === defaults[key],
      )
    )
      present = defaults
  } catch {
    /* Private windows may disable storage. */
  }
  return { past: [], present, future: [] }
}
function reduce(state: State, action: Action): State {
  const { past, present, future } = state
  if (action.type === 'change') {
    if (!Object.entries(action.patch).some(([k, v]) => present[k as keyof Settings] !== v))
      return state
    const merge =
      action.group && action.group === state.last && action.time - (state.time ?? 0) < 600
    return {
      past: merge ? past : [...past.slice(-39), present],
      present: { ...present, ...action.patch },
      future: [],
      last: action.group,
      time: action.time,
    }
  }
  if (action.type === 'undo' && past.length)
    return { past: past.slice(0, -1), present: past.at(-1)!, future: [present, ...future] }
  if (action.type === 'redo' && future.length)
    return { past: [...past, present], present: future[0], future: future.slice(1) }
  return state
}
export function useEditor() {
  const [state, dispatch] = useReducer(reduce, null, init)
  const [saved, setSaved] = useState(true)
  function change(patch: Partial<Settings>, group?: string) {
    dispatch({ type: 'change', patch, group, time: Date.now() })
  }
  const undo = () => dispatch({ type: 'undo' })
  const redo = () => dispatch({ type: 'redo' })
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        (!e.ctrlKey && !e.metaKey) ||
        (e.target instanceof HTMLInputElement &&
          ['text', 'url', 'number', 'password'].includes(e.target.type)) ||
        e.target instanceof HTMLTextAreaElement ||
        document.querySelector('dialog[open]')
      )
        return
      if (e.code === 'KeyZ' || e.code === 'KeyY') {
        e.preventDefault()
        if (e.shiftKey || e.code === 'KeyY') redo()
        else undo()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    const save = () => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state.present))
        setSaved(true)
      } catch {
        setSaved(false)
      }
    }
    const timer = setTimeout(save, 160)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', save)
    }
  }, [state.present])
  return {
    s: state.present,
    change,
    undo,
    redo,
    saved,
    canUndo: !!state.past.length,
    canRedo: !!state.future.length,
  }
}
export type Editor = ReturnType<typeof useEditor>
