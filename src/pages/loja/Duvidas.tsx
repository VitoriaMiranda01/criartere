/* Dúvidas frequentes: lista curta, cada pergunta abre a resposta (detalhes nativos,
   acessíveis por teclado e leitor de tela). */
import { ChevronDown } from 'lucide-react'
import { FaWhatsapp } from 'react-icons/fa'
import { useSeo } from '@/lib/seo'
import { DUVIDAS, jsonLdDuvidas } from '@/loja/duvidas'
import { PAGINA_DUVIDAS } from '@/loja/seo-dados'
import { numeroWhatsApp } from '@/loja/api'
import { useLoja } from '@/loja/LojaContext'

export default function Duvidas() {
  useSeo({
    titulo: PAGINA_DUVIDAS.titulo,
    descricao: PAGINA_DUVIDAS.descricao,
    caminho: PAGINA_DUVIDAS.caminho,
    indexar: true,
    jsonLd: jsonLdDuvidas(),
  })
  const { contato } = useLoja()
  const whatsapp = numeroWhatsApp(contato?.whatsapp ?? '')

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold">{PAGINA_DUVIDAS.titulo}</h1>

      <div className="bg-white rounded-2xl border border-[#DFC3AE]/60 divide-y divide-[#DFC3AE]/50">
        {DUVIDAS.map((d) => (
          <details key={d.pergunta} className="group">
            <summary className="flex items-center justify-between gap-3 px-5 py-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-semibold text-[15px] text-[#0C1014] hover:text-[#8C5636]">
              {d.pergunta}
              <ChevronDown
                className="w-4 h-4 shrink-0 text-[#8C5636] transition-transform group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="px-5 pb-4 -mt-1 text-sm text-[#3a2c22] leading-relaxed">{d.resposta}</p>
          </details>
        ))}
      </div>

      {whatsapp && (
        <div className="text-center space-y-3 pt-2">
          <p className="text-sm text-[#6B4B36]">Não encontrou sua dúvida?</p>
          <a
            href={`https://wa.me/${whatsapp}?text=${encodeURIComponent('Olá! Tenho uma dúvida sobre a Criartere.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#25D366] hover:bg-[#1FB457] text-sm font-semibold text-[#0C1014]"
          >
            <FaWhatsapp className="w-4 h-4" aria-hidden="true" /> Fale com a gente
          </a>
        </div>
      )}
    </div>
  )
}
