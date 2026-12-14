import React, { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, MessageCircle, ShoppingBag, Store, TicketPercent, Truck, X } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import { useSeo } from '@/lib/seo'
import { POLITICA_PRIVACIDADE, POLITICA_TROCAS } from '@/loja/politicas'
import { cn } from '@/lib/utils'
import { Obrigatorio, Opcional } from '@/components/common/MarcadorCampo'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useLoja } from '@/loja/LojaContext'
import { CarregandoLoja, ImagemProduto } from '@/loja/componentes'
import {
  buscarMeusDadosPedido,
  enviarPedido,
  formatarPreco,
  linkWhatsAppPedido,
  mascararTelefone,
  mensagemErroLoja,
  numeroWhatsApp,
  validarCupom,
  type CupomAplicado,
} from '@/loja/api'
import { PrecisaEntrar } from './PrecisaEntrar'

const FORMAS = ['Pix', 'Cartão', 'Dinheiro'] as const

const classeCampo =
  'h-11 rounded-lg border-[#DFC3AE] focus-visible:ring-[#C48864] bg-[#F7F3EA]/40 text-sm placeholder:text-[#6B4B36]/50'
const classeRotulo = 'text-xs font-semibold text-[#6B4B36] uppercase tracking-wider'

export default function Finalizar() {
  useSeo({ titulo: 'Finalizar pedido', caminho: '/finalizar', indexar: false })
  const navigate = useNavigate()
  const {
    usuario,
    sessaoVerificada,
    carrinho,
    produtos,
    carregandoProdutos,
    carregandoConta,
    contato,
    recarregarConta,
  } = useLoja()

  const [nome, setNome] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [forma, setForma] = useState<string>('Pix')
  const [observacoes, setObservacoes] = useState('')
  const [entrega, setEntrega] = useState<'retirada' | 'entrega' | null>(null)
  const [endereco, setEndereco] = useState('')
  const [cidadeUf, setCidadeUf] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  // Cupom: o código digitado, o cupom já conferido e a mensagem de problema
  const [codigoCupom, setCodigoCupom] = useState('')
  const [cupom, setCupom] = useState<CupomAplicado | null>(null)
  const [erroCupom, setErroCupom] = useState('')
  const [conferindoCupom, setConferindoCupom] = useState(false)

  // O aviso de erro some assim que a pessoa corrige algum campo
  useEffect(() => setErro(''), [nome, whatsapp, entrega, endereco, cidadeUf])

  // Se o carrinho mudar, o desconto (e o valor mínimo) precisam ser conferidos de novo
  const assinaturaCarrinho = carrinho.map((i) => `${i.produtoId}:${i.quantidade}`).join('|')
  const codigoAplicado = cupom?.codigo
  useEffect(() => {
    if (!codigoAplicado) return
    let ativo = true
    validarCupom(codigoAplicado)
      .then((c) => ativo && setCupom(c))
      .catch((e) => {
        if (!ativo) return
        setCupom(null)
        setErroCupom(`O cupom ${codigoAplicado} foi removido. ${mensagemErroLoja(e)}`)
      })
    return () => {
      ativo = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assinaturaCarrinho])

  // Preenche com os dados do último pedido (ou o nome da conta)
  useEffect(() => {
    if (!usuario) return
    let ativo = true
    setNome((n) => n || usuario.nome)
    buscarMeusDadosPedido()
      .then((d) => {
        if (!ativo || !d) return
        setWhatsapp((w) => w || mascararTelefone(d.whatsapp))
        setEndereco((e) => e || d.endereco)
        setCidadeUf((c) => c || d.cidadeUf)
      })
      .catch(() => undefined)
    return () => {
      ativo = false
    }
  }, [usuario])

  if (!sessaoVerificada) return <CarregandoLoja />
  if (!usuario) {
    return (
      <PrecisaEntrar
        icone={ShoppingBag}
        titulo="Entre para finalizar seu pedido"
        texto="Seus produtos continuam no carrinho. Depois de entrar, é só conferir e enviar."
      />
    )
  }
  if (carregandoProdutos || (carregandoConta && carrinho.length === 0)) return <CarregandoLoja />

  const linhas = carrinho
    .map((item) => ({ item, produto: produtos.find((p) => p.id === item.produtoId) }))
    .filter((l) => l.produto)
  if (linhas.length === 0 && !enviando) return <Navigate to="/carrinho" replace />

  const subtotal = linhas.reduce((s, l) => s + l.produto!.preco * l.item.quantidade, 0)
  const desconto = cupom ? Math.min(cupom.desconto, subtotal) : 0
  const total = subtotal - desconto
  const temAPartirDe = linhas.some((l) => l.produto!.precoAPartirDe)
  const qtdItens = linhas.reduce((s, l) => s + l.item.quantidade, 0)

  const aplicarCupom = async () => {
    const codigo = codigoCupom.trim()
    if (!codigo) return setErroCupom('Digite o código do cupom.')
    setConferindoCupom(true)
    setErroCupom('')
    try {
      const c = await validarCupom(codigo)
      setCupom(c)
      setCodigoCupom('')
    } catch (err) {
      setCupom(null)
      setErroCupom(mensagemErroLoja(err))
    } finally {
      setConferindoCupom(false)
    }
  }
  const removerCupom = () => {
    setCupom(null)
    setErroCupom('')
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setErro('')
    if (!nome.trim()) return setErro('Informe seu nome.')
    if (whatsapp.replace(/\D/g, '').length < 10) return setErro('Informe seu WhatsApp com DDD.')
    if (!entrega) return setErro('Escolha se prefere retirar ou receber o pedido.')
    if (entrega === 'entrega' && (!endereco.trim() || !cidadeUf.trim())) {
      return setErro('Informe o endereço e a cidade para a entrega.')
    }
    setEnviando(true)
    try {
      const pedido = await enviarPedido({
        nome: nome.trim(),
        whatsapp,
        formaPagamento: forma,
        observacoes,
        entrega,
        endereco: endereco.trim(),
        cidadeUf: cidadeUf.trim(),
        cupom: cupom?.codigo,
      })
      const link = numeroWhatsApp(contato?.whatsapp ?? '')
        ? linkWhatsAppPedido(contato!.whatsapp, pedido, nome.trim(), observacoes)
        : null
      // Abre a conversa com a loja (alguns celulares bloqueiam: a próxima tela tem o botão)
      if (link) window.open(link, '_blank', 'noopener')
      recarregarConta()
      navigate('/pedido-enviado', {
        replace: true,
        state: { pedido, nome: nome.trim(), observacoes, link },
      })
    } catch (err) {
      setEnviando(false)
      const mensagem = mensagemErroLoja(err)
      // Cupom deixou de valer entre a prévia e o envio: tira o cupom e explica
      if (cupom && /cupom/i.test(mensagem)) {
        setCupom(null)
        setErroCupom(mensagem)
        return setErro('O cupom não pôde ser usado. Confira o total e envie de novo.')
      }
      setErro(`Não foi possível enviar o pedido. ${mensagem}`)
    }
  }

  return (
    <div className="w-full space-y-4">
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <Link
            to="/carrinho"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4B36] hover:text-[#0C1014]"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar ao carrinho
          </Link>
          <h1 className="font-serif text-3xl font-semibold mt-1">Finalizar pedido</h1>
        </div>
        <p className="text-sm text-[#6B4B36] sm:max-w-md sm:text-right">
          Depois de enviar, você fala com a Criartere pelo WhatsApp para confirmar o pedido, o frete
          e o pagamento.
        </p>
      </header>

      <form
        onSubmit={enviar}
        noValidate
        className="grid lg:grid-cols-[1fr_360px] xl:grid-cols-[1fr_400px] gap-4 lg:gap-6 items-start"
      >
        <section className="bg-white rounded-2xl border border-[#DFC3AE]/60 p-5 sm:p-6 grid xl:grid-cols-2 gap-x-8 gap-y-4 items-start">
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="pedido-nome" className={classeRotulo}>
                  Nome
                  <Obrigatorio />
                </Label>
                <Input
                  id="pedido-nome"
                  autoComplete="name"
                  value={nome}
                  maxLength={80}
                  onChange={(e) => setNome(e.target.value)}
                  className={classeCampo}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pedido-whatsapp" className={classeRotulo}>
                  WhatsApp
                  <Obrigatorio />
                </Label>
                <Input
                  id="pedido-whatsapp"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="(21) 99999-9999"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(mascararTelefone(e.target.value))}
                  className={classeCampo}
                />
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className={cn(classeRotulo, 'mb-2')}>Como prefere pagar?</legend>
              <div className="grid grid-cols-3 gap-2">
                {FORMAS.map((f) => (
                  <label
                    key={f}
                    className={cn(
                      'h-11 rounded-lg border text-sm font-semibold flex items-center justify-center cursor-pointer transition-colors',
                      'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#C48864]',
                      forma === f
                        ? 'border-[#A5683F] bg-[#F6EDE7] text-[#8C5636]'
                        : 'border-[#DFC3AE] bg-white text-[#6B4B36] hover:border-[#C48864]',
                    )}
                  >
                    <input
                      type="radio"
                      name="forma-pagamento"
                      value={f}
                      checked={forma === f}
                      onChange={() => setForma(f)}
                      className="sr-only"
                    />
                    {f}
                  </label>
                ))}
              </div>
              <p className="text-[11px] text-[#6B4B36]/80">
                Nada é cobrado pelo site: o pagamento é combinado com a loja.
              </p>
            </fieldset>
            <div className="space-y-1.5">
              <Label htmlFor="pedido-obs" className={classeRotulo}>
                Observações
                <Opcional />
              </Label>
              <Textarea
                id="pedido-obs"
                rows={2}
                maxLength={1000}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Cores, personalização, data em que precisa..."
                className="rounded-lg border-[#DFC3AE] focus-visible:ring-[#C48864] bg-[#F7F3EA]/40 text-sm placeholder:text-[#6B4B36]/50 resize-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            <fieldset className="space-y-2">
              <legend className={cn(classeRotulo, 'mb-2')}>
                Como prefere receber?
                <Obrigatorio />
              </legend>
              <div className="grid sm:grid-cols-2 gap-2">
                {(
                  [
                    {
                      valor: 'retirada',
                      titulo: 'Retirar na loja',
                      texto: 'Combinamos o local e o horário pelo WhatsApp.',
                      Icone: Store,
                    },
                    {
                      valor: 'entrega',
                      titulo: 'Receber em casa',
                      texto: 'Entrega ou envio. O frete é combinado pelo WhatsApp.',
                      Icone: Truck,
                    },
                  ] as const
                ).map(({ valor, titulo, texto, Icone }) => (
                  <label
                    key={valor}
                    className={cn(
                      'flex gap-3 rounded-xl border p-3 cursor-pointer transition-colors',
                      'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#C48864]',
                      entrega === valor
                        ? 'border-[#A5683F] bg-[#F6EDE7]'
                        : 'border-[#DFC3AE] bg-white hover:border-[#C48864]',
                    )}
                  >
                    <input
                      type="radio"
                      name="entrega"
                      value={valor}
                      checked={entrega === valor}
                      onChange={() => setEntrega(valor)}
                      className="sr-only"
                    />
                    <Icone
                      className={cn(
                        'w-5 h-5 shrink-0 mt-0.5',
                        entrega === valor ? 'text-[#8C5636]' : 'text-[#6B4B36]/70',
                      )}
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-[#0C1014]">{titulo}</span>
                      <span className="block text-xs text-[#6B4B36] mt-0.5">{texto}</span>
                    </span>
                  </label>
                ))}
              </div>

              {entrega === 'entrega' && (
                <div className="grid sm:grid-cols-[1fr_180px] gap-4 pt-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="pedido-endereco" className={classeRotulo}>
                      Endereço
                      <Obrigatorio />
                    </Label>
                    <Input
                      id="pedido-endereco"
                      autoComplete="street-address"
                      placeholder="Rua, número, complemento e bairro"
                      maxLength={300}
                      value={endereco}
                      onChange={(e) => setEndereco(e.target.value)}
                      className={classeCampo}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pedido-cidade" className={classeRotulo}>
                      Cidade/UF
                      <Obrigatorio />
                    </Label>
                    <Input
                      id="pedido-cidade"
                      autoComplete="address-level2"
                      placeholder="Ex.: Niterói/RJ"
                      maxLength={80}
                      value={cidadeUf}
                      onChange={(e) => setCidadeUf(e.target.value)}
                      className={classeCampo}
                    />
                  </div>
                </div>
              )}
            </fieldset>
          </div>
        </section>

        <aside className="bg-white rounded-2xl border border-[#DFC3AE]/60 p-5 space-y-4 lg:sticky lg:top-20">
          <h2 className="font-serif text-xl font-semibold">Seu pedido</h2>
          <ul className="space-y-3 max-h-[28vh] overflow-y-auto pr-1">
            {linhas.map(({ item, produto }) => (
              <li key={item.id} className="flex items-center gap-3">
                <ImagemProduto
                  produto={produto!}
                  className="w-12 h-12 rounded-lg border border-[#DFC3AE]/50 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{produto!.nome}</p>
                  <p className="text-xs text-[#6B4B36]">
                    {item.quantidade} × {produto!.precoAPartirDe && 'a partir de '}
                    {formatarPreco(produto!.preco)}
                  </p>
                </div>
                <span className="text-sm font-semibold">
                  {formatarPreco(produto!.preco * item.quantidade)}
                </span>
              </li>
            ))}
          </ul>
          {/* Cupom de desconto */}
          <div className="border-t border-[#DFC3AE]/60 pt-4 space-y-2">
            {cupom ? (
              <div className="flex items-center gap-2 rounded-lg border border-[#2F7A4F]/30 bg-[#2F7A4F]/5 px-3 py-2">
                <TicketPercent className="w-4 h-4 shrink-0 text-[#2F7A4F]" aria-hidden="true" />
                <p className="flex-1 min-w-0 text-xs text-[#2F7A4F]">
                  Cupom <strong className="font-bold">{cupom.codigo}</strong> aplicado
                </p>
                <button
                  type="button"
                  onClick={removerCupom}
                  aria-label={`Remover o cupom ${cupom.codigo}`}
                  className="p-1 rounded text-[#6B4B36] hover:text-[#0C1014] hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C48864]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="pedido-cupom" className={classeRotulo}>
                  Cupom de desconto
                  <Opcional />
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="pedido-cupom"
                    value={codigoCupom}
                    maxLength={30}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder="Ex.: BEMVINDO10"
                    aria-invalid={erroCupom ? true : undefined}
                    aria-describedby={erroCupom ? 'pedido-cupom-erro' : undefined}
                    onChange={(e) => {
                      setCodigoCupom(e.target.value.toUpperCase())
                      setErroCupom('')
                    }}
                    onKeyDown={(e) => {
                      // Enter aplica o cupom em vez de enviar o pedido
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        aplicarCupom()
                      }
                    }}
                    className={cn(classeCampo, 'uppercase placeholder:normal-case')}
                  />
                  <button
                    type="button"
                    onClick={aplicarCupom}
                    disabled={conferindoCupom}
                    className="h-11 px-4 shrink-0 rounded-lg border border-[#A5683F] text-sm font-semibold text-[#8C5636] hover:bg-[#F6EDE7] transition-colors disabled:opacity-60 inline-flex items-center justify-center min-w-[84px]"
                  >
                    {conferindoCupom ? (
                      <span
                        className="inline-block w-4 h-4 border-2 border-[#A5683F] border-t-transparent rounded-full animate-spin"
                        aria-label="Conferindo cupom"
                      />
                    ) : (
                      'Aplicar'
                    )}
                  </button>
                </div>
              </div>
            )}
            {erroCupom && (
              <p id="pedido-cupom-erro" role="alert" className="text-xs font-medium text-red-700">
                {erroCupom}
              </p>
            )}
          </div>

          <div className="border-t border-[#DFC3AE]/60 pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#6B4B36]">
              <span>Produtos ({qtdItens})</span>
              <span>{formatarPreco(subtotal)}</span>
            </div>
            {desconto > 0 && (
              <div className="flex justify-between text-[#2F7A4F] font-medium">
                <span>Desconto do cupom</span>
                <span>−{formatarPreco(desconto)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6B4B36]">
              <span>{entrega === 'retirada' ? 'Retirada' : 'Frete'}</span>
              <span>{entrega === 'retirada' ? 'Sem custo' : 'A combinar'}</span>
            </div>
            <div className="flex justify-between items-baseline pt-2">
              <span className="font-semibold">Total</span>
              <span className="font-serif text-2xl font-bold text-[#A5683F]" aria-live="polite">
                {temAPartirDe && (
                  <span className="font-sans text-xs font-semibold text-[#6B4B36] mr-1.5">
                    a partir de
                  </span>
                )}
                {formatarPreco(total)}
              </span>
            </div>
            {temAPartirDe && (
              <p className="text-xs text-[#6B4B36]">
                Alguns itens têm valor “a partir de”: o valor final é confirmado pelo WhatsApp.
              </p>
            )}
          </div>

          {erro && (
            <p
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium"
            >
              {erro}
            </p>
          )}

          {/* Regra de trocas dos personalizados informada antes da compra */}
          <p className="text-[11px] text-[#6B4B36] leading-relaxed">
            Produtos personalizados são feitos sob medida, a partir de um projeto que você aprova, e
            não são devolvidos por simples desistência. Ao enviar, você concorda com a{' '}
            <Link
              to={POLITICA_TROCAS.caminho}
              className="font-semibold text-[#8C5636] underline-offset-4 hover:underline"
            >
              política de trocas
            </Link>{' '}
            e a{' '}
            <Link
              to={POLITICA_PRIVACIDADE.caminho}
              className="font-semibold text-[#8C5636] underline-offset-4 hover:underline"
            >
              política de privacidade
            </Link>
            .
          </p>

          <button
            type="submit"
            disabled={enviando}
            className="w-full h-12 rounded-lg bg-[#25D366] hover:bg-[#1EBE5A] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
          >
            {enviando ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <FaWhatsapp className="w-5 h-5" aria-hidden="true" /> Enviar pedido pelo WhatsApp
              </>
            )}
          </button>
          <p className="flex gap-2 text-[11px] text-[#6B4B36] leading-relaxed">
            <MessageCircle
              className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#C48864]"
              aria-hidden="true"
            />
            Seu pedido fica registrado na loja e o WhatsApp abre com o resumo pronto para enviar.
          </p>
        </aside>
      </form>
    </div>
  )
}
