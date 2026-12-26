import { createContext, useContext, useState, type ReactNode } from 'react'

const samples = ['Полные списки', 'Мало записей', 'Без записей'] as const
const SampleContext = createContext({ index: 0, select: (_index: number) => {} })
export function SampleProvider({ children }: { children: ReactNode }) {
  const [index, select] = useState(0)
  return <SampleContext.Provider value={{ index, select }}>{children}</SampleContext.Provider>
}
export function useSample() {
  return useContext(SampleContext).index
}
export function SampleControl() {
  const { index, select } = useContext(SampleContext)
  return (
    <>
      <label className="row">
        Пример профиля
        <select value={index} onChange={(e) => select(Number(e.target.value))}>
          {samples.map((label, i) => (
            <option value={i} key={label}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <p>Меняет только данные в предпросмотре.</p>
    </>
  )
}
