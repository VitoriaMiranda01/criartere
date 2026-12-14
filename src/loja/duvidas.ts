/* Perguntas frequentes da loja (respostas passadas pela dona da Criartere).
   Usadas pela página /duvidas e pelo SEO (dados estruturados FAQPage). */
export interface Duvida {
  pergunta: string
  resposta: string
}

export const DUVIDAS: Duvida[] = [
  {
    pergunta: 'Vocês fazem peças personalizadas?',
    resposta:
      'Sim! Personalizamos com nomes, logos, fontes, cores e medidas do seu jeito, tanto nos itens em impressão 3D quanto na papelaria.',
  },
  {
    pergunta: 'O que preciso enviar para personalizar?',
    resposta:
      'As medidas e o que você quer personalizar: logo, nomes, fontes, cores e referências. Com isso montamos o projeto e enviamos para a sua aprovação antes de começar a produção.',
  },
  {
    pergunta: 'Qual é o prazo de produção?',
    resposta:
      'Em média 7 dias, para itens em 3D e de papelaria, depois da aprovação do projeto. O prazo do seu pedido é confirmado no orçamento.',
  },
  {
    pergunta: 'Quanto custa?',
    resposta:
      'Os preços estão em cada produto da loja. Quando aparece "a partir de", o valor muda conforme o tamanho, a quantidade ou a personalização, e o valor final vem no orçamento.',
  },
  {
    pergunta: 'Tem quantidade mínima?',
    resposta: 'Não. Você pode pedir a partir de 1 unidade.',
  },
  {
    pergunta: 'Quais são as formas de pagamento?',
    resposta: 'Pix, cartão de débito, cartão de crédito e dinheiro.',
  },
  {
    pergunta: 'Preciso pagar tudo antes?',
    resposta:
      'Não. Pedimos um sinal de 50% para começar o projeto, e o restante é pago na entrega.',
  },
  {
    pergunta: 'Vocês enviam para a minha cidade?',
    resposta: 'Sim! Enviamos para todo o Brasil pelos Correios, através do Melhor Envio.',
  },
  {
    pergunta: 'Como é calculado o frete?',
    resposta:
      'O frete depende da sua região. Ele é calculado no momento do pedido e informado antes de você confirmar.',
  },
  {
    pergunta: 'Como faço meu pedido?',
    resposta:
      'Adicione os produtos ao carrinho e toque em "Finalizar pedido". Depois a gente conversa pelo WhatsApp para combinar os detalhes, o frete e o sinal. Se preferir, chame direto no WhatsApp.',
  },
  {
    pergunta: 'Posso desistir de um produto personalizado?',
    resposta:
      'Como cada peça personalizada é feita sob medida, a partir de um projeto que você aprova, não aceitamos devolução por simples desistência depois de produzida e entregue corretamente. Se você cancelar antes de aprovar o projeto, devolvemos o sinal inteiro.',
  },
  {
    pergunta: 'E se o produto chegar com defeito?',
    resposta:
      'Fale com a gente pelo WhatsApp. Se for defeito ou falha nossa, você escolhe: refazemos a peça sem custo ou devolvemos o valor pago. Somos muito cuidadosos com a qualidade e com a embalagem de cada pedido.',
  },
]

/** Dados estruturados para o Google mostrar as perguntas nos resultados (FAQPage). */
export function jsonLdDuvidas() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'pt-BR',
    mainEntity: DUVIDAS.map((d) => ({
      '@type': 'Question',
      name: d.pergunta,
      acceptedAnswer: { '@type': 'Answer', text: d.resposta },
    })),
  }
}
