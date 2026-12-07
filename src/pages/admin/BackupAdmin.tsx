import { useState, type ChangeEvent } from 'react'
import { createBackup, readBackup, restoreBackup, type LoadedBackup } from '../../api/backup'
import { useAction } from '../../hooks/useAction'

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  a.click()
  URL.revokeObjectURL(url)
}

function ExportCard() {
  const { busy, error, run } = useAction()
  const [withSignups, setWithSignups] = useState(false)
  const [progress, setProgress] = useState('')

  function onExport() {
    void run(async () => {
      const blob = await createBackup(withSignups, setProgress)
      const day = new Date().toISOString().slice(0, 10)
      download(blob, `backup-espaco-cultura-no-beco-${day}.zip`)
      setProgress('Backup baixado.')
    })
  }

  return (
    <section className="card form">
      <h2>Fazer backup</h2>
      <p className="muted small">
        Baixa um .zip com todo o conteúdo do site (textos, publicações, eventos, atividades, fotos e itens
        institucionais) e as imagens. Guarde em um lugar seguro.
      </p>
      <label className="check">
        <input type="checkbox" checked={withSignups} onChange={(e) => setWithSignups(e.target.checked)} />
        Incluir pré-inscrições
      </label>
      {withSignups && (
        <p className="warning small">
          As pré-inscrições têm dados pessoais (nome, telefone, idade, responsáveis). Pela LGPD, guarde esse arquivo
          só em local privado e apague quando não precisar mais.
        </p>
      )}
      {error && <p className="error">{error}</p>}
      {progress && <p className="muted small">{progress}</p>}
      <button type="button" disabled={busy} onClick={onExport}>{busy ? 'Gerando…' : 'Baixar backup'}</button>
    </section>
  )
}

function RestoreCard() {
  const { busy, error, run } = useAction()
  const [loaded, setLoaded] = useState<LoadedBackup | null>(null)
  const [progress, setProgress] = useState('')
  const [confirmText, setConfirmText] = useState('')

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    setLoaded(null)
    setProgress('')
    setConfirmText('')
    if (file) void run(async () => setLoaded(await readBackup(file)))
  }

  function onRestore() {
    if (!loaded) return
    void run(async () => {
      await restoreBackup(loaded, setProgress)
      setLoaded(null)
      setConfirmText('')
      setProgress('Backup restaurado. Recarregue o site para ver o conteúdo.')
    })
  }

  const s = loaded?.summary
  return (
    <section className="card form">
      <h2>Restaurar backup</h2>
      <p className="muted small">
        Substitui todo o conteúdo atual pelo do arquivo. Faça um backup do estado atual antes. Logins de administradores
        não mudam.
      </p>
      <label>
        Arquivo de backup (.zip)
        <input type="file" accept=".zip,application/zip" onChange={onFile} disabled={busy} />
      </label>

      {s && (
        <div className="backup-summary">
          <p>
            Backup de <strong>{new Date(s.createdAt).toLocaleString('pt-BR')}</strong>, válido. Vai substituir:
          </p>
          <ul>
            {s.counts.map((c) => <li key={c.label}>{c.label}: <strong>{c.count}</strong></li>)}
            <li>Textos, contatos e doações (informações do site)</li>
            <li>Imagens: <strong>{s.files}</strong></li>
          </ul>
          {!s.hasSignups && <p className="muted small">Sem pré-inscrições: as atuais serão mantidas.</p>}
          <label>
            Para confirmar, digite <strong>RESTAURAR</strong>
            <input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
          </label>
          <button type="button" className="danger" disabled={busy || confirmText !== 'RESTAURAR'} onClick={onRestore}>
            {busy ? 'Restaurando…' : 'Substituir conteúdo'}
          </button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      {progress && <p className={progress.startsWith('Backup restaurado') ? 'success' : 'muted small'}>{progress}</p>}
    </section>
  )
}

export function BackupAdmin() {
  return (
    <div className="stack">
      <h1>Backup</h1>
      <ExportCard />
      <RestoreCard />
    </div>
  )
}
