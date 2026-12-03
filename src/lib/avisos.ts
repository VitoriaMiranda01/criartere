/* Frases da barra de avisos.
   A barra já coloca um separador (✦) entre as frases. Quem digitar vários avisos
   numa frase só, separados por "•" (ou ·, ●, ✦, |), ganha uma frase para cada parte. */
const SEPARADORES = /\s*[•·●✦|]\s*/

export function separarFrases(frases: string[]): string[] {
  return frases
    .flatMap((f) => f.split(SEPARADORES))
    .map((f) => f.trim())
    .filter(Boolean)
}
