import type { FormEvent } from 'react'
import { deleteItem, listItems, listPosts, saveItem } from '../../api/content'
import { useAction } from '../../hooks/useAction'
import { useAsync } from '../../hooks/useAsync'
import type { ItemKind, ItemRow } from '../../lib/database.types'

type FieldKey = 'title' | 'body' | 'link' | 'highlight'

export type Field = {
  key: FieldKey
  label: string
  type: 'text' | 'textarea' | 'checkbox' | 'post'
  placeholder?: string
}

type Props = { kind: ItemKind; title: string; hint?: string; fields: Field[] }

function readItem(form: FormData, kind: ItemKind, position: number): Omit<ItemRow, 'id'> {
  return {
    kind,
    position,
    title: String(form.get('title') ?? '').trim(),
    body: String(form.get('body') ?? '').trim(),
    link: String(form.get('link') ?? ''),
    highlight: form.has('highlight'),
  }
}

/** Editor de uma lista institucional: editar, reordenar, excluir e adicionar itens. */
export function ListEditor({ kind, title, hint, fields }: Props) {
  const items = useAsync(() => listItems(kind), [kind])
  const posts = useAsync(listPosts)
  const { busy, error, run } = useAction()
  const list = items.data ?? []

  function inputs(item?: ItemRow) {
    return fields.map((f) => {
      const id = `${kind}-${item?.id ?? 'new'}-${f.key}`
      if (f.type === 'checkbox') {
        return (
          <label key={f.key} className="check" htmlFor={id}>
            <input id={id} type="checkbox" name={f.key} defaultChecked={item?.highlight} /> {f.label}
          </label>
        )
      }
      if (f.type === 'post') {
        return (
          <label key={f.key} htmlFor={id}>
            {f.label}
            <select id={id} name={f.key} defaultValue={item?.link ?? ''}>
              <option value="">Nenhuma</option>
              {posts.data?.map((p) => <option key={p.id} value={p.slug}>{p.title}</option>)}
            </select>
          </label>
        )
      }
      const value = item ? String(item[f.key]) : ''
      return (
        <label key={f.key} htmlFor={id}>
          {f.label}
          {f.type === 'textarea' ? (
            <textarea id={id} name={f.key} rows={2} defaultValue={value} placeholder={f.placeholder} />
          ) : (
            <input id={id} name={f.key} defaultValue={value} placeholder={f.placeholder} required={f.key === 'title'} />
          )}
        </label>
      )
    })
  }

  function onSave(e: FormEvent<HTMLFormElement>, item?: ItemRow) {
    e.preventDefault()
    const form = e.currentTarget
    const position = item?.position ?? (list.length ? Math.max(...list.map((i) => i.position)) + 1 : 0)
    void run(async () => {
      await saveItem(readItem(new FormData(form), kind, position), item?.id)
      if (!item) form.reset()
      await items.reload()
    })
  }

  /** Troca a posição com o vizinho. */
  function move(index: number, delta: number) {
    const a = list[index]
    const b = list[index + delta]
    if (!b) return
    void run(async () => {
      const { id: idA, ...restA } = a
      const { id: idB, ...restB } = b
      const posA = a.position === b.position ? a.position + delta : b.position
      await saveItem({ ...restA, position: posA }, idA)
      await saveItem({ ...restB, position: a.position }, idB)
      await items.reload()
    })
  }

  function onDelete(item: ItemRow) {
    if (!window.confirm(`Excluir "${item.title}"?`)) return
    void run(async () => {
      await deleteItem(item.id)
      await items.reload()
    })
  }

  return (
    <section className="card list-editor" id={kind}>
      <h2>{title}</h2>
      {hint && <p className="muted small">{hint}</p>}
      {items.error && <p className="error">{items.error}</p>}
      {error && <p className="error">{error}</p>}

      {list.map((item, i) => (
        <form key={`${item.id}-${item.position}`} className="list-editor__row" onSubmit={(e) => onSave(e, item)}>
          <div className="list-editor__fields">{inputs(item)}</div>
          <div className="row-actions">
            <button className="round" type="button" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label="Subir">↑</button>
            <button className="round" type="button" onClick={() => move(i, 1)} disabled={busy || i === list.length - 1} aria-label="Descer">↓</button>
            <button disabled={busy}>Salvar</button>
            <button type="button" className="danger" onClick={() => onDelete(item)} disabled={busy}>Excluir</button>
          </div>
        </form>
      ))}

      <form className="list-editor__row list-editor__new" onSubmit={(e) => onSave(e)}>
        <div className="list-editor__fields">{inputs()}</div>
        <div className="row-actions">
          <button disabled={busy}>+ Adicionar</button>
        </div>
      </form>
    </section>
  )
}
