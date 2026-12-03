/* Estado da loja virtual: sessão do cliente, vitrine, favoritos e carrinho.
   É independente do store do painel administrativo (CriartereContext). */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import {
  ProdutoVitrine,
  ContatoLoja,
  ItemCarrinho,
  listarVitrine,
  listarBannersLoja,
  listarCategoriasLoja,
  BannerLoja,
  buscarContatoLoja,
  buscarAvisosLoja,
  buscarSecoesInicio,
  listarFavoritos,
  adicionarFavorito,
  removerFavorito,
  listarCarrinho,
  adicionarAoCarrinho,
  alterarQuantidadeItem,
  removerItemCarrinho,
  buscarPapel,
  salvarNomeConta,
  mensagemErroLoja,
  type CategoriaLoja,
} from './api'
import { mapaDeLinhas, MapaLinhas } from './seo-dados'
import type { SecaoInicio } from '@/types/criartere'

/* Visitante (sem conta): carrinho e favoritos ficam guardados no próprio aparelho.
   Ao entrar na conta, eles são juntados ao que já está na conta. */
const CHAVE_CARRINHO_LOCAL = 'criartere-carrinho-visitante'
const CHAVE_FAVORITOS_LOCAL = 'criartere-favoritos-visitante'
const PREFIXO_ITEM_LOCAL = 'local:'

function lerLocal<T>(chave: string, padrao: T): T {
  try {
    const v = JSON.parse(localStorage.getItem(chave) || 'null')
    return Array.isArray(v) ? (v as T) : padrao
  } catch {
    return padrao
  }
}
function gravarLocal(chave: string, valor: unknown[]) {
  try {
    if (valor.length) localStorage.setItem(chave, JSON.stringify(valor))
    else localStorage.removeItem(chave)
  } catch {
    // sem armazenamento: vale até fechar a página
  }
}
const carrinhoLocal = (): ItemCarrinho[] =>
  lerLocal<{ produtoId: string; quantidade: number }[]>(CHAVE_CARRINHO_LOCAL, [])
    .filter((i) => i && typeof i.produtoId === 'string')
    .map((i) => ({
      id: PREFIXO_ITEM_LOCAL + i.produtoId,
      produtoId: i.produtoId,
      quantidade: Math.max(1, Math.min(999, Math.round(Number(i.quantidade)) || 1)),
    }))
const gravarCarrinhoLocal = (itens: ItemCarrinho[]) =>
  gravarLocal(
    CHAVE_CARRINHO_LOCAL,
    itens.map((i) => ({ produtoId: i.produtoId, quantidade: i.quantidade })),
  )
const favoritosLocal = () =>
  new Set(lerLocal<string[]>(CHAVE_FAVORITOS_LOCAL, []).filter((x) => typeof x === 'string'))
const gravarFavoritosLocal = (ids: Set<string>) => gravarLocal(CHAVE_FAVORITOS_LOCAL, [...ids])

export interface UsuarioLoja {
  id: string
  nome: string
  email: string
  papel: string // 'cliente' | 'admin' | 'desenvolvedor'
  avatarUrl: string | null
  provedores: string[] // formas de entrar: 'email' (senha) e/ou 'google'
}

interface LojaContextValue {
  sessaoVerificada: boolean
  usuario: UsuarioLoja | null
  produtos: ProdutoVitrine[]
  banners: BannerLoja[]
  linhasCategorias: MapaLinhas | undefined
  categoriasLoja: CategoriaLoja[]
  carregandoBanners: boolean
  /** Lista de categorias ainda carregando (a tela de uma categoria espera por ela) */
  carregandoCategorias: boolean
  carregandoProdutos: boolean
  erroProdutos: boolean
  contato: ContatoLoja | null
  avisos: string[]
  secoesInicio: SecaoInicio[]
  favoritos: Set<string>
  carrinho: ItemCarrinho[]
  carregandoConta: boolean
  quantidadeNoCarrinho: number
  recarregarVitrine: () => Promise<void>
  alternarFavorito: (produto: ProdutoVitrine) => Promise<void>
  adicionarCarrinho: (produto: ProdutoVitrine, quantidade: number) => Promise<boolean>
  alterarQuantidade: (itemId: string, quantidade: number) => Promise<void>
  removerItem: (itemId: string) => Promise<void>
  sair: () => Promise<void>
  atualizarUsuario: (dados: Partial<UsuarioLoja>) => void
  recarregarConta: () => Promise<void>
}

