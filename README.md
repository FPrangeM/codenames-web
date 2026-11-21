# Codenames Web

Jogo multiplayer local de associação de palavras, baseado no clássico **Codenames**.

## Como Jogar

### Requisitos
- Node.js instalado
- Navegador moderno

### Instalação

```bash
pnpm install
```

### Iniciar Servidor

```bash
pnpm start
```

O servidor estará disponível em:
- **Local:** http://localhost:3000
- **Rede local:** http://<SEU_IP>:3000

### Preparação

1. Abra http://localhost:3000 em vários navegadores/abas
2. Cada aba pode representar um jogador diferente
3. Cada jogador escolhe:
   - **Time:** Vermelho, Azul ou Observador
   - **Função:** Spymaster (dá dicas) ou Operativo (adivinha)

### Regras do Jogo

1. **Spymasters** veem a "chave secreta" (cores das palavras)
2. **Operativos** só veem as palavras neutras
3. Spymaster dá uma palavra + número como dica
4. Spymaster pode marcar cartas para discussão; Operativos selecionam e verificam
5. Turno continua até errar ou passar
6. Primeiro a encontrar todas as suas palavras vence

### Sessão e reconexão

- A sessão é vinculada ao apelido informado. Apelidos diferentes no mesmo navegador usam sessões diferentes.
- Ao atualizar a página ou após uma queda breve de conexão, informe o mesmo apelido para reassumir equipe, função e progresso da partida.
- O assento do jogador é preservado por até 2 minutos após a desconexão. Depois desse período, ele é liberado.

### Regras de turno e dica

- A dica enviada pelo Spymaster é pública: todos os jogadores e observadores veem palavra, número e autor.
- Apenas o Spymaster do time ativo pode enviar uma dica, e somente se não houver dica ativa.
- Antes da dica, o Spymaster do time ativo pode marcar cartas; a marcação aparece para o próprio time como alvo numerado.
- Após a dica, somente os Operativos do time ativo podem selecionar, verificar cartas ou passar a vez.
- O servidor valida essas restrições; controles fora do turno aparecem desabilitados com uma mensagem de espera.

### Leitura visual do tabuleiro

- A tela destaca a equipe e a função do jogador local durante a partida.
- Cartas marcadas pelo Spymaster recebem um alvo numerado e uma borda na cor do time, sem substituir a cor secreta da carta.
- Cartas reveladas ficam visualmente inativas e recebem um indicador de confirmação. A última carta verificada recebe destaque temporário.

### Distribuição (25 cartas)
- Time que começa: **9 palavras**
- Outro time: **8 palavras**
- Civis: **7 palavras**
- Assassina: **1 palavra** (derrota imediata)

## Tecnologias

- Node.js + Express
- Socket.IO (WebSocket)
- Vanilla JavaScript
- HTML5 + CSS3

## Estrutura do Projeto

```
/project-root
├── package.json
├── server.js          # Servidor Node + Socket.IO
└── public/
    ├── index.html     # Interface HTML
    ├── client.js      # Lógica do cliente
    └── style.css      # Estilos CSS
```
