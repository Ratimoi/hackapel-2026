# Limitações conhecidas

Lista curta e honesta do que o AjudaAI **não** faz ou ainda não foi validado. Serve para responder à banca sem exagerar. Regra de ouro do que pode ser dito como "funciona": [PITCH.md](PITCH.md).

## O que é protótipo ou simulado

- **Dados:** todos os locais, pedidos e tarefas do ambiente de demonstração são fictícios e aparecem como "Simulado". Nenhum número aqui é estatística de Pelotas.
- **LoRa:** só existe o simulador em `/defesa/lora`. Não há rádio nem gateway testados.
- **Prioridade explicável:** os pesos (urgência 0,40, déficit 0,35, prazo 0,25) são de demonstração, não valores oficiais. Ela só explica a ordem; quem decide é a coordenação.
- **Assistente de IA:** só informa e nunca cria nem altera registros. Se o Gemini ficar indisponível, responde por FAQ ou regras.

## O que não existe ainda

- **Sem internet:** o app não funciona offline. A tela avisa quando a conexão cai e mostra o que já estava carregado; a lista traz a hora dos dados. Reservar e confirmar entrega precisam de conexão. Só a base está pronta (chave de idempotência no banco).
- **Integração com a COINPEL:** não há.
- **Recuperar a senha:** não há tela de "esqueci minha senha"; hoje a troca é feita por quem administra o banco.
- **Reserva sem conta:** a reserva exige conta e login.

## O que ainda não foi validado

- **Defesa Civil:** as regras de publicação, prazo e LoRa seguem hipóteses da equipe (DEC-15), ainda sem confirmação formal.
- **Medição de impacto:** não há dados de uso real nem avaliação de resultado.
- **CPF:** é guardado em texto puro, protegido por schema privado, RLS sem política e leitura auditada. O app confere só os dígitos verificadores, não consulta base oficial.
- **Celular:** a jornada logada a 375 px foi testada em partes, não de ponta a ponta com todos os estados.
- **Carga:** não houve teste com muitos usuários ao mesmo tempo. A disputa de duas conexões pelo mesmo pedido é testada no banco.

## Operação

- **Servidor:** o plano grátis do Render dorme depois de 15 minutos parado, e a primeira visita leva cerca de 50 segundos. Abra o site antes de apresentar.
- **Senhas vazadas:** a proteção do Supabase contra senhas vazadas ainda não está ligada (só no painel).
