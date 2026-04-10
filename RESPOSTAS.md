# Avaliação Técnica Front End Angular

## 1. TypeScript e Qualidade de Código

### 1.1 Refatoração

**Melhorias implementadas:**
1. **Tipagem forte:** remoção de todos os `any`, utilizando tipos explícitos para propriedades, parâmetros e retornos.
2. **Encapsulamento da busca:** criação de um método privado `findProdutoById`, evitando duplicação de código.
3. **Uso de métodos mais idiomáticos:** substituição do `for` manual por `Array.prototype.find()`.
4. **Tratamento de ausência de dados:** verificação de produto inexistente para evitar acesso a propriedades de `undefined`.
5. **Simplificação lógica:** retorno direto da expressão booleana em `hasEstoqueProduto`.
6. **Melhoria de legibilidade:** uso de template literals em vez de concatenação com `+`.

**Código refatorado:**
```typescript
class Produto {
  constructor(
    public readonly id: number,
    public readonly descricao: string,
    public quantidadeEstoque: number
  ) {}
}

class Verdureira {
  private readonly produtos: Produto[] = [
    new Produto(1, 'Maçã', 20),
    new Produto(2, 'Laranja', 0),
    new Produto(3, 'Limão', 20),
  ];

  private findProdutoById(produtoId: number): Produto | undefined {
    return this.produtos.find((produto) => produto.id === produtoId);
  }

  getDescricaoProduto(produtoId: number): string {
    const produto = this.findProdutoById(produtoId);

    if (!produto) {
      throw new Error('Produto não encontrado');
    }

    return `${produto.id} - ${produto.descricao} (${produto.quantidadeEstoque}x)`;
  }

  hasEstoqueProduto(produtoId: number): boolean {
    const produto = this.findProdutoById(produtoId);
    return produto ? produto.quantidadeEstoque > 0 : false;
  }
}
```

### 1.2 Generics e tipos utilitários
Abaixo a implementação utilizando interfaces para as assinaturas dos retornos e dos parâmetros.

```typescript
export interface PaginaParams {
  pagina: number;
  tamanho: number;
}

export interface Pagina<T> {
  itens: T[];
  total: number;
}

export function filtrarEPaginar<T>(
  data: T[],
  filterFn: (item: T) => boolean,
  params: PaginaParams
): Pagina<T> {
  const resultadosFiltrados = data.filter(filterFn);

  const start = (params.pagina - 1) * params.tamanho;
  const end = start + params.tamanho;

  return {
    itens: resultadosFiltrados.slice(start, end),
    total: resultadosFiltrados.length,
  };
}

// Exemplo de uso
interface Usuario {
  id: number;
  nome: string;
}

const usuarios: Usuario[] = [
  { id: 1, nome: 'João' },
  { id: 2, nome: 'Maria' },
  { id: 3, nome: 'José' },
  { id: 4, nome: 'Joana' },
];

const resultado = filtrarEPaginar<Usuario>(
  usuarios,
  (usuario) => usuario.nome.startsWith('Jo'),
  { pagina: 1, tamanho: 2 }
);

console.log(resultado.total); // 3
console.log(resultado.itens); // [{ id: 1, nome: 'João' }, { id: 3, nome: 'José' }]
```


## 2. Angular — Fundamentos e Reatividade

### 2.1 Change Detection e OnPush
**Identificação do problema:**
O uso da estratégia `OnPush` instrui o Angular a rodar o ciclo de detecção de mudanças no componente apenas em três situações principais: 
1. Quando uma referência de `@Input` for alterada
2. Ao usar o pipe genérico `| async` no template
3. Quando um evento local originar do DOM deste componente for disparado (ex: click)

Como a atribuição `this.texto = ...` acontece internamente via `subscribe` (assíncrono) — sem alterar referência de `input` ou via `async pipe` —, o Angular não tem ciência dessa mutação e não atualiza o template na tela.

**Motivo:** O observable completou com delay, invocando o callback de subscribe fora do gatilho padrão do `OnPush`.

**Proposta de correção (sem usar async pipe / alterar serviço):**
Injetando o serviço `ChangeDetectorRef` e instruindo o Angular manualmente a verificar marcações neste componente por meio da chamada `this.cdr.markForCheck()`.

```typescript
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Injectable,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { of, Subscription } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable()
class PessoaService {
  buscarPorId(id: number) {
    return of({ id, nome: 'João' }).pipe(delay(500));
  }
}

@Component({
  selector: 'app-root',
  providers: [PessoaService],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<h1>{{ texto }}</h1>`,
})
export class AppComponent implements OnInit, OnDestroy {
  texto = '';
  contador = 0;
  subscriptionBuscarPessoa?: Subscription;
  private intervalId?: ReturnType<typeof setInterval>;

