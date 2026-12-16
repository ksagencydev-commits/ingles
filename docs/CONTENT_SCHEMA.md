# Contratos v1

A fonte dos contratos é src/content/schema.ts. O Zod fornece os tipos TypeScript e valida na compilação, sem entrar no pacote do cliente. O campo version pertence a cada registro. IDs publicados não mudam ao reordenar o material. Os IDs de unidades seguem o código da matriz. Os demais usam nomes estáveis ou identificadores opacos persistidos no JSON.

O manifest contém os níveis e as unidades. topics são tópicos planejados. lessons contém apenas IDs de aulas publicadas. O arquivo public/content/<nível em minúsculas>/<id>.json contém uma aula ou uma avaliação de unidade. IDs de avaliação terminam em -exam. Cada aula reúne seções, exemplos, fichas, cartões que apontam para fichas e exemplos, exercícios, materiais bilíngues e avaliação. A referência ao pré-requisito não bloqueia acesso.

Os campos de progresso usam os prefixos draft:, result:, at:, done: e seen: seguidos por ID. Aulas anteriores continuam no espaço de chaves original. As entradas são strings para manter compatibilidade com o backup v1.

As avaliações distinguem auto (comparação local) de self (autoavaliação). As duas contribuem para o percentual interno. A prática registra a tentativa mais recente. O modo completo do auditor falha enquanto faltarem aulas.

O arquivo translations.json lista os metadados para busca, incluindo contagens EN e PT. Cada a1-text-* contém parágrafos subdivididos em unidades bilíngues com alternativas PT em alternatives e EN em english. Os pesos somam 100. Negação, números e grupos de equivalência são anotações para a fase seguinte. O editor compara variantes completas e não atribui pontuação só por palavras-chave.

## Índices e validação por nível

Os bancos writing, reading, conversation, listening e speaking adotam um índice com id, level e title. Os dados ficam no subdiretório do nível. O índice vocabulary.json é derivado das aulas por npm run content. Mantém os termos de busca e as chaves da aula e da ficha. A definição e os exemplos são lidos quando o usuário abre o item. Uma revisão em outro contexto pode criar uma ficha da mesma grafia. A auditoria de nível também conta grafias distintas.

A prova de nível usa o ID do nível seguido por -exam. Uma competência pode ocupar mais de uma questão. A soma por competência segue a matriz. O resultado combina questões fechadas com critérios assinalados pelo aluno para fala e escrita. O indicador de 80% serve somente para estudo.

Use npm run audit -- a1 para conferir as metas da etapa A1. scripts/import-unit.py recebe número de unidade, arquivo autoral e nível. Aceita 10 a 15 exemplos com fichas. A ordem da matriz é conferida antes da gravação. scripts/add-words.py aceita número da primeira aula no nível, arquivo de termos adicionais e nível. Não altera os IDs publicados. scripts/import-texts.py recebe tamanho, arquivo autoral e nível. Os arquivos finais em public/content são a fonte de verdade após revisão.
