# English App · Fase 2 em andamento

PWA em português para praticar inglês. A restrição de custo obrigatório de **R$ 0** vale nas seis fases. Todo o estudo e a correção ocorrem no navegador. Mantenha os dados no aparelho, os conteúdos em JSON e os recursos no pacote estático. Não adicione VPS, backend permanente, bancos externos, autenticação remota, IA, dependências de CDN, serviços pagos, domínio próprio obrigatório ou publicação em lojas.

## Executar

Use Node 22.23 ou compatível e npm. Na raiz, execute `npm ci` e `npm run dev`. O modo de desenvolvimento não instala o service worker.

Para verificar a versão final, execute `npm run typecheck`, `npm run lint`, `npm run build` e `npm test`. O teste usa Chrome instalado e abre um servidor temporário em 127.0.0.1 na porta 4181. Para experimentar manualmente, execute `npx vite preview` após o build e abra a URL local. Não abra index.html por file://.

## Publicar e instalar

Em um repositório público dedicado no GitHub, coloque apenas o conteúdo de dist/ na raiz da branch gh-pages e selecione essa branch e a raiz em Settings → Pages. O ZIP contém os mesmos arquivos e precisa ser extraído. A aplicação usa caminhos relativos e rotas com #, inclusive em subpastas. Use a URL HTTPS fornecida, sem domínio próprio. Nada é publicado pelo comando de build.

No Android, abra no Chrome e use o menu de instalação ou de adicionar à tela inicial. No iPhone, abra no Safari e use Compartilhar → Adicionar à Tela de Início. Abra o app instalado com internet e aguarde “Disponível offline” no Perfil. Feche e reabra em modo avião para conferir. Para atualizar, abra com internet e feche todas as abas do app antes de reabrir.

## Progresso e privacidade

O IndexedDB guarda o progresso e os rascunhos. LocalStorage guarda o tema e protege a última alteração até a gravação terminar. Use uma aba por vez. Não há sincronização. Navegadores podem apagar dados e cache. A instalação e o navegador podem usar armazenamentos distintos.

Em Perfil → Dados e backups, exporte o JSON antes de mudar de aparelho, instalação ou endereço. O arquivo contém anotações e textos em claro. Guarde em local privado. Importar um backup compatível substitui os dados após confirmação. A gravação opcional de voz é temporária e não integra o backup.

## Conteúdo da Fase 2

Veja [progresso real](docs/CONTENT_PROGRESS.md), [matriz](docs/CURRICULUM.md), [contratos](docs/CONTENT_SCHEMA.md), [orientações](docs/CONTENT_GUIDELINES.md) e [relatório](docs/PHASE_2_REPORT.md). Use npm run content para validar os lotes publicados. A auditoria também roda antes do build. A aba Curso distingue unidades acessíveis das planejadas. A aula da versão inicial fica no fim da trilha como atividade extra.

Para abrir o build local no Linux, execute `python3 -m http.server 5173 --bind 127.0.0.1 --directory dist` e abra http://127.0.0.1:5173/. Se o servidor já estiver rodando, apenas abra o endereço. Ao atualizar uma instalação com cache, abra com rede, feche todas as janelas desse app e reabra no mesmo endereço.

## Estrutura

- public/content/ guarda os índices, aulas, avaliações e traduções. src/content/ contém contratos, carregador, telas de estudo e editor.
- scripts/ contém a auditoria e o gerador do índice curricular.

- public/demo.json contém uma aula A1, três exercícios, dois textos, cinco cartões e exemplos dos laboratórios.
- public/ contém manifesto, ícones, Lex e licenças das fontes.
- src/main.tsx reúne as rotas, telas e interações. src/style.css define temas e layouts.
- src/AudioLab.tsx usa somente vozes locais disponíveis e gravação opcional. Não há reconhecimento de fala.
- src/store.ts gerencia dados e backups.
- offline.mjs gera dist/sw.js após o Vite compilar os arquivos.
- test.mjs confere a versão em subpasta no Chrome, sem rede após o primeiro acesso. docs/ contém capturas.

## Próximas fases

1. A base atual inclui cinco abas, telas demonstrativas e suporte antecipado a backups e offline. O mapa de 70 telas é uma meta. Boas-vindas ficam no Perfil. Nivelamento, onboarding completo e parte das animações e componentes ainda estão pendentes.
2. Separar níveis, unidades e aulas em JSON com identificadores estáveis. Migrar as chaves de questões por índice e preservar os backups v1 antes de ampliar o catálogo. A meta é chegar a seis níveis, 120 unidades e 600 aulas revisadas. Conferir o tamanho do cache antes de distribuir novos pacotes.
3. Ampliar correções locais e laboratórios. Hoje a tradução calcula a fração de trechos idênticos após normalização. A redação permite comparação com modelo, sem avaliação automática.
4. Expandir revisão, recompensas e loja virtual. A pontuação atual considera as aulas concluídas.
5. Evoluir migração, persistência e recuperação offline. Testar limites de armazenamento e atualizações entre versões.
6. Auditar acessibilidade, validar instalação, áudio e microfone em Android e iOS reais, otimizar e publicar gratuitamente.
