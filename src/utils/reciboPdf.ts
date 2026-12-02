/* Gera o recibo do pedido (notinha) no estilo da Criartere.
 * Formato A5 (meia folha A4): cabe na sacola impressa e fica legível no WhatsApp. */
import { jsPDF } from 'jspdf'
import type { Cliente, Pagamento, Pedido } from '@/types/criartere'

// Mesma paleta do PDF de orçamento
const COR_TEXTO: [number, number, number] = [58, 53, 51]
const COR_CINZA: [number, number, number] = [112, 104, 100]
const COR_DESTAQUE: [number, number, number] = [192, 112, 96]
const COR_FUNDO: [number, number, number] = [248, 239, 236]
const COR_FUNDO_CLARO: [number, number, number] = [252, 248, 246]
const COR_BORDA: [number, number, number] = [237, 217, 210]
const COR_VERDE: [number, number, number] = [63, 122, 78]

const LARGURA_PAGINA = 148
const MARGEM_ESQ = 11
const MARGEM_DIR = LARGURA_PAGINA - 11
const LARGURA = MARGEM_DIR - MARGEM_ESQ
const LIMITE_PAGINA = 192

const brl = (v: number) =>
  'R$ ' + (v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const dataBR = (iso: string) => {
  const [a, m, d] = (iso || '').slice(0, 10).split('-')
  return d && m && a ? `${d}/${m}/${a}` : iso || '—'
}

const hojeISO = () => {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const qtd = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 })

export interface DadosRecibo {
  pedido: Pedido
  cliente?: Cliente
  pagamentos: Pagamento[]
  chavePix?: string
}

/** Nome do arquivo: RECIBO_CARLA_CRIARTERE_PEDIDO_0024.pdf */
export function nomeArquivoRecibo({ pedido, cliente }: DadosRecibo): string {
  const limpar = (t: string) =>
    t
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toUpperCase()
  const nome = limpar(cliente?.nome.split(' ')[0] || 'CLIENTE')
  return `RECIBO_${nome}_CRIARTERE_PEDIDO_${limpar(pedido.codigo)}.pdf`
}

