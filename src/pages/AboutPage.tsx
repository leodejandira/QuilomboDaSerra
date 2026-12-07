import { Link } from 'react-router-dom'
import { CultureSeal, ImpactNumbers, Partners, SdgList, Timeline } from '../components/Institutional'
import { CNPJ, LEMA, MISSAO, RAZAO_SOCIAL, VALORES, VISAO } from '../content/institucional'

export function AboutPage() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">O Espaço</p>
          <h1>Cultura, formação, convivência e transformação social</h1>
          <p className="lead">
            Um encontro de amigos em prol da comunidade do Jardim Trianon, em Taboão da Serra. Desde 2000, nascido do
            sonho e da promessa da Dona Rosa.
          </p>
        </div>
      </section>

      <section className="container section narrow">
        <h2>Nossa história</h2>
        <div className="prose">
          <p>
            Tudo começou em <strong>2000</strong>, com a <strong>Dona Rosa</strong>, mulher negra, periférica e liderança
            da comunidade. Após ter seu pedido religioso atendido, ela cumpriu a promessa de realizar, todos os anos de
            sua vida, festas para as crianças da comunidade, com bolos, doces, brinquedos e muito lazer. Tudo organizado
            e produzido pelos próprios moradores. O gesto ganhou força e chegou à proporção que tem hoje.
          </p>
          <p>
            A sede fica na Travessa Irati, na favela Irati, bairro do Trianon: um território com baixa infraestrutura
            habitacional e muitas famílias em situação de exclusão social. Nesse cenário, o Espaço desenvolve
            atividades para toda a população, para potencializar a qualidade de vida e promover a cidadania.
          </p>
          <p>
            Hoje o Espaço é referência em Taboão da Serra como lugar de cultura, formação e lazer, unindo a{' '}
            <Link to="/publicacoes/capoeira-angola">Capoeira Angola</Link> e suas vertentes à{' '}
            <Link to="/publicacoes/horta-popular-comunidade-irati">permacultura periférica</Link> para fortalecer as
            culturas das periferias.
          </p>
        </div>
      </section>

      <section className="band band--yellow">
        <div className="container">
          <ImpactNumbers />
        </div>
      </section>

      <section className="container section grid-2">
        <div>
          <h2>Missão</h2>
          <p>{MISSAO}</p>
        </div>
        <div>
          <h2>Visão</h2>
          <p>{VISAO}</p>
        </div>
      </section>

      <section className="container section">
        <h2>Valores</h2>
        <ul className="values">
          {VALORES.map((v) => (
            <li key={v.nome}>
              <h3>{v.nome}</h3>
              <p>{v.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container section narrow">
        <h2>Linha do tempo</h2>
        <Timeline />
      </section>

      <section className="band band--ink">
        <div className="container grid-2">
          <CultureSeal />
          <div>
            <p className="eyebrow">Parcerias e articulações</p>
            <Partners />
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>Objetivos de Desenvolvimento Sustentável</h2>
        <SdgList />
        <p className="muted small legal">
          {RAZAO_SOCIAL} · CNPJ {CNPJ} · {LEMA}
        </p>
      </section>
    </>
  )
}
