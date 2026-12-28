import { useState, useRef, useLayoutEffect, type ReactNode } from 'react'
import { Bold, Italic, Underline, Quote, Send, Eye, PenLine } from 'lucide-react'
import { avatar, pic } from './data'

// Local examples only. Shikimori renders its own editor, controls and permissions.
export function Composer({
  onAdd,
  message = false,
  reply,
}: {
  onAdd: (value: string) => void
  message?: boolean
  reply?: { text: string }
}) {
  const [draft, setDraft] = useState('')
  const [preview, setPreview] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  useLayoutEffect(() => {
    if (!reply) return
    setPreview(false)
    setDraft((previous) => reply.text + previous)
    const frame = requestAnimationFrame(() => field.current?.focus())
    return () => cancelAnimationFrame(frame)
  }, [reply])
  function mark(tag: string) {
    const t = field.current
    if (!t) return
    const a = t.selectionStart,
      b = t.selectionEnd
    const text = draft.slice(a, b) || 'Текст'
    setDraft(draft.slice(0, a) + '[' + tag + ']' + text + '[/' + tag + ']' + draft.slice(b))
    const start = a + tag.length + 2
    requestAnimationFrame(() => {
      t.focus()
      t.setSelectionRange(start, start + text.length)
    })
  }
  return (
    <div className="editor-container" onClick={(e) => e.stopPropagation()}>
      <div className="subheadline">{message ? 'Твоё сообщение' : 'Твой комментарий'}</div>
      <div className="b-shiki_editor">
        <div className="editor-controls">
          {(
            [
              ['b', 'Жирный', Bold],
              ['i', 'Курсив', Italic],
              ['u', 'Подчёркнутый', Underline],
              ['quote', 'Цитата', Quote],
            ] as const
          ).map(([tag, label, Icon]) => (
            <button
              type="button"
              key={tag}
              title={label}
              disabled={preview}
              onClick={() => mark(tag)}
            >
              <Icon size={16} />
            </button>
          ))}
          <button
            type="button"
            title={preview ? 'Редактировать' : 'Предпросмотр'}
            onClick={() => setPreview(!preview)}
            aria-pressed={preview}
          >
            {preview ? <PenLine size={16} /> : <Eye size={16} />}{' '}
            {preview ? 'Редактировать' : 'Предпросмотр'}
          </button>
        </div>
        {preview ? (
          <div className="preview body">{format(draft || 'Введите текст для предпросмотра')}</div>
        ) : (
          <textarea
            ref={field}
            placeholder={message ? 'Напишите сообщение…' : 'Напишите комментарий…'}
            value={draft}
            aria-label={message ? 'Пример поля сообщения' : 'Пример поля комментария'}
            onChange={(e) => setDraft(e.target.value)}
          />
        )}
        <div className="b-buttons">
          <button
            className="b-button"
            disabled={!draft.trim()}
            onClick={() => {
              onAdd(draft.trim())
              setPreview(false)
              setDraft('')
            }}
          >
            <Send size={15} />
            {message ? 'Отправить' : 'Написать'}
          </button>
          <span>Только в примере</span>
        </div>
      </div>
    </div>
  )
}

function format(value: string): ReactNode {
  const pattern = /\[(b|u|i|quote)\]([\s\S]*?)\[\/\1\]/g
  const parts: ReactNode[] = []
  let cursor = 0
  for (const match of value.matchAll(pattern)) {
    const Tag = match[1] === 'quote' ? 'blockquote' : (match[1] as 'b' | 'i' | 'u')
    parts.push(value.slice(cursor, match.index), <Tag key={match.index}>{match[2]}</Tag>)
    cursor = match.index + match[0].length
  }
  return [...parts, value.slice(cursor)]
}