const LojaContext = createContext<LojaContextValue | null>(null)

export function LojaProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate()

  const [sessaoVerificada, setSessaoVerificada] = useState(false)
  const [usuario, setUsuario] = useState<UsuarioLoja | null>(null)
  const [produtos, setProdutos] = useState<ProdutoVitrine[]>([])
  const [carregandoProdutos, setCarregandoProdutos] = useState(true)
  const [erroProdutos, setErroProdutos] = useState(false)
  const [contato, setContato] = useState<ContatoLoja | null>(null)
  const [avisos, setAvisos] = useState<string[]>([])
  const [secoesInicio, setSecoesInicio] = useState<SecaoInicio[]>([])
  const [banners, setBanners] = useState<BannerLoja[]>([])
  const [linhasCategorias, setLinhasCategorias] = useState<MapaLinhas | undefined>()
  const [categoriasLoja, setCategoriasLoja] = useState<CategoriaLoja[]>([])
  const [carregandoBanners, setCarregandoBanners] = useState(true)
  const [carregandoCategorias, setCarregandoCategorias] = useState(true)
  const [favoritos, setFavoritos] = useState<Set<string>>(new Set())
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([])
  const [carregandoConta, setCarregandoConta] = useState(false)
  const usuarioRef = useRef<UsuarioLoja | null>(null)
  usuarioRef.current = usuario

  // ---------- Vitrine (pública) ----------
  const recarregarVitrine = useCallback(async () => {
    try {
      const [lista, cont] = await Promise.all([
        listarVitrine(),
        buscarContatoLoja().catch(() => null),
      ])
      setProdutos(lista)
      if (cont) setContato(cont)
      setErroProdutos(false)
    } catch {
      setErroProdutos(true)
    } finally {
      setCarregandoProdutos(false)
    }
  }, [])

  // ---------- Dados do cliente ----------
  const carregarConta = useCallback(async () => {
    if (!usuarioRef.current) return
    setCarregandoConta(true)
    try {
      // O que foi guardado no aparelho antes de entrar passa para a conta
      const locais = carrinhoLocal()
      const favsLocais = favoritosLocal()
      if (locais.length || favsLocais.size) {
        await Promise.all([
          ...locais.map((i) => adicionarAoCarrinho(i.produtoId, i.quantidade)),
          ...[...favsLocais].map((id) => adicionarFavorito(id)),
        ])
        gravarCarrinhoLocal([])
        gravarFavoritosLocal(new Set())
      }
      const [favs, itens] = await Promise.all([listarFavoritos(), listarCarrinho()])
      setFavoritos(new Set(favs))
      setCarrinho(itens)
    } catch (e) {
      toast.error(`Não foi possível carregar sua conta. ${mensagemErroLoja(e)}`)
    } finally {
      setCarregandoConta(false)
    }
  }, [])

  useEffect(() => {
    recarregarVitrine()
    // Banners não impedem a loja de abrir: se falharem, fica a apresentação padrão
    listarBannersLoja()
      .then(setBanners)
      .catch(() => setBanners([]))
      .finally(() => setCarregandoBanners(false))
    // Abas da loja (Catálogo 3D / Papelaria); se falhar, vale a divisão padrão
    // Seções da página inicial: se falhar, a home mostra as categorias com mais produtos
    buscarSecoesInicio()
      .then(setSecoesInicio)
      .catch(() => setSecoesInicio([]))
    // Barra de avisos: se falhar, a loja abre sem ela
    buscarAvisosLoja()
      .then(setAvisos)
      .catch(() => setAvisos([]))
    listarCategoriasLoja()
      .then((lista) => {
        setCategoriasLoja(lista)
        setLinhasCategorias(mapaDeLinhas(lista))
      })
      .catch(() => undefined)
      .finally(() => setCarregandoCategorias(false))
  }, [recarregarVitrine])

  // Sessão (mesmo login do Supabase Auth usado no painel)
  useEffect(() => {
    let atualId: string | undefined
    const aplicar = async (
      id?: string,
      email?: string,
      nomeMeta?: string,
      provedores: string[] = [],
    ) => {
      if (!id || !email) {
        usuarioRef.current = null
        setUsuario(null)
        setFavoritos(favoritosLocal())
        setCarrinho(carrinhoLocal())
        setSessaoVerificada(true)
        return
      }
      let perfil: { nome: string | null; papel: string; avatarUrl: string | null } | null = null
      try {
        perfil = await buscarPapel(id)
      } catch {
        // sem perfil carregado, trata como cliente comum
      }
      const u: UsuarioLoja = {
        id,
        email,
        nome: perfil?.nome || nomeMeta || email.split('@')[0],
        papel: perfil?.papel ?? 'cliente',
        avatarUrl: perfil?.avatarUrl ?? null,
        provedores,
      }
      // Primeira entrada pelo Google: guarda no perfil o nome vindo da conta Google
      if (perfil && !perfil.nome && nomeMeta) {
        salvarNomeConta(nomeMeta.slice(0, 80), perfil.avatarUrl).catch(() => undefined)
      }
      usuarioRef.current = u
      setUsuario(u)
      setSessaoVerificada(true)
      carregarConta()
      // Volta do login com Google: tira o "#" que sobra no endereço
      if (window.location.href.endsWith('#')) {
        window.history.replaceState(
          window.history.state,
          '',
          window.location.pathname + window.location.search,
        )
      }
    }
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      const id = sessao?.user?.id
      if (evento !== 'INITIAL_SESSION' && id === atualId) return
      atualId = id
      const meta = sessao?.user?.user_metadata ?? {}
      const nomeMeta = [meta.nome, meta.full_name, meta.name].find(
        (n) => typeof n === 'string' && n.trim(),
      ) as string | undefined
      const provedores = (sessao?.user?.app_metadata?.providers as string[] | undefined) ?? [
        sessao?.user?.app_metadata?.provider ?? 'email',
      ]
      setTimeout(() => aplicar(id, sessao?.user?.email, nomeMeta?.trim(), provedores), 0)
    })
    return () => data.subscription.unsubscribe()
  }, [carregarConta])

  // Ao voltar para a aba, atualiza preços e disponibilidade (o painel pode ter mudado algo)
  useEffect(() => {
    let ultima = Date.now()
    const aoVoltar = () => {
      if (document.visibilityState !== 'visible' || Date.now() - ultima < 60_000) return
      ultima = Date.now()
      recarregarVitrine()
      carregarConta()
    }
    document.addEventListener('visibilitychange', aoVoltar)
    return () => document.removeEventListener('visibilitychange', aoVoltar)
  }, [recarregarVitrine, carregarConta])

  // ---------- Ações ----------
  const alternarFavorito = useCallback(
    async (produto: ProdutoVitrine) => {
      const era = favoritos.has(produto.id)
      if (!usuarioRef.current) {
        const novo = new Set(favoritos)
        if (era) novo.delete(produto.id)
        else novo.add(produto.id)
        setFavoritos(novo)
        gravarFavoritosLocal(novo)
        toast.success(era ? 'Removido dos favoritos' : 'Adicionado aos favoritos')
        return
      }
      setFavoritos((atual) => {
        const novo = new Set(atual)
        if (era) novo.delete(produto.id)
        else novo.add(produto.id)
        return novo
      })
      try {
        if (era) await removerFavorito(produto.id)
        else await adicionarFavorito(produto.id)
        toast.success(era ? 'Removido dos favoritos' : 'Adicionado aos favoritos')
      } catch (e) {
        setFavoritos((atual) => {
          const novo = new Set(atual)
          if (era) novo.add(produto.id)
          else novo.delete(produto.id)
          return novo
        })
        toast.error(`Não foi possível atualizar os favoritos. ${mensagemErroLoja(e)}`)
      }
    },
    [favoritos],
  )

  const adicionarCarrinho = useCallback(
    async (produto: ProdutoVitrine, quantidade: number) => {
      const avisar = () =>
        toast.success(`${produto.nome} adicionado ao carrinho`, {
          action: { label: 'Ver carrinho', onClick: () => navigate('/carrinho') },
        })
      if (!usuarioRef.current) {
        const atual = carrinhoLocal()
        const existente = atual.find((i) => i.produtoId === produto.id)
        const novo = existente
          ? atual.map((i) =>
              i === existente ? { ...i, quantidade: Math.min(999, i.quantidade + quantidade) } : i,
            )
          : [...atual, { id: PREFIXO_ITEM_LOCAL + produto.id, produtoId: produto.id, quantidade }]
        gravarCarrinhoLocal(novo)
        setCarrinho(novo)
        avisar()
        return true
      }
      try {
        await adicionarAoCarrinho(produto.id, quantidade)
        setCarrinho(await listarCarrinho())
        avisar()
        return true
      } catch (e) {
        toast.error(`Não foi possível adicionar ao carrinho. ${mensagemErroLoja(e)}`)
        return false
      }
    },
    [navigate],
  )

  const alterarQuantidade = useCallback(async (itemId: string, quantidade: number) => {
    const q = Math.max(1, Math.min(999, Math.round(quantidade) || 1))
    let anterior: ItemCarrinho[] = []
    setCarrinho((atual) => {
      anterior = atual
      return atual.map((i) => (i.id === itemId ? { ...i, quantidade: q } : i))
    })
    if (itemId.startsWith(PREFIXO_ITEM_LOCAL)) {
      gravarCarrinhoLocal(
        carrinhoLocal().map((i) => (i.id === itemId ? { ...i, quantidade: q } : i)),
      )
      return
    }
    try {
      await alterarQuantidadeItem(itemId, q)
    } catch (e) {
      setCarrinho(anterior)
      toast.error(`Não foi possível alterar a quantidade. ${mensagemErroLoja(e)}`)
    }
  }, [])

  const removerItem = useCallback(async (itemId: string) => {
    let anterior: ItemCarrinho[] = []
    setCarrinho((atual) => {
      anterior = atual
      return atual.filter((i) => i.id !== itemId)
    })
    if (itemId.startsWith(PREFIXO_ITEM_LOCAL)) {
      gravarCarrinhoLocal(carrinhoLocal().filter((i) => i.id !== itemId))
      return
    }
    try {
      await removerItemCarrinho(itemId)
    } catch (e) {
      setCarrinho(anterior)
      toast.error(`Não foi possível remover o produto. ${mensagemErroLoja(e)}`)
    }
  }, [])

  const sair = useCallback(async () => {
    await supabase.auth.signOut()
    toast('Você saiu da sua conta.')
    navigate('/')
  }, [navigate])

  const atualizarUsuario = useCallback((dados: Partial<UsuarioLoja>) => {
    setUsuario((atual) => (atual ? { ...atual, ...dados } : atual))
  }, [])

  const quantidadeNoCarrinho = carrinho.reduce((s, i) => s + i.quantidade, 0)

  return (
    <LojaContext.Provider
      value={{
        sessaoVerificada,
        usuario,
        produtos,
        banners,
        linhasCategorias,
        categoriasLoja,
        carregandoBanners,
        carregandoCategorias,
        carregandoProdutos,
        erroProdutos,
        contato,
        avisos,
        secoesInicio,
        favoritos,
        carrinho,
        carregandoConta,
        quantidadeNoCarrinho,
        recarregarVitrine,
        alternarFavorito,
        adicionarCarrinho,
        alterarQuantidade,
        removerItem,
        sair,
        atualizarUsuario,
        recarregarConta: carregarConta,
      }}
    >
      {children}
    </LojaContext.Provider>
  )
}

export function useLoja() {
  const ctx = useContext(LojaContext)
  if (!ctx) throw new Error('useLoja deve ser usado dentro de LojaProvider')
  return ctx
}
