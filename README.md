# Bingo Família Lima

Bingo que roda no GitHub Pages, com anúncios de ganhadores em tempo real via Firebase (plano gratuito).

## Regras

- 75 bolas, cartela 5×5 (B 1–15, I 16–30, N 31–45, G 46–60, O 61–75) com o centro livre.
- O jogo termina quando **todas as 75 bolas** saírem.
- Valem **cada linha**, **cada coluna** e a **cartela cheia** (diagonais não valem). Não há limite de prêmios:
  toda linha ou coluna fechada por qualquer jogador é anunciada.
- A conferência é **automática**: a cada bola, a tela de sorteio confere todas as cartelas e anuncia o nome
  do ganhador no telão e no celular dele (os outros jogadores recebem um aviso).
- "Desfazer" uma bola cancela os prêmios ganhos com ela. "Nova rodada" zera bolas e ganhadores; os jogadores mantêm as cartelas.

## Páginas

| Página | Para quem | O que faz |
|---|---|---|
| `index.html` | Organizador | Define o **código do jogo** e leva às outras telas |
| `sorteio.html` | Telão | Globo animado, painel de bolas, QR code, anúncios de ganhadores e conferência manual |
| `cartelas.html` | Organizador | Mostra o **QR code único** do jogo em tela cheia |
| `cartela.html` | Jogador | Abre pelo QR code, pede o nome e mostra a cartela; os números sorteados ficam com borda dourada e o jogador marca tocando |

## Configurar o Firebase (uma vez só, ~5 minutos)

1. Acesse <https://console.firebase.google.com> e clique em **Criar projeto** (pode desativar o Google Analytics).
2. No menu **Criação → Realtime Database**, clique em **Criar banco de dados**, escolha a região (ex.: `us-central1`)
   e comece em **modo bloqueado**.
3. Na aba **Regras** do Realtime Database, cole o conteúdo de [`database.rules.json`](database.rules.json) e publique.
4. Em **Configurações do projeto (engrenagem) → Seus apps**, clique no ícone **Web `</>`**, registre o app
   (sem Hosting) e copie o objeto `firebaseConfig`.
5. Cole esse objeto em [`js/firebase-config.js`](js/firebase-config.js), no lugar de `null`.
   Confira se ele tem a linha `databaseURL`.

> As chaves do `firebaseConfig` não são senhas: elas podem ficar públicas no GitHub. Quem protege os dados são as regras.
> Com as regras deste projeto, quem souber o código do jogo consegue ler e escrever nele, o que basta para um bingo em família.

**Limite do plano gratuito:** 100 celulares conectados ao mesmo tempo, bem acima do necessário para a família.

Sem o Firebase configurado, o bingo funciona em **modo offline**: o jogador marca a cartela à mão e não há anúncios.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub e envie estes arquivos.
2. Em **Settings → Pages**, escolha *Deploy from a branch*, branch `main`, pasta `/ (root)`.
3. Acesse `https://SEU_USUARIO.github.io/NOME_DO_REPO/`.

> Abra a tela de sorteio **pelo site publicado**: o link dentro do QR usa o endereço da página aberta.

## Testar localmente

```
python -m http.server
```
e abra `http://localhost:8000`.
