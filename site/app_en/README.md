# Love Vision — portal do comprador

Portal do comprador: e-mail de compra, abertura do caso, sala de espera e dossiê.

| Arquivo | Função |
| --- | --- |
| `index.html` | E-mail de compra |
| `dashboard.html` | Nome e telefone do alvo |
| `status.html` | Varredura em andamento (58 horas a partir do início) |
| `report.html` | Dossiê |
| `api/case.js` | Casos, retomada por e-mail e regra de acesso |

## Requisitos

- Node.js 18 ou superior
- Postgres com SSL
- Vercel, para publicar a função `api/case.js` junto com as páginas

## Instalação

Na raiz desta pasta:

```bash
npm install
```

Copie `.env.example` para `.env.local` e preencha `DATABASE_URL`.

Rode o schema uma vez no banco novo:

```bash
psql "%DATABASE_URL%" -f schema.sql
```

No macOS ou Linux, use `$DATABASE_URL` no lugar de `%DATABASE_URL%`.

## Desenvolvimento

```bash
npx vercel dev
```

Abra o endereço que o CLI mostrar.

O e-mail `teste@safelinkspy.com` entra sem venda e fica na sala de espera. Esse login não abre o dossiê.

## Quem pode entrar

A API libera o e-mail quando existe um evento `sale` em `zs_events`, no campo `meta.customerEmail`, nos últimos 18 meses. O evento de dinheiro mais recente decide: um `sale_refund` ou `sale_chargeback` posterior revoga o acesso. Uma venda nova depois disso libera de novo.

O exemplo comentado no final de `schema.sql` mostra o insert. Troque o e-mail antes de executar.

`member_cases` e `member_unlocks` nascem sozinhas na primeira gravação.

## Deploy

1. Crie um repositório novo no GitHub e envie esta pasta.
2. Na Vercel, importe esse repositório. A raiz do projeto é a raiz do repositório.
3. Em Settings → Environment Variables, crie `DATABASE_URL` em Production e Preview.
4. Publique. As páginas estáticas e `api/case.js` sobem juntas.

Use um banco exclusivo deste portal. Não reutilize o projeto Vercel nem as credenciais da operação de origem.

## Fora deste pacote

Ficaram de fora funil, páginas de venda, quizzes, upsells, painel de suporte, e-mails, webhooks de pagamento e rastreamento de campanha. O visual e o fluxo do portal foram mantidos.
