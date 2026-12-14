# SABER AO

Jogo de cultura geral de Angola desenvolvido por DSKILUSHANG com React Native e Expo. A aplicação usa as perguntas locais de `src/questions.js`, sem depender da API. A interface está disponível em português e francês; as perguntas estão em português.

## Desenvolvimento

Use Node.js 22 e npm. Na raiz do projecto:

```sh
npm ci
npm test
npm run web
```

Para Android, use `npm run android` com um emulador ou dispositivo compatível com Expo SDK 51. Para exportar a versão Web para `dist/`, use `npm run build:web`. O caminho padrão é a raiz do domínio. Para GitHub Pages, use `WEB_BASE_PATH=/saber-ao npm run build:web`.

## Partidas

Uma partida tem 10 perguntas distintas: 2 × 100, 3 × 200, 3 × 300 e 2 × 500 pontos. Máximo: 2 700 pontos. O aproveitamento é calculado pelo número de respostas certas, não pelos pontos. O tempo é de 20 segundos por pergunta e 25 nas duas últimas. Cada ajuda pode ser usada uma vez:

- **50/50:** elimina duas respostas erradas.
- **Público:** simula 100 votos entre as opções visíveis. A maioria pode enganar-se.
- **Amigo:** pausa o relógio até fechar a janela ou escolher uma sugestão.
- **Passar:** troca a pergunta por outra do mesmo nível, fora da partida, e inicia um novo relógio.

Ao acrescentar perguntas, use um `id` único, `difficulty` de 1 a 4, `question`, quatro `options` distintas e `correctAnswer` com o texto exacto de uma opção. Se existir também `correct`, os dois valores devem coincidir. Reserve pelo menos uma pergunta extra por nível para a troca. Execute `npm test` depois de editar a base.

## API opcional

```sh
cd backend
npm ci
npm test
npm start
```

`GET /api/questions?lang=pt` aceita `pt`, `fr`, `kg`, `ln`, `kj` e `umb`. Configure `backend/.env` a partir de `.env.example`. Não coloque a chave Gemini na aplicação. Sem chave ou em caso de erro, o serviço devolve duas perguntas de reserva em português (`X-Question-Source: fallback`); para outras línguas responde com 503. A resposta da API não é o formato da base local e não é importada automaticamente.

O limite local é de 10 pedidos por minuto por IP. Configure as origens Web autorizadas e limites de custos no fornecedor antes de expor o serviço. CORS não é autenticação. Para várias instâncias, configure um limite partilhado e valide a configuração do proxy.

## Android

Consulte [BUILD_TRIGGER.md](BUILD_TRIGGER.md) para a configuração da assinatura e do APK.

## Apresentação e áudio

O ecrã inicial usa ilustrações diferentes para retrato e paisagem em `assets/design`. O logótipo deriva de `asset/icon.png`. As bandeiras usam flag-icons (licença em `assets/design/flag-icons-LICENSE.txt`). A aplicação inclui Montserrat e Ionicons localmente.

Em **Configurações**, a música instrumental é opcional e independente dos efeitos. Após responder, lê a resposta correcta e toca em **Próxima** para continuar. A pausa interrompe o relógio. O **Ranking** guarda as dez melhores pontuações apenas neste dispositivo, sem conta ou sincronização externa.
