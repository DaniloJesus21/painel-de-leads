# Painel de Leads

App pessoal (usuário único) para prospecção de sites para empresas locais.
Next.js 14 (App Router) + Tailwind + Supabase. Deploy na Vercel.

## Setup

1. Crie um projeto no Supabase e rode `supabase/schema.sql` no SQL Editor.
2. Em **Authentication → Providers → Email**, desative *Allow new users to sign up*.
3. Em **Authentication → Users**, crie a conta única (e-mail + senha).
4. Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. `npm install` e `npm run dev`.

## Deploy (Vercel)

Importe o repositório e defina `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
nas variáveis de ambiente.

## Observações

- `lib/config.ts` concentra `DIAS_ALERTA_SEM_RESPOSTA`, status, rótulos e cores.
- Os tipos em `types/database.ts` espelham `supabase/schema.sql`.
- `scripts/fix-exfat.cjs` só existe porque em discos exFAT (Windows) o `fs.readlink`
  retorna `EISDIR` e quebra o webpack; ele é carregado por `npm run dev` / `npm run build`
  e é inofensivo em outros ambientes.
