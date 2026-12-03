/* De onde a pessoa abriu um produto (categoria, busca, início...), para o
   "Voltar ao catálogo" levar de volta à mesma tela, e não sempre ao início. */
import type { Location } from 'react-router-dom'

export interface OrigemProduto {
  /** Tela da lista (caminho + busca), ex.: /categoria/decoracao */
  origem: string
  /** Quantos produtos foram abertos desde a lista (produto → relacionado → ...) */
  passos: number
}

export const lerOrigem = (state: unknown): OrigemProduto | undefined => {
  const s = state as Partial<OrigemProduto> | null
  return s && typeof s.origem === 'string' && typeof s.passos === 'number'
    ? { origem: s.origem, passos: s.passos }
    : undefined
}

/** Estado para o link de um card de produto na tela atual. */
export function origemParaLink(local: Location): OrigemProduto | undefined {
  if (local.pathname.startsWith('/produto/')) {
    const atual = lerOrigem(local.state)
    return atual ? { origem: atual.origem, passos: atual.passos + 1 } : undefined
  }
  return { origem: local.pathname + local.search, passos: 1 }
}
