# Relatório parcial · Fase 2

## Lote 1

Criados docs/CURRICULUM.md, CONTENT_SCHEMA.md, CONTENT_GUIDELINES.md, CONTENT_PROGRESS.md, PHASE_2_REPORT.md, a1.png, src/content/{schema.ts,load.ts,Study.tsx}, scripts/{matrix,check}.mjs, public/content/manifest.json e os seis JSON a1-u01-* em public/content/a1. Alterados package.json, lockfile, src/main.tsx, src/style.css e test.mjs.

A matriz prevê seis níveis. Um conjunto de cinco aulas disponível no A1. Contagens em CONTENT_PROGRESS.md. Foram aprovados auditoria, compilação, tipos, lint e teste do Chrome em subpasta e offline com navegação nas cinco larguras. A primeira aula foi percorrida até o resultado, depois foi conferida a primeira questão da prova de unidade e a aula extra. A captura a1.png registra a largura 320. Revisão por amostragem de sons, horários, formas de cortesia e perguntas de origem. Não houve certificação externa.

A versão antiga usava posições de array e apenas uma aula. A aula extra foi mantida separada para não atribuir notas antigas a atividades novas. Roteiros bilíngues de aula não são contados como textos do catálogo independente. Avaliações internas não certificam proficiência. As metas dos bancos independentes, a revisão editorial ampla e os demais níveis continuam pendentes.

## Lote 2

Criados seis arquivos a1-u02-* em public/content/a1. Atualizados o índice, vocabulário da primeira unidade, src/main.tsx, src/content/Study.tsx, test.mjs e documentação. Acréscimos detalhados em CONTENT_PROGRESS.md. Verificação manual de mudança de sujeito, ordem de perguntas, negativa e contrações. A palavra sure aparece como concordância e como certeza. Fichas são contadas por aplicação, não por grafia única.

Auditoria, tipos, lint, build e teste offline aprovados. A automação abriu a aula de contrações, consultou vocabulário e cartão e percorreu as sete competências da prova da segunda unidade. O uso de respostas esperadas no teste confirma o cálculo e o fluxo de tela, sem atestar domínio por uma pessoa. A avaliação de escrita e fala é declarada pelo estudante.

## Lote 3

Criados public/content/translations.json, 25 arquivos a1-text-* e src/content/Translate.tsx. Atualizados src/main.tsx, src/style.css, src/content/schema.ts, scripts/check.mjs, test.mjs e README.md. O catálogo pesquisa o índice e só abre o arquivo do texto selecionado. O cache offline inclui todo o lote no build. Para volumes grandes será necessário particionar o cache.

Correções de extensão em cinco textos e de uma tradução ambígua de closed. Foram aprovados build, tipos, lint, auditoria e testes offline com alternativas nos dois sentidos. No teste de The Blue Scarf, omitir a negativa do primeiro trecho preservou apenas os 50 pontos do segundo. A comparação ainda é por variantes inteiras normalizadas. Não há reconhecimento semântico geral. O validador detecta duplicatas exatas, não semelhanças de estilo. O esquema para redações existe, mas o banco próprio ainda não foi produzido ou auditado. A Fase 2 segue em andamento.

## Lotes 4 a 16 · A1

As unidades 3 a 15 foram importadas em ordem. O nível totaliza 75 aulas, 1.125 questões principais com explicações e 893 fichas com cartões, correspondentes a 815 grafias distintas. Os materiais da aula incluem 75 leituras, 75 diálogos, 75 roteiros de escuta, 75 propostas de fala e 75 textos bilíngues. Os bancos independentes não incluem esses materiais nem os exemplos antigos.

O catálogo independente A1 contém 100 traduções (25 muito curtas, 30 curtas, 25 médias e 20 longas). As referências permitem variantes cadastradas nos dois sentidos. Os outros bancos contêm 60 propostas de escrita com modelo, 20 conversas, 50 leituras, 120 atividades de escuta e 80 de fala. Foram publicadas 15 atividades de pronúncia e 18 oficinas em oito áreas. Os 75 testes de aula e 15 de unidade contêm sete questões cada. A avaliação interna do nível tem 14 questões novas, com os pesos do A1 distribuídos entre duas questões por competência.

A aplicação usa os JSON em public/content, os índices por banco e o dicionário derivado das fichas. Componentes novos em src/content atendem a leitura, conversação, escrita, prática oral, pronúncia, dicionário e oficinas. Os scripts de importação operam sobre material autoral, sem geração de aulas no navegador. O service worker baixa grupos de arquivos para limitar a concorrência. A distribuição de pacotes por nível deverá ser reavaliada à medida que o acervo crescer.

Revisão por amostragem de uso dos artigos, concordância, grafias, perguntas, datas, quantidades, referências e alternativas. A checagem de grafias identifica usos repetidos e permite medir a cobertura conservadora do vocabulário. Revisão dos gabaritos de inferência, apoios ao diálogo e análises das redações. A validação interna não equivale a uma revisão externa de todos os textos, nem a uma certificação de proficiência. O áudio depende das vozes locais do aparelho e a fala é autoavaliada.

## A2 · Marco da unidade 15

As 15 unidades curriculares do A2 estão disponíveis. As unidades 7 a 15 acrescentam 45 aulas, 675 exercícios, 450 fichas e 54 avaliações de aula e unidade. A prova do nível tem 14 questões, com duas por competência. A parte de escrita e fala tem autoavaliação.

O comando `node scripts/check-course.mjs a2` verifica as aulas e provas separadamente das metas de acervo. O teste em Chrome percorreu as 150 aulas de A1 e A2, as duas provas de nível e a opção de nova tentativa, com o navegador offline. O teste de interface não substitui a revisão pedagógica.

A auditoria integral do A2 continua pendente. Há 760 fichas com 663 grafias distintas de 1.200, 49 textos de tradução de 150 e 30 diálogos de 30. Ainda faltam os bancos independentes de escrita, leitura, escuta e fala, as oficinas e o material específico de pronúncia. Concluir e revisar esses itens antes de iniciar B1.

## B1 · Unidade 20

As 20 unidades, 100 aulas, 1.500 exercícios e 121 avaliações passaram em `node scripts/check-course.mjs b1`. O teste no Chrome offline percorreu as 250 aulas publicadas, as provas de nível de A1 a B1 e a opção de tentar novamente. A prova B1 possui 14 questões, incluindo autoavaliação de escrita e fala.

A publicação da trilha curricular de B1 a C2 foi priorizada pelo pedido de continuação. A auditoria integral de B1 ainda acusa 854 grafias distintas de 1.800, com 1.000 fichas. Há 6 traduções independentes de 200. Os demais bancos B1 e as pendências A2 permanecem em aberto. Não considerar o acervo completo enquanto as auditorias de nível estiverem pendentes.
