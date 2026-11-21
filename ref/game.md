# 🎯 CODENAMES — DOCUMENTO ORGANIZADO DE REGRAS E ESPECIFICAÇÃO WEB

---

# 1️⃣ VISÃO GERAL

**Codenames** é um jogo de associação de palavras para **4 a 8 jogadores** (idealmente 8).

## Estrutura dos Times

- Dois times: **Vermelho** e **Azul**
- Cada time possui:
  - 1 Spymaster (dá as dicas)
  - 2+ Operativos (adivinham as palavras)

## Objetivo

Identificar todas as palavras secretas do seu time antes do adversário.

- Time inicial → 9 palavras
- Outro time → 8 palavras
- Existem 7 palavras Civis (neutras)
- Existe 1 palavra Assassina (derrota imediata)

---

# 2️⃣ COMPONENTES DO JOGO

## 🟦 Grade Principal

- Total de 25 cartas
- Dispostas em grade (5x5 ou 5x6 dependendo da versão)

Distribuição:

- 9 palavras do time que começa
- 8 palavras do outro time
- 7 palavras civis
- 1 palavra assassina

---

## 🔐 Chave Secreta

- Visível apenas pelos Spymasters
- Mostra a cor de cada carta na grade

---

## ⏱ Cronômetro (Opcional)

- 4 minutos por rodada

---

# 3️⃣ CONFIGURAÇÃO INICIAL

1. Dividir jogadores em dois times iguais
2. Escolher um Spymaster por time
3. Sortear qual time começa
4. Time inicial recebe 9 palavras
5. Embaralhar e posicionar as 25 palavras
6. Gerar chave secreta correspondente

---

# 4️⃣ FLUXO DE JOGO (RODADAS)

## Turno de um Time

### 1️⃣ Spymaster dá dica

Formato obrigatório:

```js
Palavra + Número
Exemplo: "Fruta: 3"
```

Regras da dica:

- Deve ser uma única palavra
- Não pode estar na grade
- Deve se relacionar com o número indicado
- Não pode se relacionar com palavras rivais ou assassina
- A dica ativa é exibida para todos: palavra, número e nome do Spymaster que a enviou
- Só o Spymaster do time ativo pode enviar a dica; não é permitido substituí-la enquanto os Operativos não encerrarem o turno

---

### 2️⃣ Operativos discutem

- Spymaster não pode falar
- Time decide quais palavras clicar
- Antes de enviar a dica, o Spymaster pode marcar cartas para discussão; a marcação aparece para seu time com um alvo numerado

---

### 3️⃣ Operativos fazem escolhas

Podem clicar:

- Selecionar uma carta por vez para verificar.
- Confirmar com "Verificar" a carta selecionada.
- Ou pular a vez.

Enquanto uma equipe joga, os controles do outro time ficam ocultos e uma única mensagem contextual explica a espera. Os Spymasters só veem o formulário no início do turno do próprio time.

---

## Resultado de carta Verificada

- Todos os jogadores observam as cartas "Verificadas"

- Palavra do time → conta um ponto para o time e continua jogando
- Palavra rival → conta um ponto para o rival e o turno encerra
- Palavra civil → turno encerra
- Palavra assassina → derrota instantânea

---

# 5️⃣ CONDIÇÕES DE VITÓRIA

- Time acerta todas as suas palavras → vitória
- Time toca na assassina → derrota imediata

---

# 6️⃣ EXEMPLO DE RODADA (SIMULAÇÃO)

## Grade Visível (exemplo)

Cão | Rio | Sol | Mesa | Livro  
Casa | Flor | Céu | Bola | Rei  
Água | Pão | Lua | Gato | Rainha  
Vento | Arco | Fogo | Neve | Ouro  

---

## Distribuição Secreta (exemplo fictício)

Vermelho (9):  
Cão, Sol, Casa, Céu, Rei, Água, Lua, Neve, Ouro  

Azul (8):  
Rio, Mesa, Livro, Flor, Bola, Pão, Gato, Fogo  

Civis (7):  
Arco, Vento, Rainha, etc  

Assassina:  
(Exemplo fictício)

---

