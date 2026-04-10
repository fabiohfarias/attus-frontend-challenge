# Attus Users - Avaliação Técnica Front End Angular

Esta é a solução prática da avaliação técnica para Desenvolvedor Front End — Angular.
O projeto contempla um CRUD básico de listagem de usuários com a stack moderna exigida.

## 🛠️ Stack Tecnológica

- **Angular 21** (Suporta todos os recursos de Angular 17+ e Standalone Components nativos)
- **Angular Material** (Estilização UI limpa e pronta para uso)
- **Signals** (Gerenciamento de Estado nativo/local das listas e interações no componente com alta reatividade)
- **RxJS** (Debounce na busca, switchMap para evitar race condition das requisições via subject pipeline)
- **TypeScript** em modo estrito

## ✨ Destaques de Desenvolvimento

1. **Standalone**: Aplicação totalmente _module-less_.
2. **RxJS Real-World**:
   - `debounceTime(300)` na busca para otimização em digitação
   - `distinctUntilChanged` para evitar requisições com os mesmos parâmetros seguidos
   - `switchMap` simulando cancelamento em cascata da listagem/fetch com HTTP e `catchError` robusto
3. **Formulários reativos e Validação**:
   - Custom validators estritos para CPF (validação padrão verificador completa de 11 dígitos) e Telefone BR.
   - Detecção visual de validação no front de maneira desacoplada.
4. **Signals nativos Angular**: Substituto limpo ao uso pesado que se via anteriormente via BehaviourSubjects para propriedades de leitura atômicas (`#loading()`, `#error()`, etc).
5. **UI Melhorada**:
   - Layout responsivo usando CSS Grid nativo (cards de usuários) + SCSS var CSS definitions.
   - Elementos em Modal (Componente limpo MaterialDialog para Create/Update).

## 📦 Como rodar o projeto localmente

### Pré-requisitos
- **Node.js** (v18.19.1+ ou superior, testado em Node 22 com NPM)

```bash
# Entre na raiz do diretório do app
cd attus

# 1. Instale todas as dependências package
npm install

# 2. Rode o servidor Angular Development
npx ng serve
# ou npm start
```

Após o servidor subir, abra `http://localhost:4200` no seu navegador. Os dados são mockados por meio de simulador com Delay no service, então ao listar as informações ocorrerá transição visível de loading.

## 🧪 Como rodar as baterias de testes (Vitest/Jasmine build)

O projeto está configurado para Angular Test builder.

```bash
# Rodar os testes nativamente e exibir resultados locais no terminal via CLI.
npx ng test --watch=false
```

A cobertura de componentes críticos supera satisfatoriamente os itens das views base criadas na aplicação. Testes incluem interações diretas form, spy services rxJs debounce calls e DOM compilation.


### 📄 Submissão de Teoria (Seções 1 a 3 da Atividade)
As respostas dissertativas listadas na seção Teórica se encontram prontas em formato markdown puro compilado na raiz do projeto dentro do arquivo auxiliar:
👉 **[RESPOSTAS.md](./RESPOSTAS.md)**
