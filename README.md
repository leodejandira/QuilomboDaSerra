# Espaço Cultura no Beco

Site do **Espaço Cultura no Beco** (Associação Cultural Becos e Vielas), Ponto de Cultura no Jardim Trianon, em Taboão da Serra (SP). Reúne a história do Espaço, as atividades e horários, a agenda, fotos, pré-inscrição e um painel para a coordenação atualizar tudo sem mexer em código.

Projeto de Extensão Curricularizada (UniFECAF).

## Stack

| Camada    | Tecnologia                                      |
|-----------|-------------------------------------------------|
| Front-end | React 19 + TypeScript + Vite, React Router      |
| Back-end  | Supabase (Auth, Postgres com RLS, Storage)      |
| Container | Docker multi-stage (Node build → Nginx)         |
| Deploy    | Render (Web Service Docker, plano gratuito)     |

Custo: **zero**.

## Páginas

| Rota                  | Conteúdo                                                                                  |
|-----------------------|-------------------------------------------------------------------------------------------|
| `/`                   | Fotos do Espaço, números de impacto, quem somos, eixos de atuação, publicações, agenda, atividades da semana, Ponto de Cultura e parceiros, ODS e mapa |
| `/o-espaco`           | História (Dona Rosa, 2000), missão, visão, valores, linha do tempo 2000–2027, certificação |
| `/atividades`         | Grade semanal com professores e lista de todas as atividades                             |
| `/eventos`            | Calendário mensal e próximos eventos                                                     |
| `/galeria`            | Fotos com ampliação                                                                       |
| `/publicacoes/:slug`  | Capoeira Angola, formação e artes, horta, rodas de conversa, ações solidárias, Abrinq     |
| `/inscricao`          | Pré-inscrição (responsável para menores de 18, consentimento LGPD)                         |
| `/admin`              | Painel: publicações, fotos, eventos, atividades, inscrições (com planilha CSV), informações |

## Onde fica cada conteúdo

- **Editável no painel** (banco de dados): publicações, fotos, eventos, atividades e horários, pré-inscrições, endereço e redes sociais.
- **No código** (`src/content/institucional.ts`): missão, visão, valores, números de impacto, eixos, parceiros, ODS, linha do tempo e dados do Ponto de Cultura. São textos do Portfólio Institucional que mudam pouco.
- **Conteúdo inicial** (`supabase/seed/`): textos das publicações (`posts/*.md`), capas, fotos, atividades e eventos (`data.json`).

As **5 primeiras fotos** da aba Fotos passam no topo da página inicial, então deixe as horizontais no começo. Sem fotos, o topo mostra a fachada.

## Identidade visual

Paleta tirada do próprio Espaço: o **preto** do selo, o **amarelo** das paredes da sede, o **vermelho** do grafite "Cultura no Beco" da fachada e o **verde** da horta. Os títulos usam **Bebas Neue** (licença OFL), condensada como a do portfólio. O selo foi vetorizado a partir do portfólio (`public/logo.svg`).

## Arquitetura

```
src/
├─ api/content.ts          # consultas ao Supabase
├─ auth/                   # sessão + rota protegida de admin
├─ components/             # Layout, Hero, carrossel, calendário, agenda, blocos institucionais
├─ content/institucional.ts
├─ hooks/                  # useAsync (carregar), useAction (salvar)
├─ lib/                    # cliente Supabase, tipos, datas (America/Sao_Paulo), redes, texto
├─ pages/                  # Início, O Espaço, Atividades, Agenda, Galeria, Publicação, Pré-inscrição
│  └─ admin/
supabase/
├─ migrations/             # schema + RLS + storage
└─ seed/                   # conteúdo inicial
scripts/seed.mjs           # carrega o conteúdo via API (com --reset)
```

### Segurança

- RLS em todas as tabelas: **qualquer pessoa lê**, só quem está em `admins` escreve.
- Pré-inscrições: o visitante só envia e só nas colunas permitidas. Só o admin lê. O banco recusa envio sem consentimento ou de menor de 18 sem responsável.
- Bucket `media`: leitura pública, upload só para admin (JPEG, PNG e WebP, até 5 MB).
- A chave do front é a **publishable**, pública por design. A segurança está no RLS.

## Rodando localmente

```bash
cp .env.example .env        # Project Settings → API do Supabase
docker compose up --build   # http://localhost:8080
```

Sem Docker: `npm install && npm run dev` (http://localhost:5173).

## Banco do zero (outro projeto Supabase)

1. Rode `supabase/migrations/*.sql` no **SQL Editor**.
2. Crie o admin em **Authentication → Users → Add user** e libere o painel:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'seu@email.com';
   ```
3. Carregue o conteúdo:
   ```bash
   SEED_ADMIN_EMAIL=seu@email.com SEED_ADMIN_PASSWORD=... node --env-file=.env scripts/seed.mjs
   ```
   `--reset` apaga publicações, fotos, eventos e atividades antes de carregar. Pré-inscrições nunca são apagadas.
4. Recomendado: desligue **Allow new users to sign up** em Authentication, porque só o admin faz login.

## Deploy no Render

O serviço usa o `render.yaml` (Docker, plano Free) e publica sozinho a cada commit na `main`. Variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, repassadas ao Docker como *build args*. O Nginx escuta na porta `PORT` do Render e preenche o endereço absoluto da prévia de links (`__ORIGIN__` no `index.html`).

**Supabase sem pausa:** o workflow `.github/workflows/keepalive.yml` consulta o banco a cada 3 dias. Precisa dos secrets `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`.

## Fontes do conteúdo

- Portfólio Institucional do Espaço Cultura no Beco (out/2026)
- Instagram [@espacoculturanobeco](https://instagram.com/espacoculturanobeco): grade de cursos 2026, novas turmas de agosto/2026, agenda de fim de ano
- Fotos da Páscoa no Beco (abr/2026) e da formação com a Fundação Abrinq (ago/2026), cedidas pela coordenação com autorização de uso
