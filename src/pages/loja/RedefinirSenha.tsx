/* Criar senha nova pelo link enviado por e-mail ("Esqueci minha senha"). */
import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { KeyRound, LinkIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useSeo } from '@/lib/seo'
import { supabase, linkRecuperacao } from '@/lib/supabase'
import { SENHA_MINIMA, salvarNovaSenha } from '@/lib/senha'
import { Label } from '@/components/ui/label'
import { CampoSenha } from '@/components/common/CampoSenha'
import { Obrigatorio } from '@/components/common/MarcadorCampo'
import { CarregandoLoja, EstadoVazio } from '@/loja/componentes'

const classeRotulo = 'text-xs font-semibold text-[#6B4B36] uppercase tracking-wider'
const classeCampo = 'h-11 rounded-lg border-[#DFC3AE] focus-visible:ring-[#C48864] bg-white'

export default function RedefinirSenha() {
  useSeo({ titulo: 'Criar senha nova', caminho: '/redefinir-senha', indexar: false })
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // Só caminhos internos (evita mandar a pessoa para outro site)
  const voltarBruto = params.get('voltar') || '/'
  const voltar = voltarBruto.startsWith('/') && !voltarBruto.startsWith('//') ? voltarBruto : '/'

  const [estado, setEstado] = useState<'verificando' | 'pronto' | 'invalido'>('verificando')
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  // O link abre a sessão sozinho; espera um pouco por ela antes de dizer que o link falhou
  useEffect(() => {
    if (linkRecuperacao.erro) return setEstado('invalido')
    let ativo = true
    const conferir = async () => {
      const { data } = await supabase.auth.getSession()
      if (!ativo) return false
      if (data.session && linkRecuperacao.valido) {
        setEstado('pronto')
        return true
      }
      return false
    }
    const { data: sub } = supabase.auth.onAuthStateChange(() => void conferir())
    void conferir()
    const limite = setTimeout(async () => {
      if (ativo && !(await conferir())) setEstado('invalido')
    }, 5000)
    return () => {
      ativo = false
      clearTimeout(limite)
      sub.subscription.unsubscribe()
    }
  }, [])

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    if (senha.length < SENHA_MINIMA)
      return setErro(`A senha precisa ter pelo menos ${SENHA_MINIMA} caracteres.`)
    if (senha !== confirmacao) return setErro('As duas senhas não são iguais.')
    setSalvando(true)
    try {
      await salvarNovaSenha(senha)
      linkRecuperacao.valido = false
      toast.success('Senha nova criada! Você já está conectada(o).')
      navigate(voltar, { replace: true })
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setSalvando(false)
    }
  }

  if (estado === 'verificando') return <CarregandoLoja />

  if (estado === 'invalido') {
    return (
      <EstadoVazio
        icone={LinkIcon}
        titulo="Este link não vale mais"
        texto="Ele pode ter expirado (vale por 1 hora) ou já ter sido usado. Peça um link novo na tela de entrar."
        acao={
          <Link
            to={voltar.startsWith('/admin') ? '/admin/login' : '/entrar'}
            className="inline-flex h-10 px-5 items-center rounded-lg bg-[#A5683F] hover:bg-[#8C5636] text-white text-sm font-semibold"
          >
            Pedir link novo
          </Link>
        }
      />
    )
  }

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl border border-[#DFC3AE]/60 p-6 sm:p-8">
      <KeyRound className="w-8 h-8 text-[#8C5636] mb-3" aria-hidden="true" />
      <h1 className="font-serif text-2xl sm:text-3xl font-semibold">Criar senha nova</h1>
      <p className="text-sm text-[#6B4B36] mt-1 mb-5">
        Escolha uma senha com pelo menos {SENHA_MINIMA} caracteres.
      </p>
      <form onSubmit={enviar} className="space-y-3" noValidate>
        <div className="space-y-1">
          <Label htmlFor="nova-senha" className={classeRotulo}>
            Senha nova
            <Obrigatorio />
          </Label>
          <CampoSenha
            id="nova-senha"
            autoComplete="new-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className={classeCampo}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="confirmar-senha" className={classeRotulo}>
            Repita a senha nova
            <Obrigatorio />
          </Label>
          <CampoSenha
            id="confirmar-senha"
            autoComplete="new-password"
            value={confirmacao}
            onChange={(e) => setConfirmacao(e.target.value)}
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
          disabled={salvando}
          className="w-full h-11 rounded-lg bg-[#A5683F] hover:bg-[#8C5636] text-white text-sm font-semibold inline-flex items-center justify-center disabled:opacity-70"
        >
          {salvando ? (
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            'Salvar senha nova'
          )}
        </button>
      </form>
    </div>
  )
}