  constructor(
    private readonly pessoaService: PessoaService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subscriptionBuscarPessoa = this.pessoaService.buscarPorId(1).subscribe((pessoa) => {
      this.texto = `Nome: ${pessoa.nome}`;
      this.cdr.markForCheck();
    });

    this.intervalId = setInterval(() => {
      this.contador++;
    }, 1000);
  }

  ngOnDestroy(): void {
    this.subscriptionBuscarPessoa?.unsubscribe();

    if (this.intervalId) {
      clearInterval(this.intervalId);
    }
  }
}
```

### 2.2 RxJS — eliminando subscriptions aninhadas
**Refatoração:**
Como a segunda requisição exige explicitamente o retorno em cascata da primeira (`pessoaId` era fixo, mas na prática simulamos cascata ou paralela), utilizei `switchMap` pois se presume que a busca da quantidade de familiares dependeria do item atual/retorno. Porém, se ambas podem rodar paralelamente de forma independente, `forkJoin` é preferível. Como o código original faz de forma aninhada parecendo ter contexto sequencial, refiz utilizando `switchMap` + `map`.

*Escolha de operador*: `switchMap` evita memory leaks pois cancela a requisição interna anterior automaticamente caso o fluxo dispare novamente, e remove a necessidade de "aninhamento de subscrições", unificando o fluxo em um único subscribe. 

```typescript
import { map, switchMap } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

ngOnInit(): void {
  const pessoaId = 1;

  this.pessoaService.buscarPorId(pessoaId).pipe(
    switchMap((pessoa) =>
      this.pessoaService.buscarQuantidadeFamiliares(pessoaId).pipe(
        map((qtd) => `Nome: ${pessoa.nome} | familiares: ${qtd}`)
      )
    ),
    takeUntilDestroyed()
  ).subscribe((texto) => {
    this.texto = texto;
  });
}
```

### 2.3 RxJS — busca com debounce
A seguir um código de exemplo que cumpre os quesitos de Debounce (500ms), evitação de race conditons (`switchMap`), flag de carregamento e sem memory leak (`async pipe`).

**Component (TypeScript):**
```typescript
import { Component, DestroyRef, inject } from '@angular/core';
import { Subject, Observable, of } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  switchMap,
} from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService, ResultItem } from './search.service';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
})
export class SearchComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTerm$ = new Subject<string>();

  isLoading = false;

  results$: Observable<ResultItem[]> = this.searchTerm$.pipe(
    debounceTime(500),
    distinctUntilChanged(),
    switchMap((term) => {
      this.isLoading = true;

      return this.searchService.search(term).pipe(
        catchError(() => of([])),
        finalize(() => {
          this.isLoading = false;
        })
      );
    }),
    takeUntilDestroyed(this.destroyRef)
  );

  constructor(private readonly searchService: SearchService) {}

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm$.next(value);
  }
}
```

**Service:**
```typescript 
import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

