-- Simulador LoRa (RF-14, DEC-02): o gateway da Defesa Civil recebe mensagens curtas e as
-- executa por estas RPCs. Só a Defesa Civil chama; tudo que entra por aqui é `simulado`
-- (nunca afirmar integração física) e dispensa foto (a foto não passa pelo LoRa).
--   NOVO;ALOJ;endereço;83P   -> lora_novo
--   NEC;L12;ARROZ 15KG;URG   -> lora_necessidade
--   TAREFA;L12;LIMPEZA;10P;SAB 9H -> lora_tarefa
--   OK;L12;ARROZ             -> lora_ok (pedido atendido: registra a entrada que falta)

alter table public.locais add column codigo_lora text;
create unique index locais_codigo_lora on public.locais (codigo_lora) where codigo_lora is not null;
create sequence public.lora_seq;

create function private.local_do_codigo_lora(p_codigo text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select l.id from public.locais l
   where l.codigo_lora = upper(btrim(p_codigo)) and l.status <> 'removido';
$$;
revoke execute on function private.local_do_codigo_lora(text) from public, anon, authenticated;

create function public.lora_novo(p_tipo text, p_nome text, p_endereco text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_codigo text;
  v_id uuid;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Somente o gateway da Defesa Civil recebe mensagens LoRa.';
  end if;
  if p_tipo is null or p_tipo not in ('ponto_coleta', 'area_recuperacao', 'alojamento') then
    raise exception 'Tipo de local inválido.';
  end if;
  if char_length(btrim(coalesce(p_nome, ''))) not between 3 and 120 then
    raise exception 'O nome do local precisa ter entre 3 e 120 caracteres.';
  end if;
  if nullif(btrim(coalesce(p_endereco, '')), '') is null or char_length(p_endereco) > 240 then
    raise exception 'Informe o endereço (até 240 caracteres).';
  end if;

  v_codigo := 'L' || nextval('public.lora_seq');
  insert into public.locais
    (tipo, nome, endereco, autor_nome, criado_por, origem, codigo_lora)
  values
    (p_tipo, btrim(p_nome), btrim(p_endereco), 'Rádio LoRa (simulado)',
     (select auth.uid()), 'simulado', v_codigo)
  returning id into v_id;
  perform private.registrar_auditoria('lora_novo', 'locais', v_id);
  return v_codigo;
end;
$$;

create function public.lora_necessidade(
  p_codigo text, p_item text, p_meta integer, p_urgente boolean default false
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local uuid;
  v_id uuid;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Somente o gateway da Defesa Civil recebe mensagens LoRa.';
  end if;
  v_local := private.local_do_codigo_lora(p_codigo);
  if v_local is null then
    raise exception 'Código de local desconhecido: %.', p_codigo;
  end if;
  -- validade padrão de 24 h (hipótese da Q6)
  v_id := public.criar_necessidade(
    v_local, p_item, 'geral', p_meta, now() + interval '24 hours', coalesce(p_urgente, false));
  update public.necessidades set origem = 'simulado' where id = v_id;
  return v_id;
end;
$$;

create function public.lora_tarefa(
  p_codigo text, p_titulo text, p_vagas integer, p_inicio timestamptz
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local uuid;
  v_id uuid;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Somente o gateway da Defesa Civil recebe mensagens LoRa.';
  end if;
  v_local := private.local_do_codigo_lora(p_codigo);
  if v_local is null then
    raise exception 'Código de local desconhecido: %.', p_codigo;
  end if;
  v_id := public.criar_tarefa(v_local, p_titulo, p_vagas, p_inicio, p_inicio + interval '3 hours');
  update public.tarefas set origem = 'simulado' where id = v_id;
  return v_id;
end;
$$;

create function public.lora_ok(p_codigo text, p_item text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_local uuid;
  v_nec public.necessidades;
  v_saldo integer;
  v_av uuid;
begin
  if not private.eh_defesa_civil() then
    raise exception 'Somente o gateway da Defesa Civil recebe mensagens LoRa.';
  end if;
  v_local := private.local_do_codigo_lora(p_codigo);
  if v_local is null then
    raise exception 'Código de local desconhecido: %.', p_codigo;
  end if;
  select * into v_nec from public.necessidades n
   where n.local_id = v_local and n.status = 'ativa' and n.categoria = 'geral'
     and lower(n.item) like lower(btrim(p_item)) || '%'
   order by n.criado_em desc limit 1 for update;
  if v_nec.id is null then
    raise exception 'Nenhum pedido aberto de "%" nesse local.', p_item;
  end if;
  v_saldo := v_nec.meta - v_nec.reservado - v_nec.entregue;
  if v_saldo <= 0 then
    return 0;  -- já atendido: repetir a mensagem não altera nada
  end if;
  v_av := public.registrar_entrada_avulsa(v_nec.id, v_saldo, 'OK pelo rádio LoRa (simulado)');
  perform public.confirmar_avulsas(array[v_av]);
  return v_saldo;
end;
$$;

revoke execute on function
  public.lora_novo(text, text, text),
  public.lora_necessidade(text, text, integer, boolean),
  public.lora_tarefa(text, text, integer, timestamptz),
  public.lora_ok(text, text)
  from public, anon;
grant execute on function
  public.lora_novo(text, text, text),
  public.lora_necessidade(text, text, integer, boolean),
  public.lora_tarefa(text, text, integer, timestamptz),
  public.lora_ok(text, text)
  to authenticated;
