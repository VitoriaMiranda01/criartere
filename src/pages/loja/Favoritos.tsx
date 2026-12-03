import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useSeo } from '@/lib/seo'
import { useLoja } from '@/loja/LojaContext'
import { CardProduto, CarregandoLoja, EstadoVazio } from '@/loja/componentes'

export default function Favoritos() {
  useSeo({ titulo: 'Meus favoritos', indexar: false })
  const { usuario, sessaoVerificada, favoritos, produtos, carregandoProdutos, carregandoConta } =
    useLoja()

  // Visitante também favorita (fica guardado no aparelho)
  if (!sessaoVerificada) return <CarregandoLoja />
  if (carregandoProdutos || (carregandoConta && favoritos.size === 0)) return <CarregandoLoja />

  const lista = produtos.filter((p) => favoritos.has(p.id))
  const indisponiveis = favoritos.size - lista.length

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Meus favoritos</h1>
        <p className="text-sm text-[#6B4B36] mt-1">
          {lista.length === 0
            ? 'Nenhum produto salvo ainda.'
            : `${lista.length} ${lista.length === 1 ? 'produto salvo' : 'produtos salvos'}`}
        </p>
      </header>

      {lista.length === 0 ? (
        <EstadoVazio
          icone={Heart}
          titulo="Sua lista de favoritos está vazia"
          texto="Toque no coração de um produto para guardá-lo aqui."
          acao={
            <Link
              to="/"
              className="inline-flex h-10 px-5 items-center rounded-lg bg-[#A5683F] hover:bg-[#8C5636] text-white text-sm font-semibold"
            >
              Explorar o catálogo
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[1800px]:grid-cols-6 gap-3 sm:gap-5">
          {lista.map((p) => (
            <CardProduto key={p.id} produto={p} />
          ))}
        </div>
      )}

      {!usuario && lista.length > 0 && (
        <p className="text-xs text-[#6B4B36]">
          Seus favoritos estão guardados neste aparelho.{' '}
          <Link
            to="/entrar"
            state={{ voltarPara: '/favoritos' }}
            className="font-semibold text-[#8C5636] underline-offset-4 hover:underline"
          >
            Entre na sua conta
          </Link>{' '}
          para vê-los em qualquer aparelho.
        </p>
      )}

      {indisponiveis > 0 && (
        <p className="text-xs text-[#6B4B36]">
          {indisponiveis === 1
            ? '1 produto favoritado não está mais disponível na loja.'
            : `${indisponiveis} produtos favoritados não estão mais disponíveis na loja.`}
        </p>
      )}
    </div>
  )
}
