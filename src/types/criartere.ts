/** Chave da etapa do pedido (coluna do Kanban). Etapas usadas pelas regras do sistema:
 *  'novo', 'aguardando_pagamento', 'entregue' e 'cancelado'. As demais são criadas pela loja. */
export type OrderStatus = string

export interface EtapaPedido {
  chave: string
  nome: string
  cor: string // #RRGGBB
  ordem: number
  fixa: boolean // usada pelas regras do sistema: não pode ser excluída
}

export type PaymentStatus = 'pendente' | 'parcial' | 'pago'

export type PaymentMethod =
  | 'Pix'
  | 'Dinheiro'
  | 'Cartão de crédito'
  | 'Cartão de débito'
  | 'Transferência bancária'
  | 'Outros'

export interface Cliente {
  id: string
  nome: string
  telefone: string
  whatsapp: string
  email: string
  endereco: string
  cidadeUf: string
  observacoes?: string
  criadoEm: string
}

/** Categoria de produto. `linha` diz em qual aba da loja ela aparece. */
export interface CategoriaProduto {
  nome: string
  linha?: '3d' | 'papelaria' // Catálogo 3D, Catálogo Papelaria (vazio = só no início da loja)
  imagemUrl?: string // foto do card da categoria na loja (sem foto: a do produto mais recente)
  mostrarNaInicio?: boolean // aparece nos cards de categoria da página inicial (padrão: sim)
}

export interface Produto {
  id: string
  nome: string
  descricao: string
  precoVenda: number
  precoAPartirDe?: boolean // a loja mostra "a partir de" (valor varia)
  custo: number
  categoria: string // categoria principal (aparece no card)
  outrasCategorias?: string[] // onde mais o produto aparece (filtros, abas e seções da home)
  imagemUrl?: string // foto principal (sempre igual à primeira de `imagens`)
  imagens?: string[] // todas as fotos, em ordem; a primeira é a principal
  ativo: boolean
  publicadoLoja?: boolean // aparece na loja virtual (padrão: sim)
  estoqueAproximado?: number
  /** Desconto informado no cadastro do produto (vazio = sem desconto próprio) */
  promoTipo?: 'percentual' | 'valor'
  promoValor?: number
  promoDe?: string // YYYY-MM-DD
  promoAte?: string // YYYY-MM-DD
}

export interface PedidoItem {
  id: string
  produtoId?: string
  nome: string
  quantidade: number
  valorUnitario: number
  subtotal: number
}

export interface Pagamento {
  id: string
  pedidoId: string
  valor: number
  data: string // YYYY-MM-DD
  formaPagamento: PaymentMethod
  observacoes?: string
}

export interface OrderHistoryEvent {
  id: string
  pedidoId: string
  dataHora: string
  tipo: 'criacao' | 'status' | 'pagamento' | 'edicao' | 'cancelamento'
  descricao: string
}

export interface Pedido {
  id: string
  codigo: string // número sequencial, ex: 0024
  clienteId: string
  itens: PedidoItem[]
  valorProdutos: number
  valorFrete: number
  valorDesconto: number
  descontoId?: string // cupom aplicado (para recalcular e contar os usos)
  valorTotal: number
  status: OrderStatus
  statusPagamento: PaymentStatus
  formaPagamento: PaymentMethod
  prazoEntrega: string // YYYY-MM-DD
  dataCriacao: string // YYYY-MM-DD
  observacoes?: string
}

export interface Despesa {
  id: string
  descricao: string
  categoria: string
  valor: number
  data: string // YYYY-MM-DD
  vencimento?: string // YYYY-MM-DD
  formaPagamento: PaymentMethod
  status: 'pago' | 'pendente'
  observacoes?: string
}

export interface MovimentacaoCaixa {
  id: string
  data: string // YYYY-MM-DD
  descricao: string
  categoria: string
  tipo: 'entrada' | 'saida'
  valor: number
  status: 'realizado' | 'pendente'
  pedidoId?: string
  despesaId?: string
  formaPagamento?: PaymentMethod
}

export type OrcamentoStatus = 'aguardando' | 'aprovado' | 'recusado' | 'expirado'

export interface OrcamentoItem {
  id: string
  produtoId?: string
  nome: string
  quantidade: number
  valorUnitario: number
  subtotal: number
}

export interface Orcamento {
  id: string
  numero: string // gerado pelo banco a partir da data: DDMMAA (ex.: 051126, 051126-2)
  data: string // YYYY-MM-DD
  clienteId?: string
  clienteNome: string
  clienteTelefone: string
  disponibilidade: string // ex.: Pronta entrega, Sob encomenda (7 dias úteis)
  formasPagamento: string // ex.: Pix • Cartão • Dinheiro
  tipoPagamento: 'integral' | 'sinal'
  percentualSinal: number
  itens: OrcamentoItem[]
  valorProdutos: number
  valorFrete: number
  valorDesconto: number
  descontoId?: string // cupom aplicado (para recalcular e contar os usos)
  valorTotal: number
  observacoes: string // uma observação por linha
  status: OrcamentoStatus
  pedidoId?: string
  origem?: 'painel' | 'loja' // 'loja': pedido feito pelo cliente na loja virtual
}

/** Cupom de desconto: código que o cliente informa, aplicado no pedido/orçamento. */
export interface Desconto {
  id: string
  nome: string
  codigo: string // em maiúsculas
  tipo: 'percentual' | 'valor'
  valor: number // % (até 100) ou R$
  valorMinimo: number // subtotal mínimo dos itens para valer (0 = sem mínimo)
  validoDe?: string // YYYY-MM-DD
  validoAte?: string // YYYY-MM-DD
  ativo: boolean
  descricao: string
}

/** Slide do topo da loja (novidades e promoções). */
export interface Banner {
  id: string
  titulo: string // texto alternativo e nome no painel
  imagemComputador: string
  imagemCelular: string // obrigatória (quadrada)
  destinoTipo: 'nenhum' | 'categoria' | 'produto'
  destinoValor?: string // nome da categoria ou id do produto
  ordem: number
  ativo: boolean
  validoDe?: string // YYYY-MM-DD
  validoAte?: string // YYYY-MM-DD
}

export interface LojaConfig {
  nome: string
  chavePix: string
  email: string
  telefone: string
  whatsapp: string
  endereco: string
  instagram: string
  tiktok: string
  /** Nome completo ou razão social (identificação no rodapé da loja) */
  responsavel?: string
  /** CPF ou CNPJ */
  documento?: string
  incluirAguardandoNoFaturamento: boolean
  periodoPadraoDashboard: PeriodoFiltro
  barraAvisosAtiva: boolean // letreiro no topo da loja
  barraAvisos: string[] // frases do letreiro, na ordem
  secoesInicio: SecaoInicio[] // até 3 seções da página inicial da loja
}

/** Seção da página inicial da loja: uma categoria (automática) ou produtos escolhidos. */
export interface SecaoInicio {
  tipo: 'categoria' | 'produtos'
  categoria?: string
  produtoIds?: string[] // na ordem em que aparecem
  titulo?: string // vazio = nome da categoria
  ordem?: OrdemSecao // só para seção por categoria
}

export type OrdemSecao = 'novidades' | 'promocao' | 'menor_preco' | 'maior_preco' | 'nome'

export type PeriodoFiltro = 'hoje' | 'ultimos_7' | 'mes_atual' | 'mes_anterior' | 'personalizado'

export interface DataRange {
  inicio: string // YYYY-MM-DD
  fim: string // YYYY-MM-DD
}
