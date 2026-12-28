import { useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronUp, ChevronDown, GripVertical } from 'lucide-react'
import { groupInfo, move, layoutGroups, type Group } from '../theme/rows'
import type { Settings } from '../theme/model'
import styles from './arrange.css?inline'

type Props = {
  doc: Document
  s: Settings
  change: (next: Partial<Settings>) => void
  exit: () => void
}
type Slot = { id: Group; node: HTMLElement }
type Drag = { id: Group; x: number; y: number; over?: Group }
export function Arrange({ doc, s, change, exit }: Props) {
  const [slots, setSlots] = useState<Slot[]>([])
  const [drag, setDrag] = useState<Drag>()
  const [announcement, setAnnouncement] = useState('')
  const win = doc.defaultView!
  const [mobile, setMobile] = useState(() => win.innerWidth < 768)
  useLayoutEffect(() => {
    const query = win.matchMedia('(max-width:767px)')
    const sync = () => setMobile(query.matches)
    sync()
    query.addEventListener('change', sync)
    return () => query.removeEventListener('change', sync)
  }, [win])
  // Use an independent overlay so that site's child selectors and grid tracks
  // remain identical with the editor on and off.
  useLayoutEffect(() => {
    const observer = new ResizeObserver(position)
    const slots = layoutGroups(s, mobile)
      .map((id) => ({
        id,
        node: doc.querySelector<HTMLElement>('.l-page ' + groupInfo(s, mobile, id)[1])!,
      }))
      .filter((item) => item.node)
    setSlots(slots)
    function position() {
      for (const { id, node } of slots) {
        const box = doc.getElementById('move-' + id)
        if (!box) continue
        const { x, y, width, height } = node.getBoundingClientRect()
        Object.assign(box.style, {
          left: x + 'px',
          top: y + 'px',
          width: width + 'px',
          height: height + 'px',
          visibility: width && height ? 'visible' : 'hidden',
        })
      }
    }
    for (const { node } of slots) observer.observe(node)
    const raf = win.requestAnimationFrame(position)
    win.addEventListener('scroll', position, true)
    win.addEventListener('resize', position)
    return () => {
      observer.disconnect()
      win.cancelAnimationFrame(raf)
      win.removeEventListener('scroll', position, true)
      win.removeEventListener('resize', position)
    }
  }, [doc, s, win, mobile])
  function reorder(id: Group, target?: Group) {
    if (!target || id === target) return
    change(move(s, mobile, id, target))
    win.requestAnimationFrame(() => {
      const node = slots.find((item) => item.id === id)?.node
      if (!node) return
      const bounds = node.getBoundingClientRect()
      const bottom = win.innerHeight - (mobile ? 74 : 10)
      if (bounds.top < 0 || bounds.top > bottom - 45)
        win.scrollBy({ top: bounds.top - 54, behavior: 'instant' })
    })
    setAnnouncement(
      groupInfo(s, mobile, id)[0] +
        ', позиция ' +
        (slots.findIndex((slot) => slot.id === target) + 1),
    )
  }
  function hit(x: number, y: number) {
    if (y < 0 || y > win.innerHeight || x < 0 || x > win.innerWidth) return
    const margin = Math.max(6, s.gap / 2)
    return slots.find(({ node }) => {
      const r = node.getBoundingClientRect()
      return (
        x >= r.left - margin &&
        x <= r.right + margin &&
        y >= r.top - margin &&
        y <= r.bottom + margin
      )
    })?.id
  }
  useLayoutEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (drag) setDrag(undefined)
      else exit()
    }
    doc.addEventListener('keydown', key)
    return () => doc.removeEventListener('keydown', key)
  })
  useLayoutEffect(() => {
    if (!drag) return
    const { x, y } = drag
    const dy = y < 50 ? -10 : y > win.innerHeight - (mobile ? 90 : 50) ? 10 : 0
    if (!dy) return
    let raf: number
    function scroll() {
      win.scrollBy({ top: dy, behavior: 'instant' })
      const over = hit(x, y)
      setDrag((old) => (old && over !== old.over ? { ...old, over } : old))
      raf = win.requestAnimationFrame(scroll)
    }
    raf = win.requestAnimationFrame(scroll)
    return () => win.cancelAnimationFrame(raf)
  })
  return createPortal(
    <>
      <style>{styles}</style>
      <div className="mori-move" data-drag={!!drag}>
        <span role="status">{announcement}</span>
        {slots.map(({ id }, i) => {
          const title = groupInfo(s, mobile, id)[0]
          const direction =
            drag && slots.findIndex((slot) => slot.id === drag.id) < i ? 'after' : 'before'
          return (
            <div
              className="mori-slot"
              id={'move-' + id}
              key={id}
              data-target={drag?.over === id && drag.id !== id ? direction : undefined}
              data-source={drag?.id === id}
            >
              <div>
                <button
                  type="button"
                  aria-label={'Перетащить ' + title}
                  title="Перетащите к другому блоку или нажмите ↑ / ↓"
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                      e.preventDefault()
                      reorder(id, slots[i + (e.key === 'ArrowUp' ? -1 : 1)]?.id)
                    }
                  }}
                  onPointerDown={(e) => {
                    if (e.button !== 0 || !e.isPrimary) return
                    e.preventDefault()
                    e.currentTarget.setPointerCapture(e.pointerId)
                    setDrag({ id, x: e.clientX, y: e.clientY })
                  }}
                  onPointerMove={(e) => {
                    if (drag?.id !== id || !e.currentTarget.hasPointerCapture(e.pointerId)) return
                    setDrag({ id, x: e.clientX, y: e.clientY, over: hit(e.clientX, e.clientY) })
                  }}
                  onPointerCancel={() => setDrag(undefined)}
                  onLostPointerCapture={() => setDrag(undefined)}
                  onPointerUp={(e) => {
                    if (drag?.id === id) reorder(id, hit(e.clientX, e.clientY))
                    setDrag(undefined)
                  }}
                >
                  <GripVertical size={16} />
                  {title}
                </button>
                <button
                  title="Переместить на одну позицию назад"
                  aria-label={title + ' выше'}
                  disabled={!i}
                  onClick={() => reorder(id, slots[i - 1]?.id)}
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  title="Переместить на одну позицию вперёд"
                  aria-label={title + ' ниже'}
                  disabled={i === slots.length - 1}
                  onClick={() => reorder(id, slots[i + 1]?.id)}
                >
                  <ChevronDown size={16} />
                </button>
              </div>
            </div>
          )
        })}
        {drag && (
          <b
            style={{
              left: Math.min(win.innerWidth - 160, Math.max(6, drag.x + 10)),
              top: drag.y + 15,
            }}
          >
            {groupInfo(s, mobile, drag.id)[0]}
          </b>
        )}
      </div>
    </>,
    doc.body,
  )
}
