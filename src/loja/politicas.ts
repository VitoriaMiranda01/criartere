/* Políticas da loja (trocas e privacidade), com as regras definidas pela dona da Criartere.
   Usadas pelas páginas /trocas-e-devolucoes e /privacidade e pelo SEO (páginas pré-geradas).
   A identificação de quem vende (nome, CPF/CNPJ, endereço, e-mail) vem de Configurações. */

export interface SecaoPolitica {
  titulo: string
  paragrafos?: string[]
  itens?: string[]
  /** Lista numerada (passo a passo) */
  passos?: string[]
}

export interface Politica {
  caminho: string
  menu: string
  titulo: string
  descricao: string
  atualizadaEm: string
  introducao: string
  secoes: SecaoPolitica[]
}

export const POLITICA_TROCAS: Politica = {
  caminho: '/trocas-e-devolucoes',
  menu: 'Trocas e devoluções',
  titulo: 'Trocas, devoluções e cancelamento',
  descricao:
    'Como funcionam as trocas, devoluções e cancelamentos na Criartere: produtos com defeito, personalizados, pronta entrega e devolução do sinal.',
  atualizadaEm: '14 de dezembro de 2026',
  introducao:
    'Se o produto chegar com defeito ou com falha nossa, você escolhe: refazemos a peça sem custo ou devolvemos o valor pago.',
  secoes: [
    {
      titulo: 'Produto com defeito ou falha de produção',
      itens: [
        'Avise a gente pelo WhatsApp ou por e-mail, com fotos do produto e o número do pedido.',
        'O prazo para avisar é de 30 dias após o recebimento para itens de papelaria e de 90 dias para itens em impressão 3D (art. 26 do Código de Defesa do Consumidor).',
        'Você escolhe: refazemos a peça sem custo adicional ou devolvemos o valor pago. Se não for possível refazer, devolvemos o valor.',
        'O frete de devolução e de reenvio fica por nossa conta.',
      ],
    },
    {
      titulo: 'Produtos personalizados',
      paragrafos: [
        'Cada peça personalizada é feita sob medida, a partir de um projeto que você aprova antes de começarmos a produção.',
        'Por isso, não aceitamos devolução por simples desistência de um produto personalizado que foi produzido conforme o projeto aprovado, pago e entregue corretamente. Se houver defeito ou falha nossa, vale a regra acima.',
      ],
    },
    {
      titulo: 'Produtos de pronta entrega (sem personalização)',
      paragrafos: [
        'Compras feitas pelo site ou pelo WhatsApp podem ser canceladas em até 7 dias após o recebimento, com devolução de tudo o que foi pago, inclusive o frete (art. 49 do Código de Defesa do Consumidor).',
      ],
    },
    {
      titulo: 'Cancelamento antes da produção',
      paragrafos: [
        'A produção só começa depois que você aprova o projeto e paga o sinal de 50%. Se você cancelar antes de aprovar o projeto, devolvemos o sinal integralmente, sempre que possível no mesmo dia.',
      ],
    },
    {
      titulo: 'Como pedir troca, devolução ou cancelamento',
      passos: [
        'Fale com a gente pelo WhatsApp ou por e-mail, com o número do pedido.',
        'Combinamos como o produto volta: envio pelos Correios ou entrega em mãos.',
        'Devolvemos os valores por Pix ou no mesmo meio de pagamento, em até 1 dia útil depois de recebermos o produto.',
      ],
    },
  ],
}

export const POLITICA_PRIVACIDADE: Politica = {
  caminho: '/privacidade',
  menu: 'Privacidade',
  titulo: 'Política de privacidade',
  descricao:
    'Quais dados a Criartere coleta, para quê, com quem compartilha, por quanto tempo guarda e como você pede acesso, correção ou exclusão (LGPD).',
  atualizadaEm: '14 de dezembro de 2026',
  introducao:
    'A Criartere usa seus dados só para atender seus pedidos e cuidar da sua conta, e não vende nem aluga seus dados para ninguém. Esta política segue a Lei Geral de Proteção de Dados (Lei 13.709/2018).',
  secoes: [
    {
      titulo: 'Dados que coletamos e para quê',
      itens: [
        'Nome, e-mail e senha (guardada criptografada), ao criar a conta: para entrar na loja e ver seus pedidos.',
        'Nome e e-mail da conta Google, ao entrar com o Google: para entrar sem criar senha.',
        'Nome, WhatsApp, produtos, valores e observações, ao finalizar um pedido: para fazer o orçamento, produzir e falar com você.',
        'Endereço de entrega, ao combinar o envio: para calcular o frete e enviar pelos Correios.',
        'Favoritos e carrinho, ao usar a loja: para guardar o que você escolheu.',
        'Nome, nota e comentário, ao avaliar um produto: para mostrar sua avaliação na loja.',
      ],
    },
    {
      titulo: 'Com quem compartilhamos',
      paragrafos: ['Só com os serviços necessários para a loja funcionar:'],
      itens: [
        'Supabase: banco de dados e login da loja.',
        'Hostinger: hospedagem do site.',
        'Google: quando você escolhe entrar com a conta Google.',
        'WhatsApp: conversa sobre o pedido.',
        'Correios e Melhor Envio: envio do pedido.',
        'Brevo: e-mails de recuperação de senha.',
      ],
    },
    {
      titulo: 'Por quanto tempo guardamos',
      itens: [
        'Os dados da conta ficam guardados enquanto ela existir. Você pode excluir sua conta quando quiser, em Minha conta → Excluir minha conta.',
        'Os pedidos ficam guardados por 5 anos, porque a lei exige guardar os registros de venda. Depois de excluir a conta, eles ficam sem ligação com ela.',
      ],
    },
    {
      titulo: 'Seus direitos',
      paragrafos: [
        'Você pode pedir a qualquer momento: confirmar se temos seus dados, ver quais são, corrigir, excluir, receber uma cópia e retirar uma autorização dada. Escreva para o nosso e-mail e respondemos em até 15 dias.',
      ],
    },
    {
      titulo: 'Cookies e dados guardados no aparelho',
      paragrafos: [
        'Não usamos cookies de anúncios nem de análise de visitas. O site só guarda no seu navegador o que precisa para funcionar: sua sessão, o carrinho e os favoritos de quem ainda não tem conta.',
      ],
    },
    {
      titulo: 'Mudanças nesta política',
      paragrafos: [
        'Se esta política mudar, a nova versão fica nesta página com a data da atualização.',
      ],
    },
  ],
}

/** Conteúdo em HTML simples para as páginas pré-geradas (SEO) */
export function htmlPolitica(p: Politica, esc: (t: string) => string): string {
  const partes = [`<h1>${esc(p.titulo)}</h1>`, `<p>${esc(p.introducao)}</p>`]
  for (const s of p.secoes) {
    partes.push(`<h2>${esc(s.titulo)}</h2>`)
    for (const t of s.paragrafos ?? []) partes.push(`<p>${esc(t)}</p>`)
    if (s.itens?.length)
      partes.push(`<ul>${s.itens.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`)
    if (s.passos?.length)
      partes.push(`<ol>${s.passos.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`)
  }
  partes.push(`<p>Última atualização: ${esc(p.atualizadaEm)}.</p>`)
  return partes.join('\n')
}
