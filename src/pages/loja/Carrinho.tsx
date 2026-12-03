import { Link } from 'react-router-dom'
import { ShoppingBag, Trash2, Info, ArrowRight } from 'lucide-react'
import { useSeo } from '@/lib/seo'
import { useLoja } from '@/loja/LojaContext'
import {
  CarregandoLoja,
  descontoDoProduto,
  EstadoVazio,
  ImagemProduto,
  SeletorQuantidade,
} from '@/loja/componentes'
import { formatarPreco } from '@/loja/api'
import { caminhoProduto } from '@/loja/seo-dados'

export default function Carrinho() {
  useSeo({ titulo: 'Meu carrinho', indexar: false })
  const {
    usuario,
    sessaoVerificada,
    carrinho,
    produtos,
    carregandoProdutos,
    carregandoConta,
    alterarQuantidade,
    removerItem,
  } = useLoja()

  // Visitante também usa o carrinho (fica guardado no aparelho); a conta só é pedida
  // ao finalizar o pedido
  if (!sessaoVerificada) return <CarregandoLoja />
  if (carregandoProdutos || (carregandoConta && carrinho.length === 0)) return <CarregandoLoja />

  const linhas = carrinho.map((item) => ({
    item,
    produto: produtos.find((p) => p.id === item.produtoId),
  }))
  const disponiveis = linhas.filter((l) => l.produto)
  const total = disponiveis.reduce((s, l) => s + l.produto!.preco * l.item.quantidade, 0)
  // Itens com valor que varia: o total é o mínimo e o valor final é combinado
  const temAPartirDe = disponiveis.some((l) => l.produto!.precoAPartirDe)
  const quantidadeTotal = disponiveis.reduce((s, l) => s + l.item.quantidade, 0)

  if (carrinho.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Meu carrinho</h1>
        <EstadoVazio
          icone={ShoppingBag}
          titulo="Seu carrinho está vazio"
          texto="Adicione produtos do catálogo para organizar suas compras."
          acao={
            <Link
              to="/"
              className="inline-flex h-10 px-5 items-center rounded-lg bg-[#A5683F] hover:bg-[#8C5636] text-white text-sm font-semibold"
            >
              Explorar o catálogo
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Meu carrinho</h1>
        <p className="text-sm text-[#6B4B36] mt-1">
          {quantidadeTotal} {quantidadeTotal === 1 ? 'item' : 'itens'}
        </p>
      </header>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <ul className="bg-white rounded-2xl border border-[#DFC3AE]/60 divide-y divide-[#DFC3AE]/50">
          {linhas.map(({ item, produto }) => (
            <li key={item.id} className="p-4 sm:p-5 flex gap-4">
              {produto ? (
                <Link to={caminhoProduto(produto)} className="shrink-0">
                  <ImagemProduto
                    produto={produto}
                    className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-[#DFC3AE]/50"
                  />
                </Link>
              ) : (
                <ImagemProduto
                  produto={{ nome: 'Produto indisponível' }}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl shrink-0"
                />
              )}

              <div className="flex-1 min-w-0 flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {produto ? (
                      <Link
                        to={caminhoProduto(produto)}
                        className="font-serif text-base sm:text-lg font-semibold leading-snug hover:underline underline-offset-4 line-clamp-2"
                      >
                        {produto.nome}
                      </Link>
                    ) : (
                      <p className="font-serif text-base font-semibold text-[#6B4B36]">
                        Produto indisponível
                      </p>
                    )}
                    <p className="text-xs text-[#6B4B36] mt-0.5">
                      {produto ? (
                        <>
                          {produto.precoAPartirDe && 'A partir de '}
                          {produto.precoOriginal > produto.preco && (
                            <span className="line-through mr-1.5">
                              {formatarPreco(produto.precoOriginal)}
                            </span>
                          )}
                          <span
                            className={
                              produto.precoOriginal > produto.preco
                                ? 'font-semibold text-[#B5533C]'
                                : undefined
                            }
                          >
                            {formatarPreco(produto.preco)}
                          </span>{' '}
                          / unidade
                          {produto.precoOriginal > produto.preco && (
                            <span className="ml-1.5 font-semibold text-[#B5533C]">
                              (-{descontoDoProduto(produto)}%)
                            </span>
                          )}
                        </>
                      ) : (
                        'Este produto saiu da loja. Remova-o do carrinho.'
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removerItem(item.id)}
                    aria-label={`Remover ${produto?.nome ?? 'produto'} do carrinho`}
                    className="p-2 -mr-2 -mt-1 rounded-lg text-[#6B4B36] hover:text-[#B5533C] hover:bg-[#B5533C]/10 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {produto && (
                  <div className="flex items-center justify-between gap-3 flex-wrap mt-auto">
                    <SeletorQuantidade
                      valor={item.quantidade}
                      onChange={(q) => alterarQuantidade(item.id, q)}
                      tamanho="sm"
                      rotulo={`Quantidade de ${produto.nome}`}
                    />
                    <p className="text-sm">
                      <span className="text-[#6B4B36] mr-1.5">Subtotal</span>
                      <strong className="font-serif text-lg text-[#0C1014]">
                        {formatarPreco(produto.preco * item.quantidade)}
                      </strong>
                    </p>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>

        <aside className="bg-white rounded-2xl border border-[#DFC3AE]/60 p-5 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-semibold">Resumo</h2>
          <div className="flex items-center justify-between text-sm text-[#6B4B36]">
            <span>Produtos ({quantidadeTotal})</span>
            <span>{formatarPreco(total)}</span>
          </div>
          <div className="border-t border-[#DFC3AE]/60 pt-4 flex items-center justify-between">
            <span className="font-semibold">Total</span>
            <span className="font-serif text-2xl font-bold text-[#A5683F]">
              {temAPartirDe && (
                <span className="font-sans text-xs font-semibold text-[#6B4B36] mr-1.5">
                  a partir de
                </span>
              )}
              {formatarPreco(total)}
            </span>
          </div>
          {temAPartirDe && (
            <p className="text-xs text-[#6B4B36] -mt-2">
              Alguns itens têm valor “a partir de”: o valor final é confirmado pelo WhatsApp.
            </p>
          )}
          <Link
            to={usuario ? '/finalizar' : '/entrar'}
            state={usuario ? undefined : { voltarPara: '/finalizar', motivo: 'finalizar' }}
            aria-disabled={disponiveis.length === 0}
            onClick={(e) => disponiveis.length === 0 && e.preventDefault()}
            className={`w-full h-12 rounded-lg text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              disponiveis.length === 0
                ? 'bg-[#A5683F]/50 cursor-not-allowed'
                : 'bg-[#A5683F] hover:bg-[#8C5636]'
            }`}
          >
            Finalizar pedido <ArrowRight className="w-4 h-4" />
          </Link>
          {!usuario && (
            <p className="text-xs text-[#6B4B36] -mt-2 text-center">
              Para enviar o pedido, entre ou crie sua conta. Seus produtos continuam no carrinho.
            </p>
          )}
          <p className="flex gap-2 text-xs text-[#6B4B36] bg-[#F7F3EA] rounded-lg p-3 leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#C48864]" aria-hidden="true" />
            Sem pagamento pelo site: você envia o pedido e combina entrega, frete e pagamento com a
            Criartere pelo WhatsApp.
          </p>
          <Link
            to="/"
            className="block text-center text-sm font-semibold text-[#6B4B36] hover:text-[#0C1014] underline-offset-4 hover:underline"
          >
            Continuar comprando
          </Link>
        </aside>
      </div>
    </div>
  )
}
