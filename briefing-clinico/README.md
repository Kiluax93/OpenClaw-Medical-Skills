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

## PDF no macOS
Abra http://127.0.0.1:8765 com o servidor em execução e selecione um PDF de um único paciente, sem identificadores (25 MB, até 100 páginas). O servidor usa PDFKit e, para páginas com menos de 15 caracteres extraídos, o reconhecimento de texto do Vision. Não grava o PDF. O Ollama recebe o texto localmente.

A linha do tempo preserva o texto dos registros reconhecidos, ordenados pela data do cabeçalho. Use DD/MM/AAAA ou AAAA-MM-DD. Datas iguais mantêm a ordem de entrada. Verifique páginas mistas, colunas, datas, doses e o total de consultas antes de usar. Um cabeçalho não reconhecido pode juntar consultas. Corrija o texto e gere novamente se necessário. Textos longos são processados em blocos, sem cortar a linha do tempo.
