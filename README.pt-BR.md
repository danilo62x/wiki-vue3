# Wiki & Base de conhecimento / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

Base de conhecimento em Vue 3 + Tailwind: central de ajuda pública (espaços, página com sumário lateral, busca com trecho) e área editorial com árvore de páginas de dois níveis que reordena e aninha por arrastar, editor de corpo em blocos (parágrafo, subtítulo, lista, citação, código, callout com tom e tabela), histórico de versões com diff por bloco e restauração, moderação de comentários e fila de revisão derivada da data de última revisão. i18n pt-BR/en/es, PWA, dark mode.

## Destaques

- Árvore de páginas com arrastar e aninhar
- Editor em blocos com callout e tabela
- Histórico com diff por bloco e restaurar
- Fila de revisão por data
- i18n pt-BR/en/es, PWA, dark mode

## Telas em destaque

- Central: Espaços e mais lidas
- Página: Blocos e sumário lateral
- Editor: Blocos, publicação e histórico
- Revisões: Fila por data

## Stack

- Vue 3
- TypeScript
- Vite 6
- Tailwind CSS v4
- Pinia
- Vue Router 4
- ApexCharts
- VeeValidate

## Requisitos

- Node.js 20 ou mais novo, com npm

## Como rodar

```bash
npm install
npm run dev
```

O servidor de desenvolvimento mostra a URL local para abrir.

Conta de demonstração:

- `editor@compendio.com` / `demo123`

## Build de produção

```bash
npm run build
```

Gera o pacote de produção em `dist/`; para conferir localmente, `npm run preview`. Qualquer hospedagem estática serve; para as rotas no cliente, redirecione caminhos desconhecidos para `index.html`.

## Estrutura do projeto

```
src/
├── assets/  styles
├── components/  app, layout, ui, wk
├── composables/
├── data/
├── i18n/  locales
├── lib/
├── router/
├── stores/
├── views/  app, public
```

## Outras tecnologias

Este template também existe em outras 4 tecnologias, com as mesmas telas e a mesma identidade visual. Todas são gratuitas:

- React 19: https://github.com/danilo62x/wiki-react
- Angular 19: https://github.com/danilo62x/wiki-angular
- Laravel 11: https://github.com/danilo62x/wiki-laravel
- HTML estático: https://github.com/danilo62x/wiki-html

Mais templates gratuitos (painéis admin, sistemas por segmento e apps Flutter): https://github.com/danilo62x?tab=repositories

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