export interface ResultItem {
  id: number;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class SearchService {
  search(query: string): Observable<ResultItem[]> {
    return of([
      { id: 1, name: `Resultado para: ${query}` }
    ]).pipe(delay(1000));
  }
}
```

**Template (HTML):**
```html
<input type="text" placeholder="Buscar..." (input)="onSearch($event)" />

<div *ngIf="isLoading">Carregando...</div>

<ul>
  <li *ngFor="let item of results$ | async">{{ item.name }}</li>
</ul>
```


### 2.4 Performance — OnPush e trackBy

- **Por que usar `trackBy` melhora a performance:**  
  Em listas grandes renderizadas com `@for` ou `*ngFor`, quando o array é atualizado, o Angular pode recriar vários elementos do DOM desnecessariamente.  
  Ao usar `trackBy` (ou `track` no `@for`), cada item passa a ser identificado por uma chave estável, como `id`. Assim, o framework consegue reutilizar os elementos já existentes no DOM em vez de destruí-los e recriá-los, reduzindo o custo de renderização.

- **Como implementar corretamente:**  
  No Angular 17+, com `@for`, a identificação pode ser feita diretamente com `track`:

```html
@for (user of users(); track user.id) {
  <div class="item">{{ user.nome }}</div>
}
```

  No caso do `*ngFor`, a implementação seria com uma função `trackBy`:

```typescript
trackByUserId(index: number, user: User): number {
  return user.id;
}
```

```html
<div *ngFor="let user of users; trackBy: trackByUserId">
  {{ user.nome }}
</div>
```

- **Como `ChangeDetectionStrategy.OnPush` reduz ciclos desnecessários:**  
  Em listas com muitos itens, `OnPush` evita que o Angular execute verificações de mudança em todos os componentes da árvore a cada evento ou atualização global.  
  Com isso, apenas componentes realmente impactados por mudanças relevantes são verificados, reduzindo o custo de processamento.

- **Impacto da estratégia `Default` nesse cenário:**  
  Com a estratégia padrão, qualquer evento ou alteração de estado pode disparar uma nova rodada de verificação em uma parte maior da árvore de componentes.  
  Em listas extensas, isso pode gerar renderizações desnecessárias e impactar negativamente a performance da interface.
  
## 3. Gerenciamento de Estado

### 3.1 Angular Signals — estado local
Componente com lógica via Signals nativos. 
```typescript
import { Component, computed, effect, output, signal } from '@angular/core';

interface CarrinhoItem {
  id: number;
  nome: string;
  preco: number;
  quantidade: number;
}

@Component({
  selector: 'app-carrinho',
  standalone: true,
  template: `
    <h2>Total: {{ total() | currency }}</h2>

    <ul>
      @for (item of itens(); track item.id) {
        <li>
          {{ item.nome }} - {{ item.quantidade }}x
          <button (click)="removerItem(item.id)">Remover 1</button>
        </li>
      }
    </ul>

    <button (click)="adicionarItem({ id: 1, nome: 'Pão', preco: 10, quantidade: 1 })">
      Adicionar pão
    </button>
  `,
})
export class CarrinhoComponent {
  itens = signal<CarrinhoItem[]>([]);

  total = computed(() =>
    this.itens().reduce((acc, item) => acc + item.preco * item.quantidade, 0)
  );

  totalChanged = output<number>();

  constructor() {
    effect(() => {
      this.totalChanged.emit(this.total());
    });
  }

  adicionarItem(novoItem: CarrinhoItem): void {
    this.itens.update((lista) => {
      const itemExistente = lista.find((item) => item.id === novoItem.id);

      if (itemExistente) {
        return lista.map((item) =>
          item.id === novoItem.id
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        );
      }

      return [...lista, novoItem];
    });
  }

  removerItem(id: number): void {
    this.itens.update((lista) =>
      lista
        .map((item) =>
          item.id === id
            ? { ...item, quantidade: item.quantidade - 1 }
            : item
        )
        .filter((item) => item.quantidade > 0)
    );
  }
}
```

### 3.2 Gerenciamento de Estado com NgRx (Feature To-do)

```typescript
import { createAction, props, createReducer, on, createSelector, createFeatureSelector } from '@ngrx/store';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

// Models
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

export interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
}

const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
};

// Actions
export const loadTodos = createAction('[Todo] Load Todos');

export const loadTodosSuccess = createAction(
  '[Todo] Load Todos Success',
  props<{ todos: Todo[] }>()
);

export const loadTodosError = createAction(
  '[Todo] Load Todos Error',
  props<{ error: string }>()
);

export const toggleTodoComplete = createAction(
  '[Todo] Toggle Todo Complete',
  props<{ id: number }>()
);

// Reducer
export const todoReducer = createReducer(
  initialState,
  on(loadTodos, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(loadTodosSuccess, (state, { todos }) => ({
    ...state,
    loading: false,
    todos,
  })),
  on(loadTodosError, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),
  on(toggleTodoComplete, (state, { id }) => ({
    ...state,
    todos: state.todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ),
  }))
);

// Selectors
export const selectTodoState = createFeatureSelector<TodoState>('todos');

export const selectAllTodos = createSelector(
  selectTodoState,
  (state: TodoState) => state.todos
);

export const selectPendingTodos = createSelector(
  selectAllTodos,
  (todos: Todo[]) => todos.filter((todo) => !todo.completed)
);

// Effect
@Injectable()
export class TodoEffects {
  private readonly actions$ = inject(Actions);
  private readonly http = inject(HttpClient);

  loadTodos$ = createEffect(() =>
    this.actions$.pipe(
      ofType(loadTodos),
      switchMap(() =>
        this.http.get<Todo[]>('https://api.fake-todos.com/todos').pipe(
          map((todos) => loadTodosSuccess({ todos })),
          catchError((error) =>
            of(
              loadTodosError({
                error: error?.message ?? 'Erro ao carregar tarefas',
              })
            )
          )
        )
      )
    )
  );
}
```
