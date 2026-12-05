/* Edição do próprio perfil: nome (fotos de perfil não são usadas, para economizar espaço). */
import { useEffect, useState } from 'react'
import { useCriartere } from '@/store/CriartereContext'
import { atualizarMeuPerfil, mensagemErro } from '@/store/db'
import { Obrigatorio } from '@/components/common/MarcadorCampo'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { UserRound } from 'lucide-react'
import { toast } from 'sonner'

export function MeuPerfil() {
  const { state, dispatch } = useCriartere()
  const usuario = state.usuarioAtual

  const [nome, setNome] = useState(usuario.nome)
  const [salvando, setSalvando] = useState(false)

  // Rola até o cartão quando aberto pelo menu (#meu-perfil)
  useEffect(() => {
    if (window.location.hash === '#meu-perfil') {
      document.getElementById('meu-perfil')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const iniciais =
    (nome || usuario.email)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || '?'

  const alterou = nome.trim() !== usuario.nome

  const salvar = async (e: React.FormEvent) => {
    e.preventDefault()
    const nomeLimpo = nome.trim()
    if (!nomeLimpo) {
      toast.error('Informe o seu nome.')
      return
    }
    setSalvando(true)
    try {
      await atualizarMeuPerfil(nomeLimpo)
      dispatch({ type: '__MESCLAR', payload: { usuarioAtual: { ...usuario, nome: nomeLimpo } } })
      setNome(nomeLimpo)
      toast.success('Perfil atualizado!')
    } catch (err) {
      toast.error(`Não foi possível salvar o perfil. ${mensagemErro(err)}`)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Card id="meu-perfil" className="border-[#DFC3AE]/70 bg-white shadow-xs scroll-mt-6">
      <CardHeader className="pb-3 border-b border-[#DFC3AE]/40">
        <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
          <UserRound className="w-4 h-4 text-[#94603D]" />
          Meu perfil
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5">
        <form onSubmit={salvar} className="flex flex-col sm:flex-row gap-6">
          {/* Iniciais (sem foto de perfil) */}
          <span
            aria-hidden="true"
            className="w-20 h-20 self-center sm:self-start rounded-full bg-[#F7F3EA] border-2 border-[#DFC3AE] text-[#6B4B36] text-2xl font-semibold flex items-center justify-center shrink-0"
          >
            {iniciais}
          </span>

          {/* Dados */}
          <div className="flex-1 space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="perfil-nome"
                className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
              >
                Nome
                <Obrigatorio />
              </Label>
              <Input
                id="perfil-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                maxLength={80}
                autoComplete="name"
                className="h-10 text-sm border-[#DFC3AE]"
              />
            </div>
            <div className="space-y-1.5">
              <Label
                htmlFor="meuperfil-campo-1"
                className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
              >
                E-mail de acesso
              </Label>
              <Input
                id="meuperfil-campo-1"
                value={usuario.email}
                disabled
                className="h-10 text-sm border-[#DFC3AE] bg-[#F7F3EA]/50"
              />
              <p className="text-[11px] text-[#6B4B36]/90">
                O e-mail é usado para entrar no sistema e não pode ser alterado aqui.
              </p>
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!alterou || salvando}
                className="bg-[#A5683F] hover:bg-[#8C5636] text-white text-xs font-semibold h-10 px-5"
              >
                {salvando ? 'Salvando...' : 'Salvar perfil'}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