export function ProfileFeed() {
  const [added, setAdded] = useState<string[]>([])
  const feed = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number>()
  const [reply, setReply] = useState<{ text: string }>()
  useLayoutEffect(() => {
    if (added.length && feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [added])
  return (
    <div className="block" data-edit="blocks" data-field="comments">
      <div className="subheadline" id="comments-head">
        <a href="#feed">Лента</a>
      </div>
      <div data-dynamic="topic">
        <div
          ref={feed}
          className="b-comments"
          tabIndex={0}
          aria-label="Комментарии профиля"
          role="region"
        >
          {[
            'Какой тайтл из списка посоветуешь посмотреть первым?',
            'Я бы начал со второго. В нём всего двенадцать серий.',
            'Спасибо! Добавил в планы на выходные.',
            'Ещё советую посмотреть короткометражку из той же подборки.',
            'А в каком порядке лучше смотреть?',
            '[quote]А в каком порядке лучше смотреть?[/quote]Сначала сериал, затем короткометражку.',
            'Можно добавить эту подборку в избранное?',
            'Да, нажми на закладку в шапке подборки.',
            'Нашёл, спасибо!',
            ...added,
          ].map((text, i) => (
            <div
              key={i}
              className={open === i ? 'b-comment aside-expanded' : 'b-comment'}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setOpen(undefined)
              }}
            >
              <div className="inner">
                <button
                  type="button"
                  aria-label="Действия"
                  aria-expanded={open === i}
                  className={open === i ? 'item-mobile selected' : 'item-mobile'}
                  onClick={(e) => {
                    e.stopPropagation()
                    setOpen(open === i ? undefined : i)
                  }}
                />
                {open === i && (
                  <aside className="buttons">
                    <div className="main-controls">
                      {(['reply', 'quote', 'cancel'] as const).map((action, n) => {
                        const label = ['Ответить', 'Цитировать', 'Отмена'][n]
                        return (
                          <a
                            href="#comments-head"
                            role="button"
                            key={action}
                            data-text={label}
                            aria-label={label}
                            className={'item-' + action}
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setOpen(undefined)
                              if (action !== 'cancel')
                                setReply({
                                  text:
                                    action === 'reply'
                                      ? i % 2 || i >= 9
                                        ? 'Пользователь, '
                                        : 'Гость, '
                                      : '[quote]' + text + '[/quote]\n',
                                })
                            }}
                          />
                        )
                      })}
                    </div>
                  </aside>
                )}
                <header>
                  <span className="linkeable">
                    <img src={i % 2 || i >= 9 ? avatar : pic(2)} alt="" />
                  </span>
                  <div className="name-date">
                    <a className="name">{i % 2 || i >= 9 ? 'Пользователь' : 'Гость'}</a>
                    <span className="time">
                      <time>{i >= 9 ? 'Только что' : 'Сегодня в 12:' + (15 + i * 5)}</time>
                    </span>
                  </div>
                </header>
                <div className="body">{format(text)}</div>
              </div>
            </div>
          ))}
        </div>
        <Composer reply={reply} onAdd={(text) => setAdded([...added, text])} />
      </div>
    </div>
  )
}

const inbox = [
  [
    ['Кира', '18:42', 'Я собрала короткие фильмы на выходные. Начнём с истории про маяк?'],
    ['Лин', '16:05', 'Фоновые рисунки из второй серии уже вышли отдельным альбомом.'],
    ['Сора', 'Вчера', 'Увидимся в клубе в субботу!'],
    ['Мио', 'Понедельник', 'Какая музыка тебе больше всего запомнилась в этом сезоне?'],
    ['Рэй', '12 января', 'Добавил твои рекомендации в список. Спасибо!'],
  ],
  [
    ['Новости клуба', 'Сегодня', 'В мастерской анимации началось голосование за фильм недели.'],
    ['Премьера', 'Вчера', 'Вышла новая серия тайтла из вашего списка.'],
    ['Подборки', 'Вчера', 'Клуб опубликовал подборку короткометражных фильмов.'],
  ],
  [
    ['Лин', 'Сегодня', 'Добавил вас в друзья.'],
    ['Клуб музыки', 'Вчера', 'Приглашение в клуб любителей музыки.'],
    ['Кира', '12 января', 'Ответила на ваш комментарий в теме недели.'],
  ],
]
function Message({
  name,
  time,
  children,
  own = false,
  index = 0,
  open,
  unread = false,
}: {
  name: string
  time: string
  children: ReactNode
  own?: boolean
  index?: number
  open?: () => void
  unread?: boolean
}) {
  return (
    <div
      className={open ? 'b-dialog' : 'b-message'}
      data-dynamic={open ? 'short_dialog' : 'message'}
    >
      <div className="inner">
        <aside className="markers">
          {!own && (
            <span className={'b-new_marker active' + (unread ? '' : ' off')} data-text="Новое" />
          )}
        </aside>
        <header>
          <span className="linkeable">
            <img src={own ? avatar : pic(index)} alt="" />
          </span>
          <div className="name-date">
            <a className="name" data-jump="profile">
              {name}
            </a>
            {!(open && typeof children === 'object') && (
              <span className="time">
                <time>{time}</time>
              </span>
            )}
            {open && (
              <a
                href="#dialog"
                aria-label={'Перейти к диалогу с ' + name}
                className="to_dialog"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  open()
                }}
              >
                Перейти к диалогу
              </a>
            )}
          </div>
        </header>
        <div className="body">{children}</div>
      </div>
    </div>
  )
}

