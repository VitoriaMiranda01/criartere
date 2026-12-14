/* Página de política (trocas ou privacidade). O contato e a identificação de quem vende
   vêm de Configurações, para ficarem sempre iguais aos do rodapé. */
import { FaWhatsapp } from 'react-icons/fa'
import { useSeo } from '@/lib/seo'
import { numeroWhatsApp } from '@/loja/api'
import { useLoja } from '@/loja/LojaContext'
import type { Politica } from '@/loja/politicas'

export default function PaginaPolitica({ politica }: { politica: Politica }) {
  useSeo({
    titulo: politica.titulo,
    descricao: politica.descricao,
    caminho: politica.caminho,
    indexar: true,
  })
  const { contato } = useLoja()
  const whatsapp = numeroWhatsApp(contato?.whatsapp ?? '')
  const email = contato?.email.trim() ?? ''
  const documento = contato?.documento.trim() ?? ''
  const identificacao = [
    contato?.responsavel.trim(),
    documento && `${documento.replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF'} ${documento}`,
    contato?.endereco.trim(),
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <article className="max-w-2xl mx-auto bg-white rounded-2xl border border-[#DFC3AE]/60 p-5 sm:p-8 space-y-6 text-[#3a2c22]">
      <header className="space-y-3">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#0C1014]">
          {politica.titulo}
        </h1>
        <p className="text-[15px] leading-relaxed">{politica.introducao}</p>
      </header>

      {politica.secoes.map((s) => (
        <section key={s.titulo} className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#0C1014]">{s.titulo}</h2>
          {s.paragrafos?.map((t) => (
            <p key={t} className="text-sm leading-relaxed">
              {t}
            </p>
          ))}
          {s.itens && (
            <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
              {s.itens.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          {s.passos && (
            <ol className="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed">
              {s.passos.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          )}
        </section>
      ))}

      {(identificacao || email || whatsapp) && (
        <section className="space-y-2 border-t border-[#DFC3AE]/60 pt-5">
          <h2 className="font-serif text-xl font-semibold text-[#0C1014]">Contato</h2>
          {identificacao && (
            <p className="text-sm leading-relaxed">Criartere, de {identificacao}.</p>
          )}
          <div className="flex flex-wrap gap-2 pt-1">
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#25D366] hover:bg-[#1FB457] text-sm font-semibold text-[#0C1014]"
              >
                <FaWhatsapp className="w-4 h-4" aria-hidden="true" /> WhatsApp
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center h-10 px-4 rounded-lg border border-[#DFC3AE] text-sm font-semibold text-[#6B4B36] hover:text-[#0C1014] [overflow-wrap:anywhere]"
              >
                {email}
              </a>
            )}
          </div>
        </section>
      )}

      <p className="text-xs text-[#6B4B36]">Última atualização: {politica.atualizadaEm}.</p>
    </article>
  )
}
