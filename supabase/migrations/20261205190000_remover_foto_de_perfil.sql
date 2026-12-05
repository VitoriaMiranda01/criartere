-- Fotos de perfil deixam de ser usadas (economia de espaço): o painel e a loja mostram
-- as iniciais do nome. Aplicar DEPOIS que o site novo estiver no ar (ele já não lê a coluna).
--
-- Os arquivos já enviados ficam no Storage, que não aceita exclusão por SQL: apague pelo
-- painel do Supabase em Storage → avatares → "Empty bucket" e depois "Delete bucket".

-- Salvar o próprio perfil passa a receber só o nome
drop function if exists public.atualizar_meu_perfil(text, text);

create or replace function public.atualizar_meu_perfil(p_nome text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_nome text := nullif(trim(p_nome), '');
begin
  if v_uid is null then raise exception 'É preciso estar logado'; end if;
  if v_nome is null then raise exception 'Informe o seu nome'; end if;
  if length(v_nome) > 80 then raise exception 'O nome pode ter no máximo 80 caracteres'; end if;
  update public.perfis set nome = v_nome where user_id = v_uid;
end;
$$;
revoke all on function public.atualizar_meu_perfil(text) from public, anon;
grant execute on function public.atualizar_meu_perfil(text) to authenticated;

-- Ninguém mais envia fotos de perfil
drop policy if exists "avatar: enviar na propria pasta" on storage.objects;
drop policy if exists "avatar: atualizar na propria pasta" on storage.objects;
drop policy if exists "avatar: apagar na propria pasta" on storage.objects;
drop policy if exists "avatar: listar a propria pasta" on storage.objects;

-- Coluna da foto
alter table public.perfis drop column if exists avatar_url;
