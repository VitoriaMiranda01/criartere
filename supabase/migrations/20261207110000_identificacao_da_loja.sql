-- Identificação do vendedor na loja (Decreto 7.962/2013, art. 2º): nome empresarial ou
-- nome completo, CNPJ ou CPF, endereço físico e e-mail, mostrados no rodapé.
-- Informados pela dona em Configurações. Migração aditiva: pode ser aplicada antes do site.
alter table public.loja_config
  add column if not exists responsavel text not null default ''
    check (char_length(responsavel) <= 120),
  add column if not exists documento text not null default ''
    check (char_length(documento) <= 20);

-- A vitrine pública passa a devolver também a identificação, o e-mail e o endereço
drop function if exists public.vitrine_contato();
create function public.vitrine_contato()
returns table (
  nome text, whatsapp text, instagram text, tiktok text,
  email text, endereco text, responsavel text, documento text
)
language sql stable security definer
set search_path = ''
as $$
  select c.nome, c.whatsapp, c.instagram, c.tiktok,
         c.email, c.endereco, c.responsavel, c.documento
    from public.loja_config c where c.id = 1;
$$;
revoke all on function public.vitrine_contato() from public;
grant execute on function public.vitrine_contato() to anon, authenticated;
