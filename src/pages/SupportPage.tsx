import { Recognitions } from '../components/Institutional'
import { Support } from '../components/Support'

/** Página própria de doações, para compartilhar o link direto (/apoie). */
export function SupportPage() {
  return (
    <>
      <Support />
      <section className="band band--ink">
        <div className="container">
          <Recognitions />
        </div>
      </section>
    </>
  )
}