export function gerarPdfRecibo(dados: DadosRecibo): jsPDF {
  const { pedido, cliente, chavePix } = dados
  const pagamentos = [...dados.pagamentos].sort((a, b) => a.data.localeCompare(b.data))
  const totalPago = pagamentos.reduce((s, p) => s + p.valor, 0)
  const saldo = Math.max(0, Math.round((pedido.valorTotal - totalPago) * 100) / 100)
  const quitado = saldo < 0.01
  const cancelado = pedido.status === 'cancelado'

  const doc = new jsPDF({ unit: 'mm', format: 'a5' })
  let y = 0

  const cor = (c: [number, number, number]) => doc.setTextColor(c[0], c[1], c[2])
  const fonte = (estilo: 'normal' | 'bold' | 'italic', tamanho: number) => {
    doc.setFont('helvetica', estilo)
    doc.setFontSize(tamanho)
  }
  const caixa = (x: number, yTopo: number, w: number, h: number, fundo = COR_FUNDO) => {
    doc.setFillColor(fundo[0], fundo[1], fundo[2])
    doc.setDrawColor(COR_BORDA[0], COR_BORDA[1], COR_BORDA[2])
    doc.setLineWidth(0.25)
    doc.rect(x, yTopo, w, h, 'FD')
  }
  const linhaH = (x1: number, x2: number, yy: number) => {
    doc.setDrawColor(COR_BORDA[0], COR_BORDA[1], COR_BORDA[2])
    doc.setLineWidth(0.25)
    doc.line(x1, yy, x2, yy)
  }
  const linhaV = (x: number, y1: number, y2: number) => {
    doc.setDrawColor(COR_BORDA[0], COR_BORDA[1], COR_BORDA[2])
    doc.setLineWidth(0.25)
    doc.line(x, y1, x, y2)
  }
  const tituloSecao = (texto: string) => {
    fonte('bold', 8.5)
    cor(COR_DESTAQUE)
    doc.text(texto, MARGEM_ESQ + 1.5, y)
    y += 2.6
  }
  const rodape = () => {
    linhaH(MARGEM_ESQ, MARGEM_DIR, 199)
    fonte('normal', 6.5)
    cor(COR_CINZA)
    doc.text('CRIARTERE  •  3D  •  PAPELARIA  •  PERSONALIZADOS', LARGURA_PAGINA / 2, 203, {
      align: 'center',
    })
    doc.text('Documento sem valor fiscal', LARGURA_PAGINA / 2, 206.2, { align: 'center' })
  }
  const novaPaginaSePreciso = (altura: number) => {
    if (y + altura > LIMITE_PAGINA) {
      rodape()
      doc.addPage()
      y = 16
      return true
    }
    return false
  }

  // ---------- Cabeçalho ----------
  fonte('bold', 20)
  cor(COR_TEXTO)
  doc.text('CRIARTERE', MARGEM_ESQ, 19)

  fonte('bold', 9)
  doc.text(`RECIBO • PEDIDO Nº ${pedido.codigo}`, MARGEM_DIR, 14.5, { align: 'right' })
  fonte('normal', 8)
  cor(COR_CINZA)
  doc.text(`Emitido em ${dataBR(hojeISO())}`, MARGEM_DIR, 19, { align: 'right' })

  fonte('normal', 7)
  cor(COR_DESTAQUE)
  doc.text('NOTA DO PEDIDO • PERSONALIZADOS & CRIATIVIDADE', MARGEM_ESQ, 24.5)
  doc.setDrawColor(COR_DESTAQUE[0], COR_DESTAQUE[1], COR_DESTAQUE[2])
  doc.setLineWidth(0.35)
  doc.line(MARGEM_ESQ, 27, MARGEM_DIR, 27)

  y = 33
  if (cancelado) {
    caixa(MARGEM_ESQ, y - 4, LARGURA, 7, [253, 236, 234])
    fonte('bold', 8.5)
    doc.setTextColor(168, 74, 52)
    doc.text('PEDIDO CANCELADO', LARGURA_PAGINA / 2, y + 0.6, { align: 'center' })
    y += 8
  }

  // ---------- Dados ----------
  tituloSecao('DADOS DO PEDIDO')
  const meio = MARGEM_ESQ + LARGURA / 2
  const alturaLinha = 11.5
  const telefone = cliente?.whatsapp || cliente?.telefone || ''
  const campos: [string, string][] = [
    ['Cliente', cliente?.nome || '—'],
    ['Contato', telefone || '—'],
    ['Data do pedido', dataBR(pedido.dataCriacao)],
    ['Previsão de entrega', pedido.prazoEntrega ? dataBR(pedido.prazoEntrega) : 'A combinar'],
  ]
  caixa(MARGEM_ESQ, y, LARGURA, alturaLinha * 2)
  linhaV(meio, y, y + alturaLinha * 2)
  linhaH(MARGEM_ESQ, MARGEM_DIR, y + alturaLinha)
  campos.forEach(([rotulo, valor], i) => {
    const x = i % 2 === 0 ? MARGEM_ESQ + 2.5 : meio + 2.5
    const yy = y + Math.floor(i / 2) * alturaLinha
    fonte('bold', 7.5)
    cor(COR_CINZA)
    doc.text(rotulo, x, yy + 4.6)
    fonte('normal', 8.5)
    cor(COR_TEXTO)
    const texto = doc.splitTextToSize(valor, LARGURA / 2 - 5)[0] as string
    doc.text(texto, x, yy + 8.6)
  })
  y += alturaLinha * 2 + 7

  // ---------- Itens ----------
  tituloSecao('ITENS')
  const col = [MARGEM_ESQ, MARGEM_ESQ + 12, MARGEM_ESQ + 78, MARGEM_ESQ + 102, MARGEM_DIR]
  const pad = 2
  const cabecalhoTabela = () => {
    const h = 7.5
    caixa(MARGEM_ESQ, y, LARGURA, h)
    col.slice(1, 4).forEach((x) => linhaV(x, y, y + h))
    fonte('bold', 7.5)
    cor(COR_TEXTO)
    doc.text('Qtd.', col[0] + pad, y + 4.9)
    doc.text('Descrição', col[1] + pad, y + 4.9)
    doc.text('Unitário', col[3] - pad, y + 4.9, { align: 'right' })
    doc.text('Total', col[4] - pad, y + 4.9, { align: 'right' })
    y += h
  }
  cabecalhoTabela()
  pedido.itens.forEach((it) => {
    fonte('normal', 8)
    const linhas = doc.splitTextToSize(it.nome || '—', col[2] - col[1] - pad * 2) as string[]
    const h = Math.max(7.5, linhas.length * 3.6 + 4)
    if (novaPaginaSePreciso(h)) cabecalhoTabela()
    doc.setFillColor(255, 255, 255)
    doc.setDrawColor(COR_BORDA[0], COR_BORDA[1], COR_BORDA[2])
    doc.rect(MARGEM_ESQ, y, LARGURA, h, 'FD')
    col.slice(1, 4).forEach((x) => linhaV(x, y, y + h))
    fonte('normal', 8)
    cor(COR_CINZA)
    doc.text(qtd(it.quantidade), col[0] + pad, y + 4.9)
    cor(COR_TEXTO)
    doc.text(linhas, col[1] + pad, y + 4.9)
    doc.text(brl(it.valorUnitario), col[3] - pad, y + 4.9, { align: 'right' })
    fonte('bold', 8)
    doc.text(brl(it.subtotal), col[4] - pad, y + 4.9, { align: 'right' })
    y += h
  })
  y += 7

  // ---------- Valores ----------
  const linhasValores: { rotulo: string; valor: string; negrito?: boolean; verde?: boolean }[] =
    []
  if (pedido.valorFrete > 0 || pedido.valorDesconto > 0) {
    linhasValores.push({ rotulo: 'Subtotal dos itens', valor: brl(pedido.valorProdutos) })
    if (pedido.valorFrete > 0)
      linhasValores.push({ rotulo: 'Frete / entrega', valor: '+ ' + brl(pedido.valorFrete) })
    if (pedido.valorDesconto > 0)
      linhasValores.push({ rotulo: 'Desconto', valor: '- ' + brl(pedido.valorDesconto) })
  }
  linhasValores.push({ rotulo: 'Total do pedido', valor: brl(pedido.valorTotal), negrito: true })
  pagamentos.forEach((p) =>
    linhasValores.push({
      rotulo: `Pago em ${dataBR(p.data)} • ${p.formaPagamento}`,
      valor: '- ' + brl(p.valor),
      verde: true,
    }),
  )
  const hLinha = 6.6
  novaPaginaSePreciso(2.6 + linhasValores.length * hLinha + 16)
  tituloSecao('VALORES E PAGAMENTOS')
  caixa(MARGEM_ESQ, y, LARGURA, linhasValores.length * hLinha, COR_FUNDO_CLARO)
  linhasValores.forEach((l, i) => {
    if (i > 0) linhaH(MARGEM_ESQ, MARGEM_DIR, y)
    fonte(l.negrito ? 'bold' : 'normal', 8.5)
    cor(l.verde ? COR_VERDE : COR_TEXTO)
    doc.text(l.rotulo, MARGEM_ESQ + 2.5, y + 4.3)
    fonte(l.negrito ? 'bold' : 'normal', 8.5)
    doc.text(l.valor, MARGEM_DIR - 2.5, y + 4.3, { align: 'right' })
    y += hLinha
  })
  if (pagamentos.length === 0) {
    y += 3.5
    fonte('italic', 7.5)
    cor(COR_CINZA)
    doc.text('Nenhum pagamento registrado até o momento.', MARGEM_ESQ + 1.5, y)
    y += 1
  }
  y += 3

  // Destaque: saldo restante ou quitado
  const hDestaque = 12
  if (quitado && !cancelado) {
    doc.setFillColor(234, 244, 236)
    doc.setDrawColor(COR_VERDE[0], COR_VERDE[1], COR_VERDE[2])
    doc.setLineWidth(0.35)
    doc.rect(MARGEM_ESQ, y, LARGURA, hDestaque, 'FD')
    fonte('bold', 10)
    cor(COR_VERDE)
    doc.text('PEDIDO PAGO INTEGRALMENTE', LARGURA_PAGINA / 2, y + 7.4, { align: 'center' })
  } else if (!cancelado) {
    doc.setFillColor(COR_FUNDO[0], COR_FUNDO[1], COR_FUNDO[2])
    doc.setDrawColor(COR_DESTAQUE[0], COR_DESTAQUE[1], COR_DESTAQUE[2])
    doc.setLineWidth(0.35)
    doc.rect(MARGEM_ESQ, y, LARGURA, hDestaque, 'FD')
    fonte('bold', 9.5)
    cor(COR_TEXTO)
    doc.text(
      totalPago > 0 ? 'VALOR RESTANTE A PAGAR' : 'VALOR A PAGAR',
      MARGEM_ESQ + 3,
      y + 7.4,
    )
    fonte('bold', 14)
    cor(COR_DESTAQUE)
    doc.text(brl(saldo), MARGEM_DIR - 3, y + 8, { align: 'right' })
  }
  if (!cancelado) y += hDestaque + 6

  // ---------- Pix (só quando ainda falta pagar) ----------
  if (!quitado && !cancelado && chavePix) {
    novaPaginaSePreciso(8)
    fonte('normal', 8.5)
    cor(COR_TEXTO)
    const prefixo = 'Pagamento via Pix: '
    doc.text(prefixo, MARGEM_ESQ + 1.5, y)
    fonte('bold', 8.5)
    doc.text(chavePix, MARGEM_ESQ + 1.5 + doc.getTextWidth(prefixo), y)
    y += 7
  }

  // ---------- Agradecimento ----------
  novaPaginaSePreciso(10)
  fonte('italic', 8)
  cor(COR_CINZA)
  doc.text(
    'Obrigada por escolher a Criartere! Feito com carinho e detalhes que tornam cada pedido único.',
    LARGURA_PAGINA / 2,
    y,
    { align: 'center', maxWidth: LARGURA },
  )

  rodape()
  doc.setProperties({
    title: `Recibo do pedido Nº ${pedido.codigo} — Criartere`,
    subject: `Recibo para ${cliente?.nome || 'cliente'}`,
    author: 'Criartere',
  })
  return doc
}

