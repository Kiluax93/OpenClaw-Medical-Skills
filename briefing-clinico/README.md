# Briefing clínico
Rascunho para revisão humana. Confira todas as informações no histórico original. A IA pode inventar ou omitir fatos e interpretar negações incorretamente.

## Nesta conversa
O assistente estrutura cada histórico recebido em nove campos e pode entregar uma cópia HTML preenchida. O site não acessa mensagens nem monitora outras conversas. Uma cópia preenchida contém os resumos no código do arquivo, mesmo depois de limpar a tela. Guarde-a somente em ambiente autorizado. Edições na página são temporárias.

## Uso independente
Com Node.js 20+ e Ollama instalados, execute na pasta do app:

    ollama pull qwen2.5:7b
    node briefing.mjs

Mantenha o Ollama em execução e abra http://127.0.0.1:8765 no navegador. Cole um histórico sem identificadores, com até 6.000 caracteres, e escolha Gerar com IA local. O app solicita uma resposta estruturada ao Ollama em 127.0.0.1:11434. O botão Por palavras-chave funciona sem modelo e seleciona até três trechos por seção.

## Exportação pelo assistente
O comando node briefing.mjs caminho-de-saida.html lê pela entrada padrão uma lista JSON de objetos com os campos definidos em index.html. Use um destino fora do repositório. Cada caso fica em uma opção separada.

Este repositório é público. Nunca envie dados de pacientes, cópias preenchidas ou credenciais. Teste somente com dados fictícios.
