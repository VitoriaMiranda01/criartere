/* "Esqueci minha senha": pede o e-mail e envia o link de redefinição.
   Usado na tela de entrar da loja e no login do painel. */
import React, { useState } from 'react'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Obrigatorio } from '@/components/common/MarcadorCampo'
import { enviarLinkRedefinicao } from '@/lib/senha'

interface Props {
  emailInicial?: string
  /** Tela aberta depois de criar a senha nova */
  voltarPara: string
  onVoltar: () => void
  classeCampo?: string
  classeRotulo?: string
}

const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())

export function RecuperarSenha({
  emailInicial = '',
  voltarPara,
  onVoltar,
  classeCampo,
  classeRotulo,
}: Props) {
  const [email, setEmail] = useState(emailInicial)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [enviadoPara, setEnviadoPara] = useState('')

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    if (!emailValido(email)) return setErro('Informe o e-mail da sua conta.')
    setEnviando(true)
    try {
      await enviarLinkRedefinicao(email, voltarPara)
      setEnviadoPara(email.trim())
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  const botaoVoltar = (
    <button
      type="button"
      onClick={onVoltar}
      className="inline-flex items-center gap-1.5 py-2 -my-2 text-sm font-semibold text-[#8C5636] hover:text-[#6B4B36]"
    >
      <ArrowLeft className="w-4 h-4" /> Voltar para entrar
    </button>
  )

  if (enviadoPara) {
    return (
      <div className="space-y-4" role="status">
        <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#DFC3AE]/70 flex gap-3">
          <MailCheck className="w-5 h-5 text-[#8C5636] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-sm text-[#3a2c22] space-y-1.5">
            <p className="font-semibold">Confira seu e-mail</p>
            <p>
              Se houver uma conta com <strong>{enviadoPara}</strong>, enviamos um link para criar
              uma senha nova. Ele vale por 1 hora.
            </p>
            <p className="text-xs text-[#6B4B36]">
              Não chegou em alguns minutos? Olhe a caixa de spam ou promoções.
            </p>
          </div>
        </div>
        {botaoVoltar}
      </div>
    )
  }

  return (
    <form onSubmit={enviar} className="space-y-3" noValidate>
      <p className="text-sm text-[#6B4B36]">
        Informe o e-mail da sua conta. Vamos enviar um link para você criar uma senha nova.
      </p>
      <div className="space-y-1">
        <Label htmlFor="recuperar-email" className={classeRotulo}>
          E-mail
          <Obrigatorio />
        </Label>
        <Input
          id="recuperar-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          className={classeCampo}
        />
      </div>
      {erro && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
        >
          {erro}
        </div>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="w-full h-11 rounded-lg bg-[#A5683F] hover:bg-[#8C5636] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-70"
      >
        {enviando ? (
          <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          'Enviar link'
        )}
      </button>
      <div className="pt-1">{botaoVoltar}</div>
    </form>
  )
}
