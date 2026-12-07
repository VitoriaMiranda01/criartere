import { CabecalhoPagina } from '@/components/common/CabecalhoPagina'
import { DicaAjuda } from '@/components/common/DicaAjuda'
import { MeuPerfil } from '@/components/configuracoes/MeuPerfil'
import { UsuariosPermissoes } from '@/components/configuracoes/UsuariosPermissoes'
import { todasEtapas } from '@/store/etapas'
import { CampoSenha } from '@/components/common/CampoSenha'
import { Obrigatorio, Opcional } from '@/components/common/MarcadorCampo'
import React, { useState } from 'react'
import { useCriartere } from '@/store/CriartereContext'
import { supabase } from '@/lib/supabase'
import { PaymentMethod, PeriodoFiltro } from '@/types/criartere'
import { ModalCategorias } from '@/components/financeiro/ModalCategorias'
import { Store, CreditCard, Palette, Shield, Sliders, FolderTree, Plus, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'

export default function Configuracoes() {
  const { state, dispatch } = useCriartere()

  // Dados da loja
  const [nomeLoja, setNomeLoja] = useState(state.config.nome)
  const [emailLoja, setEmailLoja] = useState(state.config.email)
  const [telefoneLoja, setTelefoneLoja] = useState(state.config.telefone)
  const [whatsappLoja, setWhatsappLoja] = useState(state.config.whatsapp)
  const [enderecoLoja, setEnderecoLoja] = useState(state.config.endereco)
  const [instagramLoja, setInstagramLoja] = useState(state.config.instagram)
  const [tiktokLoja, setTiktokLoja] = useState(state.config.tiktok ?? '')
  const [responsavelLoja, setResponsavelLoja] = useState(state.config.responsavel ?? '')
  const [documentoLoja, setDocumentoLoja] = useState(state.config.documento ?? '')
  const [chavePix, setChavePix] = useState(state.config.chavePix)

  // Preferências
  const [incluirAguardando, setIncluirAguardando] = useState(
    state.config.incluirAguardandoNoFaturamento,
  )
  const [periodoPadrao, setPeriodoPadrao] = useState<PeriodoFiltro>(
    state.config.periodoPadraoDashboard,
  )

  // Formas de pagamento
  const [novaForma, setNovaForma] = useState('')
  const [modalCategoriasAberto, setModalCategoriasAberto] = useState(false)

  // Dados de acesso simulado
  const [senhaAtual, setSenhaAtual] = useState('')
  const [novaSenha, setNovaSenha] = useState('')

  const handleSalvarDadosLoja = (e: React.FormEvent) => {
    e.preventDefault()
    if (!nomeLoja.trim()) {
      toast.error('Informe o nome da loja.')
      return
    }
    // Links das redes: só o @ ou o endereço, sem espaços
    if (/\s/.test(instagramLoja.trim()) || /\s/.test(tiktokLoja.trim())) {
      toast.error('Use só o @ ou o link das redes sociais, sem espaços.')
      return
    }
    dispatch({
      type: 'ATUALIZAR_CONFIG',
      payload: {
        nome: nomeLoja,
        email: emailLoja,
        telefone: telefoneLoja,
        whatsapp: whatsappLoja,
        endereco: enderecoLoja,
        instagram: instagramLoja.trim(),
        tiktok: tiktokLoja.trim(),
        responsavel: responsavelLoja.trim(),
        documento: documentoLoja.trim(),
        chavePix: chavePix.trim(),
        incluirAguardandoNoFaturamento: incluirAguardando,
        periodoPadraoDashboard: periodoPadrao,
      },
    })
    toast.success('Configurações da loja atualizadas com sucesso!')
  }

  const handleAdicionarForma = (e: React.FormEvent) => {
    e.preventDefault()
    const f = novaForma.trim() as PaymentMethod
    if (!f) return
    dispatch({ type: 'ADICIONAR_FORMA_PAGAMENTO', payload: f })
    toast.success(`Forma de pagamento "${f}" adicionada!`)
    setNovaForma('')
  }

  const handleRemoverForma = (forma: PaymentMethod) => {
    if (state.formasPagamento.length <= 1) {
      toast.error('O sistema precisa manter pelo menos 1 forma de pagamento.')
      return
    }
    dispatch({ type: 'REMOVER_FORMA_PAGAMENTO', payload: forma })
    toast.success(`Forma de pagamento "${forma}" removida.`)
  }

  const handleAlterarSenha = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!senhaAtual || !novaSenha) {
      toast.error('Preencha a senha atual e a nova senha.')
      return
    }
    if (novaSenha.length < 8) {
      toast.error('A nova senha precisa ter pelo menos 8 caracteres.')
      return
    }
    // Confirma a senha atual antes de trocar
    const { error: erroLogin } = await supabase.auth.signInWithPassword({
      email: state.usuarioAtual.email,
      password: senhaAtual,
    })
    if (erroLogin) {
      toast.error('Senha atual incorreta.')
      return
    }
    const { error } = await supabase.auth.updateUser({ password: novaSenha })
    if (error) {
      toast.error(`Não foi possível alterar a senha: ${error.message}`)
      return
    }
    toast.success('Senha alterada com sucesso!')
    setSenhaAtual('')
    setNovaSenha('')
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <CabecalhoPagina
        titulo="Configurações"
        descricao="Perfil, dados da loja, pagamentos, categorias, usuários e preferências"
        ajuda={
          <DicaAjuda titulo="Configurações" topico="configuracoes" lado="bottom">
            <p>Os dados da loja e a chave Pix aparecem nos orçamentos em PDF.</p>
            <p>Em "Usuários e permissões" você define quem acessa o sistema.</p>
          </DicaAjuda>
        }
      />

      {/* MEU PERFIL */}
      <MeuPerfil />

      {/* SEÇÃO 1: DADOS DA LOJA */}
      <Card className="border-[#DFC3AE]/70 bg-white shadow-xs">
        <CardHeader className="pb-3 border-b border-[#DFC3AE]/40">
          <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
            <Store className="w-4 h-4 text-[#94603D]" />
            Dados Comerciais da Loja
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSalvarDadosLoja} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-1"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  Nome da Loja
                  <Obrigatorio />
                </Label>
                <Input
                  id="configuracoe-campo-1"
                  value={nomeLoja}
                  onChange={(e) => setNomeLoja(e.target.value)}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-2"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  E-mail de Contato
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-2"
                  value={emailLoja}
                  onChange={(e) => setEmailLoja(e.target.value)}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-3"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  Telefone Comercial
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-3"
                  value={telefoneLoja}
                  onChange={(e) => setTelefoneLoja(e.target.value)}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-4"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  WhatsApp Oficial
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-4"
                  value={whatsappLoja}
                  onChange={(e) => setWhatsappLoja(e.target.value)}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-5"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  Endereço da Loja
                  <DicaAjuda>
                    <p>
                      Completo, com bairro, cidade, estado e CEP. Aparece no rodapé da loja, como
                      exige a lei do comércio eletrônico.
                    </p>
                  </DicaAjuda>
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-5"
                  value={enderecoLoja}
                  onChange={(e) => setEnderecoLoja(e.target.value)}
                  placeholder="Rua, número - Bairro, Cidade - UF, CEP"
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoes-responsavel"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  Nome completo ou razão social
                  <DicaAjuda>
                    <p>
                      Identificação de quem vende, mostrada no rodapé da loja (lei do comércio
                      eletrônico). Com CNPJ, use a razão social.
                    </p>
                  </DicaAjuda>
                  <Opcional />
                </Label>
                <Input
                  id="configuracoes-responsavel"
                  value={responsavelLoja}
                  onChange={(e) => setResponsavelLoja(e.target.value)}
                  maxLength={120}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoes-documento"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  CPF ou CNPJ
                  <DicaAjuda>
                    <p>Mostrado no rodapé da loja, junto com o nome. Com CNPJ, use o CNPJ.</p>
                  </DicaAjuda>
                  <Opcional />
                </Label>
                <Input
                  id="configuracoes-documento"
                  value={documentoLoja}
                  onChange={(e) => setDocumentoLoja(e.target.value)}
                  maxLength={20}
                  inputMode="numeric"
                  placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-6"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  Instagram
                  <DicaAjuda>
                    <p>Aparece como ícone no topo e no rodapé da loja. Sem link, o ícone some.</p>
                  </DicaAjuda>
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-6"
                  value={instagramLoja}
                  onChange={(e) => setInstagramLoja(e.target.value)}
                  placeholder="@criartere ou o link do perfil"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-tiktok"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  TikTok
                  <DicaAjuda>
                    <p>Aparece como ícone no topo e no rodapé da loja. Sem link, o ícone some.</p>
                  </DicaAjuda>
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-tiktok"
                  value={tiktokLoja}
                  onChange={(e) => setTiktokLoja(e.target.value)}
                  placeholder="@criartere ou o link do perfil"
                  autoComplete="off"
                  spellCheck={false}
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="configuracoe-campo-7"
                  className="text-xs font-semibold text-[#6B4B36] uppercase tracking-wider"
                >
                  Chave Pix (usada nos orçamentos)
                  <DicaAjuda>
                    <p>Entra automaticamente nas observações de todo orçamento em PDF.</p>
                  </DicaAjuda>
                  <Opcional />
                </Label>
                <Input
                  id="configuracoe-campo-7"
                  value={chavePix}
                  onChange={(e) => setChavePix(e.target.value)}
                  placeholder="E-mail, telefone, CPF/CNPJ ou chave aleatória"
                  className="h-10 text-xs border-[#DFC3AE]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button
                type="submit"
                className="bg-[#A5683F] hover:bg-[#8C5636] text-white text-xs font-semibold h-10 px-5"
              >
                Salvar Alterações
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* SEÇÃO 2: FORMAS DE PAGAMENTO E CATEGORIAS DE DESPESA */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Formas de Pagamento */}
        <Card className="border-[#DFC3AE]/70 bg-white shadow-xs">
          <CardHeader className="pb-3 border-b border-[#DFC3AE]/40">
            <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#94603D]" />
              Formas de Pagamento Aceitas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <form onSubmit={handleAdicionarForma} className="flex gap-2">
              <Input
                placeholder="Ex: Boleto Bancário..."
                value={novaForma}
                onChange={(e) => setNovaForma(e.target.value)}
                className="h-9 text-xs border-[#DFC3AE]"
              />
              <Button
                type="submit"
                size="sm"
                className="bg-[#A5683F] hover:bg-[#8C5636] text-white text-xs h-9 shrink-0 font-semibold"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Adicionar
              </Button>
            </form>

            <div className="space-y-1.5">
              {state.formasPagamento.map((forma) => (
                <div
                  key={forma}
                  className="p-2.5 rounded-lg border border-[#DFC3AE]/50 bg-[#F7F3EA]/30 flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-[#0C1014]">{forma}</span>
                  <Button
                    aria-label="Remover forma de pagamento"
                    size="icon"
                    variant="ghost"
                    onClick={() => handleRemoverForma(forma)}
                    className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Categorias de Despesas */}
        <Card className="border-[#DFC3AE]/70 bg-white shadow-xs">
          <CardHeader className="pb-3 border-b border-[#DFC3AE]/40 flex flex-row items-center justify-between">
            <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-[#94603D]" />
              Categorias de Custos &amp; Despesas
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setModalCategoriasAberto(true)}
              className="h-8 text-xs border-[#DFC3AE] text-[#94603D]"
            >
              Gerenciar
            </Button>
          </CardHeader>
          <CardContent className="p-5">
            <p className="text-xs text-[#6B4B36] mb-3">
              {state.categoriasDespesa.length} categorias cadastradas para classificação financeira:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {state.categoriasDespesa.map((cat) => (
                <Badge
                  key={cat}
                  variant="secondary"
                  className="bg-[#F7F3EA] text-[#6B4B36] border border-[#DFC3AE]/70 text-xs py-1 px-2.5 font-medium"
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SEÇÃO 3: STATUS DOS PEDIDOS (Visualização com Cores) */}
      <Card className="border-[#DFC3AE]/70 bg-white shadow-xs">
        <CardHeader className="pb-3 border-b border-[#DFC3AE]/40">
          <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#94603D]" />
            Status Operacionais da Produção
            <DicaAjuda topico="pedidos">
              <p>
                São as colunas do Kanban de Pedidos. Para criar, renomear, mudar a cor ou excluir,
                use a tela de Pedidos.
              </p>
            </DicaAjuda>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          <p className="text-xs text-[#6B4B36] mb-4">
            Etapas (colunas do Kanban) dos pedidos. Para criar, renomear, mudar a cor, reordenar ou
            excluir, use a tela Pedidos → botão "Gerenciar colunas" ou o menu de cada coluna.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {todasEtapas(state).map((st) => (
              <div
                key={st.chave}
                className="p-3 rounded-xl border border-[#DFC3AE]/60 bg-[#F7F3EA]/30 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: st.cor }}
                  />
                  <span className="font-serif font-bold text-xs text-[#0C1014]">{st.nome}</span>
                </div>
                <p className="text-[11px] text-[#6B4B36] leading-relaxed">
                  {st.fixa
                    ? 'Etapa usada pelo sistema (não pode ser excluída)'
                    : 'Etapa personalizada'}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* USUÁRIOS E PERMISSÕES */}
      <UsuariosPermissoes />

      {/* SEÇÃO 4: DADOS DE ACESSO E PREFERÊNCIAS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dados de acesso */}
        <Card className="border-[#DFC3AE]/70 bg-white shadow-xs">
          <CardHeader className="pb-3 border-b border-[#DFC3AE]/40">
            <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#94603D]" />
              Dados de Acesso
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            <div className="p-3 bg-[#F7F3EA] rounded-xl border border-[#DFC3AE]/60 text-xs space-y-1">
              <p className="font-bold text-[#0C1014]">
                Usuária Atual: {state.usuarioAtual.nome}
                {state.usuarioAtual.papel ? ` (${state.usuarioAtual.papel})` : ''}
              </p>
              <p className="text-[#6B4B36]">E-mail de acesso: {state.usuarioAtual.email}</p>
            </div>

            <form onSubmit={handleAlterarSenha} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="configuracoe-campo-8" className="text-xs text-[#6B4B36]">
                  Senha Atual
                  <Obrigatorio />
                </Label>
                <CampoSenha
                  id="configuracoe-campo-8"
                  value={senhaAtual}
                  onChange={(e) => setSenhaAtual(e.target.value)}
                  placeholder="••••••••"
                  className="h-9 text-xs border-[#DFC3AE]"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="configuracoe-campo-9" className="text-xs text-[#6B4B36]">
                  Nova Senha
                  <Obrigatorio />
                </Label>
                <CampoSenha
                  id="configuracoe-campo-9"
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="••••••••"
                  className="h-9 text-xs border-[#DFC3AE]"
                />
              </div>

              <Button
                type="submit"
                variant="outline"
                className="w-full h-9 text-xs border-[#DFC3AE] text-[#6B4B36]"
              >
                Alterar Senha
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Preferências do Dashboard */}
        <Card className="border-[#DFC3AE]/70 bg-white shadow-xs">
          <CardHeader className="pb-3 border-b border-[#DFC3AE]/40">
            <CardTitle className="font-serif text-base font-bold text-[#0C1014] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#94603D]" />
              Preferências Gerais do Painel
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4 text-xs">
            <div className="space-y-1.5">
              <Label htmlFor="configuracoe-campo-10" className="text-xs text-[#6B4B36]">
                Período Padrão do Dashboard
                <Obrigatorio />
              </Label>
              <Select value={periodoPadrao} onValueChange={(val: any) => setPeriodoPadrao(val)}>
                <SelectTrigger
                  id="configuracoe-campo-10"
                  aria-label="Período padrão do dashboard"
                  className="h-9 text-xs border-[#DFC3AE]"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hoje" className="text-xs">
                    Hoje
                  </SelectItem>
                  <SelectItem value="ultimos_7" className="text-xs">
                    Últimos 7 dias
                  </SelectItem>
                  <SelectItem value="mes_atual" className="text-xs">
                    Mês atual
                  </SelectItem>
                  <SelectItem value="mes_anterior" className="text-xs">
                    Mês anterior
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between p-3 bg-[#F7F3EA]/50 rounded-xl border border-[#DFC3AE]/50">
              <div className="space-y-0.5">
                <span className="font-bold text-[#0C1014] flex items-center gap-1">
                  Faturamento Previsto
                  <DicaAjuda>
                    <p>
                      Ligado: pedidos na etapa "Aguardando pagamento" contam no Faturamento Total do
                      Dashboard e do Financeiro.
                    </p>
                    <p>Desligado: só contam quando saírem dessa etapa.</p>
                  </DicaAjuda>
                </span>
                <span className="text-[11px] text-[#6B4B36]">
                  Incluir pedidos aguardando pagamento no faturamento total
                </span>
              </div>
              <Switch
                aria-label="Incluir pedidos aguardando pagamento no faturamento total"
                checked={incluirAguardando}
                onCheckedChange={setIncluirAguardando}
              />
            </div>

            <div className="pt-2">
              <Button
                onClick={handleSalvarDadosLoja}
                className="w-full bg-[#A5683F] hover:bg-[#8C5636] text-white text-xs h-9 font-semibold"
              >
                Salvar Preferências
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal de categorias */}
      <ModalCategorias
        aberto={modalCategoriasAberto}
        onFechar={() => setModalCategoriasAberto(false)}
      />
    </div>
  )
}
