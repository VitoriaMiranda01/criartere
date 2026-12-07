/* Dados de SEO da loja, compartilhados entre o site (navegador) e o build
   (vite.config.ts, que pré-gera as páginas). Não use APIs do navegador aqui. */

export const SITE = 'https://criartere.com.br'
export const NOME_LOJA = 'Criartere'
export const SUFIXO_TITULO = 'Criartere — Impressão 3D e Gráfica'
export const IMAGEM_PADRAO = `${SITE}/og-image.png`
export const DESCRICAO_LOJA =
  'Loja virtual da Criartere: peças em impressão 3D, papelaria e personalizados feitos com carinho. ' +
  'Veja preços, salve favoritos e encomende pelo WhatsApp.'

/** Linhas da loja: cada uma é uma aba ("Catálogo 3D", "Catálogo Papelaria") com as suas categorias. */
export type LinhaCatalogo = '3d' | 'papelaria'

export const LINHAS_CATALOGO: Record<
  LinhaCatalogo,
  {
    menu: string
    caminho: string
    titulo: string
    tituloSeo: string
    descricao: string
    categorias: string[]
  }
> = {
  '3d': {
    menu: 'Catálogo 3D',
    caminho: '/impressao-3d',
    titulo: 'Catálogo 3D',
    tituloSeo: 'Catálogo de impressão 3D: decoração, miniaturas e peças',
    descricao:
      'Peças em impressão 3D feitas camada por camada: decoração, miniaturas, colecionáveis e peças técnicas.',
    categorias: ['Impressão 3D', 'Miniaturas e colecionáveis', 'Peças técnicas e protótipos'],
  },
  papelaria: {
    menu: 'Catálogo Papelaria',
    caminho: '/papelaria',
    titulo: 'Catálogo Papelaria',
    tituloSeo: 'Catálogo de papelaria: cartões, adesivos e impressos',
    descricao:
      'Papelaria personalizada: cartões, convites, adesivos, placas e impressos com acabamento caprichado.',
    categorias: ['Cartões e papelaria', 'Banners, adesivos e placas'],
  },
}

/** Página "Sobre nós" (o texto vem do painel; estes são os valores padrão). */
export const PAGINA_DUVIDAS = {
  menu: 'Dúvidas frequentes',
  caminho: '/duvidas',
  titulo: 'Dúvidas frequentes',
  descricao:
    'Prazos, personalização, formas de pagamento, entrega para todo o Brasil e trocas: tire suas dúvidas sobre os pedidos da Criartere.',
}

export const PAGINA_SOBRE = {
  menu: 'Sobre nós',
  caminho: '/sobre',
  titulo: 'Sobre nós',
  descricao:
    'Conheça a Criartere: como a loja nasceu e como criamos peças em impressão 3D e papelaria personalizada com carinho.',
}

/** Produtos de uma linha (comparação sem diferenciar maiúsculas e espaços). */
/** Categoria (em minúsculas) → aba da loja, como cadastrado no painel. */
export type MapaLinhas = Map<string, LinhaCatalogo | null>

export const mapaDeLinhas = (lista: { nome: string; linha?: string | null }[]): MapaLinhas =>
  new Map(
    lista.map((c) => [
      c.nome.trim().toLowerCase(),
      c.linha === '3d' || c.linha === 'papelaria' ? c.linha : null,
    ]),
  )

/** Tela própria de cada categoria: /categoria/chaveiros, /categoria/natal... */
export const caminhoCategoria = (categoria: string) => `/categoria/${slug(categoria)}`

/** Descrição da tela de uma categoria (buscadores e prévias de link). */
export const descricaoCategoria = (categoria: string) =>
  `${categoria} na Criartere: peças feitas com carinho em impressão 3D e papelaria personalizada. ` +
  'Veja preços e encomende pelo WhatsApp.'

/** Início › aba (se houver) › categoria */
export function trilhaCategoria(categoria: string, linha?: LinhaCatalogo | null) {
  return [
    { nome: 'Início', caminho: '/' },
    ...(linha
      ? [{ nome: LINHAS_CATALOGO[linha].menu, caminho: LINHAS_CATALOGO[linha].caminho }]
      : []),
    { nome: categoria, caminho: caminhoCategoria(categoria) },
  ]
}

