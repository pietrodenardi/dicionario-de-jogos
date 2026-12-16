# 🎮 PurpleList — Biblioteca e Backlog de Jogos

Sistema web desenvolvido para facilitar o gerenciamento de uma biblioteca pessoal de jogos digitais, permitindo organizar títulos já jogados, acompanhar o progresso das partidas e planejar os próximos jogos.

O **PurpleList** permite cadastrar jogos, registrar horas jogadas, organizar títulos por plataforma e status, acompanhar jogos concluídos e publicar avaliações pessoais. Além disso, integra uma API pública para pesquisar jogos, importar capas e consultar preços de referência.

O projeto foi desenvolvido com o objetivo de centralizar a jornada gamer em uma única aplicação, oferecendo uma interface responsiva, organizada e de fácil utilização.

---

## 👨‍💻 Autor

**Pietro Adamy Denardi**

---

## 📚 Documentação do Projeto

Para entender as regras de negócio, o escopo e a arquitetura técnica da aplicação, consulte os documentos abaixo:

- [📄 Product Requirements Document (PRD)](docs/prd.md) - Visão geral do projeto, objetivos, atores e funcionalidades.
- [🛠️ Especificação Técnica (Tech Spec)](docs/architecture.md) - Modelo de dados, relacionamentos e estrutura da API Fake.

---

## 🎨 Design e Telas

