/* Recuperação de senha por e-mail (Supabase Auth).
   O link do e-mail abre /redefinir-senha, onde a pessoa cria a senha nova.
   Atenção: o e-mail só chega para clientes se o projeto do Supabase tiver um serviço de
   envio próprio (SMTP) configurado; o envio padrão do Supabase só entrega para a equipe. */
import { supabase } from './supabase'

export const SENHA_MINIMA = 8

function traduzirErro(mensagem: string): string {
  const m = mensagem.toLowerCase()
  if (m.includes('rate limit') || m.includes('security purposes') || m.includes('only request'))
    return 'Muitas tentativas seguidas. Aguarde alguns minutos e tente de novo.'
  if (m.includes('not authorized') || m.includes('error sending'))
    return 'Não foi possível enviar o e-mail agora. Fale com a loja pelo WhatsApp.'
  if (m.includes('invalid') && m.includes('email')) return 'Confira o e-mail digitado.'
  if (m.includes('different from the old')) return 'A nova senha precisa ser diferente da anterior.'
  if (m.includes('weak') || m.includes('at least'))
    return `Use uma senha mais forte, com pelo menos ${SENHA_MINIMA} caracteres.`
  if (m.includes('session') || m.includes('jwt') || m.includes('expired'))
    return 'O link expirou. Peça um novo link de recuperação.'
  return 'Não foi possível concluir agora. Tente de novo em instantes.'
}

/** Envia o link de redefinição. `voltarPara` é a tela aberta depois de criar a senha nova. */
export async function enviarLinkRedefinicao(email: string, voltarPara = '/') {
  const redirectTo = `${window.location.origin}/redefinir-senha?voltar=${encodeURIComponent(voltarPara)}`
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
  if (error) throw new Error(traduzirErro(error.message))
}

/** Grava a senha nova (a pessoa já está com a sessão aberta pelo link do e-mail). */
export async function salvarNovaSenha(senha: string) {
  const { error } = await supabase.auth.updateUser({ password: senha })
  if (error) throw new Error(traduzirErro(error.message))
}