export function Mail() {
  const [tab, setTab] = useState(0)
  const [thread, setThread] = useState<number>()
  const [sent, setSent] = useState<Record<number, string[]>>({})
  const [read, setRead] = useState<number[]>([])
  const target = thread === undefined ? undefined : inbox[0][thread]
  const [seenAlerts, setSeenAlerts] = useState(false)
  const count = (i: number) => (i === 0 ? 2 - read.length : i === 2 && !seenAlerts ? 1 : 0)
  const box = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    box.current?.ownerDocument.defaultView?.scrollTo(0, 0)
  }, [tab, thread])
  return (
    <div ref={box}>
      <header className="head">
        <h1>{target ? 'Переписка' : 'Почта'}</h1>
      </header>
      <div className="b-options-floated mobile-phone_portrait">
        {['Почта', 'Новости', 'Уведомления'].map((name, i) => (
          <a
            href={
              ['/profile/dialogs', '/profile/messages/news', '/profile/messages/notifications'][i]
            }
            key={name}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setTab(i)
              if (i === 2) setSeenAlerts(true)
              setThread(undefined)
            }}
            className={tab === i ? 'selected' : ''}
          >
            {name}
            {count(i) > 0 && <span className="brackets">{count(i)}</span>}
          </a>
        ))}
      </div>
      {target && thread !== undefined ? (
        <>
          <div className="subheadline">{target[0]}</div>
          <div data-dynamic="full_dialog">
            <div className="b-comments">
              <Message name={target[0]} index={thread} time="17:30">
                Привет! Ты уже видел новую подборку?
              </Message>
              <Message name="Пользователь" time="17:38" own>
                Только открыл. С чего посоветуешь начать?
              </Message>
              <Message name={target[0]} index={thread} time={target[1]}>
                {target[2]}
              </Message>
              {sent[thread]?.map((value, i) => (
                <Message key={i} name="Пользователь" time="Только что" own>
                  {format(value)}
                </Message>
              ))}
            </div>
            <Composer
              key={thread}
              message
              onAdd={(value) => setSent({ ...sent, [thread]: [...(sent[thread] ?? []), value] })}
            />
          </div>
        </>
      ) : (
        <>
          <div className="subheadline">{['Диалоги', 'Новости', 'Уведомления сайта'][tab]}</div>
          <div className={tab ? 'b-comments' : 'block'}>
            {inbox[tab].map(([name, time, text], i) => (
              <Message
                key={name}
                name={name}
                index={i}
                time={!tab && sent[i] ? 'Только что' : time}
                unread={
                  tab === 0 ? i < 2 && !read.includes(i) : tab === 2 && !seenAlerts && i === 0
                }
                open={
                  tab
                    ? undefined
                    : () => {
                        setThread(i)
                        if (i < 2 && !read.includes(i)) setRead([...read, i])
                      }
                }
              >
                {!tab && sent[i] ? (
                  <Message name="Пользователь" own time="Только что">
                    {format(sent[i].at(-1)!)}
                  </Message>
                ) : (
                  text
                )}
              </Message>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
