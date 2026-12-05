import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://kitarrykwoaxlrydethm.supabase.co'
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_cZrsEHE3NBApXxQRheeGjA_ouLJg4Pq'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

/* Link de recuperação de senha: o Supabase lê o endereço e já abre a sessão, então guardamos
   aqui (antes de o endereço ser limpo) se a pessoa chegou por esse link, ou se o link falhou. */
const hashInicial = typeof window !== 'undefined' ? window.location.hash : ''
export const linkRecuperacao = {
  valido: /type=recovery/.test(hashInicial),
  erro: /error_code=|error=/.test(hashInicial)
    ? new URLSearchParams(hashInicial.slice(1)).get('error_code') || 'invalido'
    : '',
}
supabase.auth.onAuthStateChange((evento) => {
  if (evento === 'PASSWORD_RECOVERY') linkRecuperacao.valido = true
})

/** Gera um identificador único (UUID) compatível com as tabelas do banco. */
export function novoId(): string {
  return crypto.randomUUID()
}