## Rodada Vermelho

Spymaster:  
"Animal: 2"

Operativos clicam:

- Selecionam a carta Cão → Verificam → acerto
- Selecionam a carta Casa → Verificam → acerto
- Param (pulam a vez)

Passa vez.

---

## Rodada Azul

Spymaster:  
"Móvel: 3"

Operativos:

- Selecionam a carta Mesa → Verificam → acerto
- Selecionam a carta Lua, desistem e clicam na carta Livro → Verificam → acerto
- Selecionam a carta Lua → Verificam → Assassina

Azul perde imediatamente.  
Vermelho vence.

---

# 7️⃣ ESPECIFICAÇÃO PARA IMPLEMENTAÇÃO WEB

---

## 🌐 Requisitos Gerais

- Multiplayer local (mesma Wi-Fi)
- Sem servidor externo
- Sincronização em tempo real
- Testável abrindo múltiplas abas

---

## 🖥️ Fluxo da Interface

### 1️⃣ Tela Inicial

- Input para apelido (obrigatório)
- Checagem simples de nome único e sessão vinculada ao apelido
- Botão "Entrar no Lobby"

Em refresh ou queda breve de conexão, usar o mesmo apelido reassocia o jogador ao papel, time e partida atuais. O servidor reserva o assento por 2 minutos antes de removê-lo.

---

### 2️⃣ Lobby Multiplayer

Deve exibir:

- Board interativo para seleção de time/função
- Vertical -> Times | Horizontal -> função (neutro não tem função, apenas observa o jogo com a mesma visão dos operadores, observando as marcações de carta de cada time)
  - Time (Vermelho / Azul / Neutro)
  - Papel (Spymaster / Operativo)


Regras:

- Jogo pode ser iniciado com pelo menos uma pessoa em cada função/time
- Máx 8 jogadores
- Host inicia o jogo 
- Só inicia quando todos estiverem "Pronto"

---

### 3️⃣ Início do Jogo

- Sorteio do time inicial
- Geração aleatória das 25 palavras
- Distribuição 9/8/7/1

### Visualização

Spymasters:
- Visualizam chave secreta pelas suas bordas coloridas (o conteudo da carta se colore conforme os operadores "Verificam")
- Visualizam marcações do próprio time como alvo numerado e borda colorida, sem perder a leitura da chave secreta

Operativo:
- Visualiza grade neutra
- Vizualiza as cores reais apenas das cartas Reveladas/Verificadas

Cartas reveladas ficam visualmente inativas, com confirmação, e a última carta verificada recebe destaque temporário para todos.

---

### 4️⃣ Durante o Turno

Exibir em uma barra única de status:

- Turno atual com destaque de cor
- Dica pública (palavra, número e autor) ou "Aguardando" com o Spymaster da vez
- Chip do jogador local com time/função

Spymaster:

- Vê o formulário apenas quando é seu turno e não há dica ativa
- Campo de input (palavra + número) e botão "Dar Dica"

Operativos:

- Veem a carta selecionada e os botões apenas quando há dica ativa no turno do próprio time
- Confirmam com "Verificar" ou pulam a vez
- Sistema revela cor e atualiza contadores

Fora do turno ou do papel ativo, o painel de ação exibe apenas uma mensagem contextual.

Turno encerra:

- Automaticamente ao errar
- Ou manualmente
- Timer opcional de 4 minutos

---

### 5️⃣ Fim de Jogo

- Tela de vitória ou derrota
- Botão "Nova Partida"

---

# 8️⃣ STACK TÉCNICA

- HTML5
- CSS
- JavaScript puro (Vanilla JS)
- Sem frameworks

---

## 📱 Interface

- Responsivo (mobile e desktop)
- Cores
- Animações suaves ao revelar cartas
- Tratamento de erros
- Tratamento de desconexão

---

# 9️⃣ BANCO DE PALAVRAS

- Lista hardcoded com 400+ palavras PT-BR
- Substantivos comuns

Arquivo de cartas:
```
ref/Cards.txt
```

---

# 🔟 REFERÊNCIAS EXTERNAS


Referências de layout:
```
ref/Images/*
```