/** Baixa o recibo no aparelho. */
export function baixarPdfRecibo(dados: DadosRecibo) {
  gerarPdfRecibo(dados).save(nomeArquivoRecibo(dados))
}

/** Abre o recibo numa nova aba já com a janela de impressão. */
export function imprimirPdfRecibo(dados: DadosRecibo): boolean {
  const doc = gerarPdfRecibo(dados)
  doc.autoPrint()
  const url = doc.output('bloburl') as unknown as string
  const janela = window.open(url, '_blank')
  return !!janela
}

/** Abre o compartilhamento do celular/computador (WhatsApp...). Retorna false se não suportado. */
export async function compartilharPdfRecibo(dados: DadosRecibo): Promise<boolean> {
  const blob = gerarPdfRecibo(dados).output('blob')
  const arquivo = new File([blob], nomeArquivoRecibo(dados), { type: 'application/pdf' })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (!nav.share || !nav.canShare?.({ files: [arquivo] })) return false
  const primeiroNome = dados.cliente?.nome.split(' ')[0]
  try {
    await nav.share({
      files: [arquivo],
      title: `Recibo do pedido Nº ${dados.pedido.codigo} — Criartere`,
      text: `Olá${primeiroNome ? `, ${primeiroNome}` : ''}! Segue o recibo do seu pedido Nº ${dados.pedido.codigo} da Criartere.`,
    })
  } catch {
    // Usuário cancelou o compartilhamento
  }
  return true
}