- [🖼️ Protótipo no Google Stitch](https://stitch.google.com/projects/18083748830833237772) - Protótipo visual utilizado como referência para o desenvolvimento da aplicação.

**Telas implementadas:**

- Biblioteca e Dashboard (`index.html`) - Exibe os jogos cadastrados, estatísticas, horas jogadas, filtros e detalhes dos títulos.
- Cadastro de Jogos (`cadastro.html`) - Permite pesquisar jogos na API CheapShark ou realizar o cadastro manual, com validações e pré-visualização.
- Avaliações (`avaliacoes.html`) - Permite consultar avaliações e registrar notas e comentários sobre jogos.
- Login e Cadastro de Usuário (`login.html`) - Interface para entrada e cadastro de usuários, com gerenciamento de sessão no navegador.

---

## 🌐 Site em Produção — GitHub Pages

- [https://pietrodenardi.github.io/dicionario-de-jogos/](https://pietrodenardi.github.io/dicionario-de-jogos/)

**Repositório GitHub:**

- [https://github.com/pietrodenardi/dicionario-de-jogos](https://github.com/pietrodenardi/dicionario-de-jogos)

---

## 💻 Tecnologias e Dependências

- **HTML5 e CSS3:** Estruturação das páginas e estilização da aplicação.
- **Bootstrap 5.3.3:** Framework CSS utilizado para criação de layouts responsivos, grids, cards, modais, carrosséis e componentes de interface.
- **Sass (SCSS):** Utilizado para organizar os estilos em módulos, com variáveis, funções e mixins.
- **JavaScript:** Responsável pela lógica da aplicação, manipulação do DOM, validações e comunicação com APIs.
- **jQuery 4.1.0:** Utilizado para manipulação do DOM, eventos, animações e interatividade.
- **jQuery Mask Plugin 1.14.16:** Utilizado para aplicar máscaras nos campos de ano, horas jogadas e datas.
- **Bootstrap Icons 1.13.2:** Biblioteca de ícones utilizada na interface.
- **JSON Server 0.17.4:** API Fake utilizada localmente para cadastrar, consultar, atualizar e remover jogos e avaliações.
- **CheapShark API:** API pública utilizada para pesquisar jogos, importar títulos, miniaturas de capas e consultar preços.
- **Node.js e NPM:** Utilizados para executar scripts, gerenciar dependências e compilar os arquivos Sass.
- **ESLint:** Ferramenta utilizada para identificar possíveis erros e manter a qualidade do código JavaScript.
- **Prettier:** Formatador utilizado para manter a padronização do código.

---

## 🗂️ Organização dos Arquivos

O projeto utiliza uma estrutura modular para separar páginas, estilos, scripts, imagens e configurações.

```text
dicionario-de-jogos/
│
├── assets/
│   ├── css/
│   │   └── main.css
│   ├── img/
│   └── vendor/
│       ├── bootstrap/
│       ├── bootstrap-icons/
│       ├── jquery/
│       └── jquery-mask-plugin/
│
├── docs/
│   ├── prd.md
│   └── architecture.md
│
├── scripts/
│   └── sync-vendor.js
│
├── src/
│   ├── js/
│   │   ├── api.js
│   │   ├── avaliacoes.js
│   │   ├── biblioteca.js
│   │   ├── cadastro.js
│   │   ├── config.js
│   │   ├── login.js
│   │   ├── publicApi.js
│   │   ├── storage.js
│   │   ├── ui.js
│   │   └── validation.js
│   │
│   └── scss/
│       ├── abstracts/
│       ├── base/
│       ├── components/
│       ├── layout/
│       └── main.scss
│
├── index.html
├── cadastro.html
├── avaliacoes.html
├── login.html
├── db.json
├── eslint.config.mjs
├── .prettierrc
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Instalação e Execução Local

### 1. Clonar o repositório

```bash
git clone https://github.com/pietrodenardi/dicionario-de-jogos.git
```

Entre na pasta do projeto:

```bash
cd dicionario-de-jogos
```

### 2. Instalar as dependências

```bash
npm install
```

### 3. Compilar os arquivos Sass

```bash
npm run build
```

Esse comando compila os arquivos SCSS para CSS e sincroniza as dependências utilizadas pela aplicação.

Para acompanhar automaticamente as alterações nos arquivos SCSS:

```bash
npm run watch:css
```

### 4. Iniciar a API Fake (JSON Server)

Em um terminal, execute:

```bash
npm run api
```

O JSON Server será iniciado na porta 3000, utilizando o arquivo `db.json`.

**Endpoints disponíveis:**

- `http://localhost:3000/jogos` - Lista e cadastro de jogos.
- `http://localhost:3000/avaliacoes` - Lista e cadastro de avaliações.
- `http://localhost:3000/plataformas` - Lista de plataformas.

### 5. Abrir a aplicação

Com o JSON Server funcionando, abra a pasta do projeto utilizando o Live Server do VS Code ou outro servidor HTTP local.

Acesse o endereço disponibilizado pelo servidor e abra o `index.html`.

### 6. Configurar a API no GitHub Pages

O GitHub Pages hospeda apenas os arquivos estáticos da aplicação e não executa o Node.js.

Para testar a aplicação publicada utilizando o JSON Server executado localmente:

1. Execute `npm run api` no computador.
2. Acesse o site publicado no GitHub Pages.
3. Na mensagem de configuração da API, informe `http://localhost:3000`.
4. Clique em **Conectar**.

Dessa maneira, o navegador acessará o JSON Server executado localmente no próprio computador.

**Importante:** para utilizar os cadastros e as alterações, o JSON Server precisa permanecer em execução.

---

## ⚙️ Scripts Disponíveis no package.json

| Comando | Função |
|---|---|
| `npm run build` | Compila o Sass e sincroniza as dependências. |
| `npm run build:css` | Compila os arquivos SCSS para CSS. |
| `npm run watch:css` | Observa alterações nos arquivos SCSS. |
| `npm run sync:vendor` | Sincroniza as bibliotecas utilizadas pelo projeto. |
| `npm run api` | Inicia o JSON Server na porta 3000. |
| `npm run lint` | Executa a análise de código com ESLint. |
| `npm run format:check` | Verifica a formatação com Prettier. |
| `npm run format` | Formata os arquivos com Prettier. |

---

## 🔌 Integrações com APIs

### JSON Server — API Fake

O projeto utiliza o JSON Server para armazenar e consultar os dados da aplicação.

As principais operações implementadas são:

- **GET:** consulta os jogos, avaliações e plataformas cadastradas.
- **POST:** cadastra novos jogos e avaliações.
- **PUT:** atualiza completamente os dados de um jogo.
- **PATCH:** atualiza parcialmente informações, como status e horas jogadas.
- **DELETE:** remove jogos da biblioteca.

Os dados ficam armazenados no arquivo `db.json`.

### CheapShark — API Pública

A aplicação utiliza a CheapShark API para pesquisar jogos pelo nome.

Endpoint utilizado:

`https://www.cheapshark.com/api/1.0/games`

Os resultados podem apresentar:

- Nome do jogo.
- Miniatura da capa.
- Identificador do jogo na API.
- Menor preço encontrado.

A integração possui tratamento de erros para problemas de conexão, respostas HTTP inválidas e pesquisas sem resultados.

---

## ✅ Checklist | Indicadores de Desempenho (ID) dos Resultados de Aprendizagem (RA)

#### RA1 - Utilizar Frameworks CSS para estilização de elementos HTML e criação de layouts responsivos.

- [x] **ID 01** - Prototipa interfaces adaptáveis para diferentes tamanhos de tela utilizando o Google Stitch.
- [x] **ID 02** - Implementa layouts responsivos com Bootstrap 5, utilizando seu sistema de Grid e Flexbox.
- [x] **ID 03** - Implementa layouts responsivos com CSS próprio, utilizando Flexbox e Grid Layout.
- [x] **ID 04** - Utiliza componentes prontos do Bootstrap, como cards, botões, modais, carrosséis e menus.
- [x] **ID 05** - Utiliza unidades relativas como rem, %, vw e vh para criar layouts fluidos.
- [x] **ID 06** - Aplica um Design System consistente, com cores, tipografia, espaçamentos e componentes padronizados.
- [x] **ID 07** - Utiliza Sass (SCSS), com variáveis, funções e mixins para modularizar os estilos.
- [x] **ID 08** - Aplica tipografia responsiva e fluida para diferentes tamanhos de tela.
- [x] **ID 09** - Utiliza técnicas de responsividade de imagens com CSS, incluindo dimensionamento e object-fit.
- [x] **ID 10** - Otimiza imagens utilizando formatos WebP, elemento picture e srcset para carregamento adaptativo.

#### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente.

- [x] **ID 11** - Implementa validação HTML nativa com campos obrigatórios, limites e mensagens personalizadas de erro e sucesso.
- [x] **ID 12** - Utiliza expressões regulares (REGEX) para validar e-mails, senhas, anos, horas, datas e nomes de usuário.
- [x] **ID 13** - Utiliza elementos de seleção em formulários, como checkbox, radio e select.
- [x] **ID 14** - Implementa leitura e escrita no Web Storage, utilizando localStorage e sessionStorage para armazenar preferências, sessões e configurações.

#### RA3 - Aplicar ferramentas para otimização do processo de desenvolvimento web.

- [x] **ID 15** - Configura o ambiente de desenvolvimento utilizando Node.js e NPM para gerenciamento de pacotes e dependências.
- [x] **ID 16** - Utiliza Git e GitHub para versionamento do projeto, incluindo organização do repositório e arquivo .gitignore.
- [x] **ID 17** - Mantém um README.md documentado e padronizado, contendo informações do projeto, instruções de execução e checklist.
- [x] **ID 18** - Organiza os arquivos do projeto de forma modular, separando HTML, CSS, JavaScript, imagens, documentação e configurações.
- [ ] **ID 19** - Configura ESLint e Prettier para análise, identificação de possíveis erros e padronização do código.

#### RA4 - Aplicar bibliotecas de funções e componentes em JavaScript para aprimorar a interatividade de páginas web.

- [x] **ID 20** - Utiliza jQuery para manipulação do DOM, tratamento de eventos, animações e interatividade.
- [x] **ID 21** - Integra e configura o jQuery Mask Plugin para aplicar máscaras nos campos de ano, horas jogadas e datas.

#### RA5 - Efetuar requisições assíncronas para uma API fake e APIs públicas, permitindo a obtenção e manipulação de dados dinamicamente.

- [x] **ID 22** - Realiza requisições assíncronas para uma API Fake (JSON Server), utilizando POST, PUT e PATCH para cadastrar e atualizar dados.
- [x] **ID 23** - Realiza requisições assíncronas GET para consultar jogos, avaliações e plataformas armazenados no JSON Server.
- [x] **ID 24** - Realiza requisições assíncronas para uma API pública real (CheapShark), exibindo os resultados e tratando possíveis erros.

---

## 📌 Observações

- O JSON Server é executado localmente e utiliza o arquivo `db.json` como base de dados.
- O GitHub Pages é responsável pela hospedagem do front-end.
- Para utilizar as funcionalidades que dependem do JSON Server no site publicado, é necessário configurar a URL da API e manter o servidor local em execução.
- A API CheapShark é acessada diretamente pelo navegador, sem necessidade de hospedar outro servidor para essa integração.
- As dependências necessárias para executar o projeto estão declaradas no `package.json`.

