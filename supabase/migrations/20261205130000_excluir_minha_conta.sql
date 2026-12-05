-- Excluir a própria conta da loja (LGPD).
-- Apaga o acesso (auth.users). Pelas chaves estrangeiras já existentes, isso também apaga:
--   perfil, favoritos, carrinho e avaliações (on delete cascade).
-- Pedidos/orçamentos ficam registrados para a loja (obrigação fiscal/comercial), apenas
-- desligados da conta (on delete set null). O cadastro de cliente só é apagado se nunca
-- teve pedido nem orçamento; caso contrário fica, desligado da conta.
-- A foto de perfil (storage "avatares") é apagada pelo navegador antes de chamar esta função.
-- Contas da equipe (admin/desenvolvedor) não se excluem por aqui.

create or replace function public.excluir_minha_conta()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_papel text;
  v_cliente uuid;
begin
  if v_uid is null then
    raise exception 'Entre na sua conta para excluí-la.';
  end if;

  select papel into v_papel from public.perfis where user_id = v_uid;
  if v_papel in ('admin', 'desenvolvedor') then
    raise exception 'Contas da equipe não podem ser excluídas pela loja.';
  end if;

  select id into v_cliente from public.clientes where user_id = v_uid;
  if v_cliente is not null
     and not exists (select 1 from public.pedidos where cliente_id = v_cliente)
     and not exists (select 1 from public.orcamentos where cliente_id = v_cliente) then
    delete from public.clientes where id = v_cliente;
  end if;

  delete from auth.users where id = v_uid;
end;
$$;

revoke all on function public.excluir_minha_conta() from public, anon;
grant execute on function public.excluir_minha_conta() to authenticated;