/** Categoria cujo endereço é este (procura nas categorias cadastradas e nas dos produtos). */
export function categoriaDoSlug(
  parametro: string | undefined,
  candidatas: string[],
): string | undefined {
  const alvo = (parametro || '').toLowerCase()
  return candidatas.map((c) => c.trim()).find((c) => c && slug(c) === alvo)
}

/** Todas as categorias do produto: a principal e as outras. */
export const categoriasDoProduto = (p: { categoria: string; outrasCategorias?: string[] }) =>
  [p.categoria, ...(p.outrasCategorias ?? [])].map((c) => c.trim()).filter(Boolean)

/** O produto está nesta categoria (principal ou outra)? */
export const produtoTemCategoria = (
  p: { categoria: string; outrasCategorias?: string[] },
  categoria: string,
) => categoriasDoProduto(p).some((c) => c.toLowerCase() === categoria.trim().toLowerCase())

/** O produto aparece nesta aba (por qualquer uma das suas categorias)? */
export const produtoNaLinha = (
  p: { categoria: string; outrasCategorias?: string[] },
  linha: LinhaCatalogo,
  mapa?: MapaLinhas,
) => categoriasDoProduto(p).some((c) => produtoDaLinha(c, linha, mapa))

/** O produto desta categoria aparece nesta aba? Usa o cadastro do painel; se a categoria
 *  não estiver lá (ou o cadastro não carregou), usa a divisão padrão. */
export function produtoDaLinha(categoria: string, linha: LinhaCatalogo, mapa?: MapaLinhas) {
  const chave = categoria.trim().toLowerCase()
  if (mapa?.has(chave)) return mapa.get(chave) === linha
  return LINHAS_CATALOGO[linha].categorias.some((c) => c.toLowerCase() === chave)
}

export interface ProdutoSeo {
  id: string
  nome: string
  outrasCategorias?: string[]
  descricao: string
  preco: number
  categoria: string
  imagemUrl?: string
  imagens?: string[]
  disponibilidade: 'pronta_entrega' | 'sob_encomenda'
  /** Valor varia: o preço informado é o mínimo */
  precoAPartirDe?: boolean
}

export interface ContatoSeo {
  whatsapp?: string
  instagram?: string
  tiktok?: string
}

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** "Vaso Geométrico 15cm" → "vaso-geometrico-15cm" */
export function slug(texto: string): string {
  return (
    (texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80)
      .replace(/-+$/g, '') || 'produto'
  )
}

/** Endereço amigável do produto: /produto/vaso-geometrico-<id> */
export const caminhoProduto = (p: { id: string; nome: string }) =>
  `/produto/${slug(p.nome)}-${p.id}`

/** Aceita tanto o endereço novo (nome-id) quanto o antigo (só o id). */
export function idDoCaminho(parametro: string | undefined): string {
  const m = (parametro || '').match(UUID)
  return m ? m[0].toLowerCase() : parametro || ''
}

export const formatarPrecoSeo = (v: number) =>
  'R$ ' +
  (v || 0)
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')

const limitar = (t: string, n: number) => {
  const limpo = (t || '').replace(/\s+/g, ' ').trim()
  return limpo.length <= n ? limpo : limpo.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'
}

/** "R$ 25,00" ou "A partir de R$ 25,00" */
export const textoPrecoSeo = (p: Pick<ProdutoSeo, 'preco' | 'precoAPartirDe'>) =>
  `${p.precoAPartirDe ? 'A partir de ' : ''}${formatarPrecoSeo(p.preco)}`

export function descricaoProduto(p: ProdutoSeo): string {
  const base = p.descricao
    ? limitar(p.descricao, 110)
    : `${p.nome}${p.categoria ? ` — ${p.categoria}` : ''}.`
  const disp = p.disponibilidade === 'pronta_entrega' ? 'Pronta entrega' : 'Sob encomenda'
  return limitar(`${base} ${textoPrecoSeo(p)} · ${disp} · Criartere.`, 160)
}

const numeroTelefone = (bruto?: string) => {
  const d = (bruto || '').replace(/\D/g, '')
  if (!d) return undefined
  return '+' + (d.length === 10 || d.length === 11 ? '55' + d : d)
}

