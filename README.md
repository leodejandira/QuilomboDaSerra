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
| `/`                   | Selo de patrimônio, fotos do Espaço, números de impacto, faixa Apoie o Espaço, quem somos, eixos de atuação, publicações, agenda, atividades da semana, reconhecimentos, Ponto de Cultura e parceiros, ODS e mapa |
| `/o-espaco`           | História (Dona Rosa, 2000), missão, visão, valores, linha do tempo 2000–2027, certificação |
| `/atividades`         | Grade semanal com professores e lista de todas as atividades                             |
| `/eventos`            | Calendário mensal e próximos eventos                                                     |
| `/galeria`            | Fotos com ampliação                                                                       |
| `/apoie`              | Doações (Pix e link quando cadastrados, botão do WhatsApp), formas de apoiar, prestação de contas (PDFs e links) e reconhecimentos |
| `/publicacoes/:slug`  | Capoeira Angola, formação e artes, horta, rodas de conversa, ações solidárias, Abrinq     |
| `/inscricao`          | Pré-inscrição (responsável para menores de 18, consentimento LGPD)                         |
| `/admin`              | Painel: publicações, fotos, eventos, atividades, inscrições (com planilha CSV), institucional, informações, backup |

## Onde fica cada conteúdo

Tudo é editável no painel (`/admin`):

| Aba             | O que edita                                                                                       |
|-----------------|---------------------------------------------------------------------------------------------------|
| Publicações     | textos, capas, ordem, rascunho                                                                    |
| Fotos           | carrossel do topo e galeria                                                                       |
| Eventos         | agenda                                                                                            |
| Atividades      | grade semanal (dia, horário, professor)                                                           |
| Inscrições      | pré-inscrições recebidas, planilha CSV                                                            |
| Institucional   | missão, visão, história, lema, razão social, CNPJ, Ponto de Cultura, logo, fachada, imagem de prévia de links, selo do topo, doações (texto, Pix, link), formas de apoiar, reconhecimentos, prestação de contas (PDF até 10 MB ou link), números de impacto, valores, eixos, lista de atividades, parceiros, linha do tempo e ODS |
| Contato e redes | nome, frase, endereço, WhatsApp, Instagram, Facebook, YouTube, e-mail                              |
| Backup          | baixa um .zip com todo o conteúdo e as imagens; restaura um .zip (substitui tudo, pede confirmação) |

### Backup

O .zip tem `backup.json` (todas as tabelas de conteúdo) e a pasta `media/` (imagens usadas pelo site). Pré-inscrições só entram se marcadas, porque têm dados pessoais (LGPD). Logins de administradores não entram. A restauração envia as imagens e depois troca as tabelas numa única transação (função `restore_content`, só para admins): se algo falhar, nada muda.

Ficam no código só os nomes e as cores oficiais dos 17 ODS (`src/lib/sdg.ts`), os títulos das seções e o ícone da aba do navegador (`public/favicon.png`).

O **conteúdo inicial** está em `supabase/seed/`: publicações (`posts/*.md`), capas, fotos, atividades e eventos (`data.json`), institucional (`institutional.json`) e a imagem de prévia (`site/og-image.jpg`).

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
   `--reset` apaga publicações, fotos, eventos, atividades e listas institucionais antes de carregar. Pré-inscrições nunca são apagadas.
4. Recomendado: desligue **Allow new users to sign up** em Authentication, porque só o admin faz login.

## Deploy no Render

O serviço usa o `render.yaml` (Docker, plano Free) e publica sozinho a cada commit na `main`. Variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`, repassadas ao Docker como *build args*. O Nginx escuta na porta `PORT` do Render e preenche o endereço do site (`__ORIGIN__` no `index.html`). A imagem de prévia fica no Supabase, em `media/site/og-image`, e é trocada pela aba Institucional. O endereço dela é montado no build a partir de `VITE_SUPABASE_URL`.

**Supabase sem pausa:** o workflow `.github/workflows/keepalive.yml` consulta o banco a cada 3 dias. Precisa dos secrets `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`.

## Fontes do conteúdo

- Portfólio Institucional do Espaço Cultura no Beco (out/2026)
- Instagram [@espacoculturanobeco](https://instagram.com/espacoculturanobeco): grade de cursos 2026, novas turmas de agosto/2026, agenda de fim de ano
- Fotos da Páscoa no Beco (abr/2026) e da formação com a Fundação Abrinq (ago/2026), cedidas pela coordenação com autorização de uso
