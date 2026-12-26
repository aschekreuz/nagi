import { useState } from 'react'
import { Search } from 'lucide-react'
import { directory, pageLabel, type Page } from './tools'

export function PageDirectory({ page, select }: { page: Page; select: (id: Page) => void }) {
  const [query, setQuery] = useState('')
  const clean = (value: string) => value.toLowerCase().replaceAll('ё', 'е')
  const terms = clean(query).trim().split(/\s+/)
  const groups = directory
    .map(([name, ids]) => ({
      name,
      ids: ids.filter((id) => terms.every((term) => clean(pageLabel(id)).includes(term))),
    }))
    .filter((group) => group.ids.length)
  return (
    <>
      <label className="page-search">
        <Search size={16} />
        <input
          type="search"
          aria-label="Найти раздел"
          placeholder="Найти раздел"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && groups.length === 1 && groups[0].ids.length === 1)
              select(groups[0].ids[0])
          }}
        />
      </label>
      <div className="directory">
        {groups.map(({ name, ids }) => (
          <section key={name}>
            <h3>{name}</h3>
            {ids.map((id) => (
              <button key={id} aria-pressed={id === page} onClick={() => select(id)}>
                {pageLabel(id)}
              </button>
            ))}
          </section>
        ))}
        {!groups.length && <p role="status">Такого раздела нет в предпросмотре.</p>}
      </div>
    </>
  )
}
