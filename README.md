# Quilombo da Serra · Capoeira

Site do grupo de capoeira **Quilombo da Serra** (Taboão da Serra - SP): fotos do grupo, publicações, calendário de eventos, horários das aulas, pré-inscrição, endereço com mapa e redes sociais. Todo o conteúdo é editável por um painel de administrador.

Projeto de Extensão Curricularizada (UniFECAF).

## Stack

| Camada    | Tecnologia                                         |
|-----------|----------------------------------------------------|
| Front-end | React 19 + TypeScript + Vite, React Router         |
| Back-end  | Supabase (Auth, Postgres com RLS, Storage)         |
| Container | Docker multi-stage (Node build → Nginx)            |
| Deploy    | Render (Web Service Docker, plano gratuito)        |

Custo: **zero**.

## Funcionalidades

**Site público**
- **Início:** carrossel de fotos do grupo em tela cheia (sem fotos, mostra a ilustração do berimbau), carrossel de publicações, próximos eventos, horários das aulas, mapa e redes sociais
- **Galeria:** todas as fotos, com ampliação (teclas ← → e Esc)
- **Pré-inscrição:** nome, idade, WhatsApp, turma de interesse e mensagem. Menores de 18 informam um responsável. Exige consentimento (LGPD) e tem um campo-armadilha contra robôs
- **Prévia ao compartilhar o link:** imagem e texto próprios no WhatsApp, Instagram e Facebook
- **Publicações:** "A história da capoeira", "Níveis de graduação" e "Sobre a associação"
- **Eventos:** calendário mensal (os dias com evento ficam marcados) e lista dos próximos eventos, com local e link para o mapa
- **Aulas:** horários por dia da semana, endereço, mapa e "Como chegar"
- Botões de redes sociais: aparecem só os que estiverem preenchidos

**Painel (`/admin`)**
- Publicações: criar, editar, excluir, rascunho e capa (sem capa, o site usa uma ilustração própria)
- Fotos: envio de várias de uma vez, legenda, ordem e exclusão
- Inscrições: lista com botão de WhatsApp (mensagem pronta), "marcar contatado", filtro de pendentes e **download em planilha (CSV)**
- Eventos: nome, início e término, local, endereço e informações
- Aulas: dia, horário, nome e público
- Informações e redes: nome do grupo, frase, endereço, CEP, Instagram, WhatsApp, Facebook, YouTube e e-mail

## Arquitetura

```
src/
├─ api/content.ts      # todas as consultas ao Supabase
├─ auth/               # sessão + rota protegida de admin
├─ components/         # Layout, carrossel, calendário, agenda, mapa, ilustrações SVG
├─ hooks/              # useAsync (carregar dados), useAction (salvar)
├─ lib/                # cliente Supabase, tipos, datas (fuso America/Sao_Paulo), redes, texto
├─ pages/              # Início, Publicação, Eventos, Aulas
│  └─ admin/           # painel
supabase/
├─ migrations/         # schema + RLS + storage (fonte da verdade do banco)
└─ seed/               # conteúdo inicial (textos em .md + data.json)
scripts/seed.mjs       # carrega o conteúdo inicial via API
```

### Banco

| Tabela     | Conteúdo                                         |
|------------|--------------------------------------------------|
| `settings` | linha única: nome, endereço, redes sociais       |
| `posts`    | publicações (texto, resumo, capa, ordem, rascunho)|
| `events`   | eventos com data/hora, local e endereço          |
| `classes`  | horários das aulas por dia da semana             |
| `photos`   | fotos do grupo (carrossel e galeria)             |
| `signups`  | pré-inscrições (visitante só envia; admin lê)    |
| `admins`   | quem pode editar                                 |

### Segurança

- RLS em todas as tabelas: **qualquer pessoa lê**, só quem está em `admins` escreve.
- Rascunhos (`published = false`) não aparecem para visitantes.
- Pré-inscrições: o visitante só **insere** e só nas colunas permitidas (privilégio por coluna). Ninguém além do admin lê. O banco recusa envio sem consentimento e menor de 18 sem responsável.
- Bucket `media`: leitura pública, upload só para admin (JPEG, PNG e WebP, até 5 MB).
- Criar conta no Supabase **não** dá acesso ao painel: o admin é cadastrado manualmente.
- Os textos das publicações não aceitam HTML. O formato é simples: `## título`, `- lista`, `**negrito**`.

## Rodando localmente

```bash
cp .env.example .env        # preencha com Project Settings → API do Supabase
docker compose up --build   # http://localhost:8080
```

Sem Docker: `npm install && npm run dev` (http://localhost:5173).

## Banco do zero (outro projeto Supabase)

1. Rode `supabase/migrations/*.sql` no **SQL Editor**.
2. Crie o usuário admin em **Authentication → Users → Add user** e libere o painel para ele:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'seu@email.com';
   ```
3. Carregue o conteúdo inicial:
   ```bash
   SEED_ADMIN_EMAIL=seu@email.com SEED_ADMIN_PASSWORD=... node --env-file=.env scripts/seed.mjs
   ```
4. Recomendado: em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up**, porque o site só tem login de admin.

## Deploy no Render

1. No Render: **New → Blueprint** → selecione este repositório (usa o `render.yaml`).
   - Ou: **New → Web Service** → repositório → **Language: Docker** → plano **Free**.
2. Em **Environment**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. O Render repassa as variáveis como *build args* do Docker, e o Vite as embute no build.
3. O Nginx escuta na porta da variável `PORT`, que o Render define automaticamente.
4. A prévia do link usa o endereço real do site: o Nginx troca `__ORIGIN__` do `index.html` pelo protocolo e domínio da requisição, então não há nada a configurar.

> No plano gratuito, o serviço "dorme" após um tempo sem acesso. A primeira visita depois disso demora alguns segundos.

**Supabase sem pausa:** o workflow `.github/workflows/keepalive.yml` consulta o banco a cada 3 dias. Cadastre os secrets `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` em *Settings → Secrets and variables → Actions*.

## Conteúdo a confirmar com o grupo

- Escala oficial de cordas (a publicação traz uma sequência de referência)
- Texto "Sobre a associação"
- Público e duração de cada aula (hoje: sábado, 10h e 11h, uma hora cada)
- Redes sociais e WhatsApp
- Fotos do grupo (com autorização de quem aparece, principalmente das crianças)
- O evento "Roda aberta (exemplo)" é só demonstração
