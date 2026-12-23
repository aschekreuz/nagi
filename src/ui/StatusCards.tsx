import { statuses } from '../theme/model'
import type { Editor } from './useEditor'
export function StatusCards({ s, change }: Editor) {
  return (
    <div className="status-cards" data-option="statusCards">
      <div>
        <strong>Карточки</strong>
        <b>Аниме</b>
        <b>Манга</b>
      </div>
      {statuses.map(({ anime, manga, type }, i) => (
        <div key={type}>
          <span>{anime === manga ? anime : anime + ' / ' + manga.toLowerCase()}</span>
          {(['hideAnime', 'hideManga'] as const).map((field, k) => (
            <input
              key={field}
              type="checkbox"
              role="switch"
              aria-label={k ? 'Манга · ' + manga : 'Аниме · ' + anime}
              checked={!(s[field] & (1 << i))}
              onChange={() => change({ [field]: s[field] ^ (1 << i) })}
            />
          ))}
        </div>
      ))}
      <button
        className="link"
        onClick={() => change({ hideAnime: 0, hideManga: 0 })}
        disabled={!(s.hideAnime || s.hideManga)}
      >
        Показать все статусы
      </button>
      <p>Меняется только профиль. В ваших списках останутся все записи.</p>
    </div>
  )
}