/** Aceita "@criartere", "criartere", "instagram.com/criartere" ou o link completo. */
export function linkInstagram(bruto?: string): string | undefined {
  const i = (bruto || '').trim()
  if (!i) return undefined
  if (/^https?:\/\//i.test(i)) return i
  if (/instagram\.com\//i.test(i)) return `https://${i.replace(/^\/+/, '')}`
  return `https://www.instagram.com/${i.replace(/^@/, '')}`
}

/** Aceita "@criartere", "criartere", "tiktok.com/@criartere" ou o link completo. */
export function linkTiktok(bruto?: string): string | undefined {
  const t = (bruto || '').trim()
  if (!t) return undefined
  if (/^https?:\/\//i.test(t)) return t
  if (/tiktok\.com\//i.test(t)) return `https://${t.replace(/^\/+/, '')}`
  return `https://www.tiktok.com/@${t.replace(/^@/, '')}`
}

/** Dados estruturados da loja (Google: nome, logo, contatos) */
export function jsonLdLoja(contato?: ContatoSeo) {
  const telefone = numeroTelefone(contato?.whatsapp)
  const redes = [linkInstagram(contato?.instagram), linkTiktok(contato?.tiktok)].filter(
    (l): l is string => Boolean(l),
  )
  return {
    '@type': 'Store',
    '@id': `${SITE}/#loja`,
    name: NOME_LOJA,
    description: DESCRICAO_LOJA,
    url: `${SITE}/`,
    logo: `${SITE}/logo.png`,
    image: IMAGEM_PADRAO,
    currenciesAccepted: 'BRL',
    ...(telefone ? { telephone: telefone } : {}),
    ...(redes.length ? { sameAs: redes } : {}),
  }
}

export function jsonLdProduto(p: ProdutoSeo, notas?: { media: number; total: number } | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${SITE}${caminhoProduto(p)}#produto`,
    name: p.nome,
    description: p.descricao || p.nome,
    image: p.imagens?.length ? p.imagens : [p.imagemUrl || IMAGEM_PADRAO],
    sku: p.id,
    ...(p.categoria ? { category: p.categoria } : {}),
    brand: { '@type': 'Brand', name: NOME_LOJA },
    // Nota média real das avaliações publicadas (nunca um valor fixo)
    ...(notas && notas.total > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: notas.media.toFixed(1),
            reviewCount: notas.total,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    // Valor que varia ("a partir de"): oferta com preço mínimo
    offers: {
      ...(p.precoAPartirDe
        ? { '@type': 'AggregateOffer', lowPrice: (p.preco || 0).toFixed(2), offerCount: 1 }
        : { '@type': 'Offer', price: (p.preco || 0).toFixed(2) }),
      url: `${SITE}${caminhoProduto(p)}`,
      priceCurrency: 'BRL',
      availability:
        p.disponibilidade === 'pronta_entrega'
          ? 'https://schema.org/InStock'
          : 'https://schema.org/MadeToOrder',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: NOME_LOJA, url: `${SITE}/` },
    },
  }
}

export function jsonLdCatalogo(
  produtos: ProdutoSeo[],
  contato?: ContatoSeo,
  pagina: {
    nome: string
    caminho: string
    descricao: string
    /** Caminho até a página (Início › aba › categoria), para os buscadores */
    trilha?: { nome: string; caminho: string }[]
  } = {
    nome: 'Catálogo Criartere',
    caminho: '/',
    descricao: DESCRICAO_LOJA,
  },
) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      jsonLdLoja(contato),
      {
        '@type': 'CollectionPage',
        name: pagina.nome,
        url: `${SITE}${pagina.caminho}`,
        inLanguage: 'pt-BR',
        description: pagina.descricao,
        ...(pagina.trilha?.length
          ? {
              breadcrumb: {
                '@type': 'BreadcrumbList',
                itemListElement: pagina.trilha.map((t, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: t.nome,
                  item: `${SITE}${t.caminho}`,
                })),
              },
            }
          : {}),
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: produtos.length,
          itemListElement: produtos.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${SITE}${caminhoProduto(p)}`,
            name: p.nome,
          })),
        },
      },
    ],
  }
}

/** JSON seguro para colocar dentro de <script type="application/ld+json"> */
export const jsonSeguro = (dados: unknown) =>
  JSON.stringify(dados).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
