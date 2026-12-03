/* Fecha o teclado do celular quando ele não é mais necessário.
 * No iPhone (principalmente com o site instalado como app) o teclado podia ficar
 * aberto depois do login ou ao tocar fora do campo. Aqui ele fecha:
 *  - ao tocar (não arrastar) fora de um campo de digitação;
 *  - ao enviar um formulário;
 *  - ao trocar de tela. */
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SELETOR_EDITAVEL =
  'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]):not([type=color]):not([type=file]), textarea, select, [contenteditable=""], [contenteditable="true"]'

// Listas de seleção com busca (ex.: escolher cliente): o campo e a lista andam juntos
const SELETOR_GRUPO = '[cmdk-root], [data-radix-popper-content-wrapper]'

const editavel = (el: Element | null): el is HTMLElement =>
  !!el && el instanceof HTMLElement && el.matches(SELETOR_EDITAVEL)

function fecharTeclado() {
  const ativo = document.activeElement
  if (editavel(ativo)) ativo.blur()
}

export function FecharTeclado() {
  const { pathname } = useLocation()

  // Trocou de tela: nenhum campo da tela anterior deve segurar o teclado
  useEffect(() => {
    fecharTeclado()
  }, [pathname])

  useEffect(() => {
    let inicio: { x: number; y: number } | null = null

    const aoTocar = (e: TouchEvent) => {
      const t = e.touches[0]
      inicio = t ? { x: t.clientX, y: t.clientY } : null
    }

    const aoSoltar = (e: TouchEvent) => {
      const t = e.changedTouches[0]
      if (!inicio || !t) return
      const arrastou = Math.abs(t.clientX - inicio.x) > 10 || Math.abs(t.clientY - inicio.y) > 10
      inicio = null
      if (arrastou) return

      const ativo = document.activeElement
      if (!editavel(ativo)) return
      const alvo = e.target instanceof Element ? e.target : null
      if (!alvo) return
      // Tocou num campo ou no nome dele: o teclado continua
      if (alvo.closest(SELETOR_EDITAVEL) || alvo.closest('label')) return
      // Tocou na lista ligada ao campo de busca (combobox): deixa a lista funcionar
      const grupo = ativo.closest(SELETOR_GRUPO)
      if (grupo && grupo.contains(alvo)) return
      ativo.blur()
    }

    const aoEnviar = () => fecharTeclado()

    document.addEventListener('touchstart', aoTocar, { passive: true })
    document.addEventListener('touchend', aoSoltar, { passive: true })
    document.addEventListener('submit', aoEnviar, true)
    return () => {
      document.removeEventListener('touchstart', aoTocar)
      document.removeEventListener('touchend', aoSoltar)
      document.removeEventListener('submit', aoEnviar, true)
    }
  }, [])

  return null
}
