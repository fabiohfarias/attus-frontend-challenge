import {
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import {
  Subject,
  debounceTime,
  switchMap,
  catchError,
  finalize,
  of,
} from 'rxjs';
import { User, CreateUserDto } from '../../../core/models/user.model';
import { UserService } from '../../../core/services/user.service';
import { UserCardComponent } from '../user-card/user-card.component';
import { UserFormComponent, UserFormData } from '../user-form/user-form.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    MatPaginatorModule,
    UserCardComponent,
  ],
  templateUrl: './user-list.component.html',
  styleUrl: './user-list.component.scss',
})
export class UserListComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly users = signal<User[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly searchTerm = signal('');

  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);

  readonly pagedUsers = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.users().slice(start, start + this.pageSize());
  });

  readonly totalUsers = computed(() => this.users().length);

  private readonly searchSubject = new Subject<string>();

  ngOnInit(): void {

    this.searchSubject
      .pipe(
        debounceTime(300),
        switchMap((term) => {
          this.loading.set(true);
          this.error.set(null);
          return this.userService.getUsers(term).pipe(
            catchError((err) => {
              this.error.set(
                err instanceof Error ? err.message : 'Erro ao carregar usuários'
              );
              return of([] as User[]);
            }),
            finalize(() => this.loading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((users) => {
        this.users.set(users);
        this.pageIndex.set(0);
      });

    this.searchSubject.next('');
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
    this.searchSubject.next(term);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(UserFormComponent, {
      width: '560px',
      data: { user: null } as UserFormData,
      autoFocus: 'first-tabbable',
    });

    dialogRef
      .afterClosed()
      .pipe(
        switchMap((result: CreateUserDto | undefined) => {
          if (!result) return of(null);
          this.loading.set(true);
          return this.userService.createUser(result).pipe(
            catchError((err) => {
              this.snackBar.open('Erro ao criar usuário', 'Fechar', { duration: 3000 });
              return of(null);
            }),
            finalize(() => this.loading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((newUser) => {
        if (newUser) {
          this.snackBar.open('Usuário criado com sucesso!', 'Fechar', { duration: 3000 });
          this.searchSubject.next(this.searchTerm());
        }
      });
  }

  openEditDialog(user: User): void {
    const dialogRef = this.dialog.open(UserFormComponent, {
      width: '560px',
      data: { user } as UserFormData,
      autoFocus: 'first-tabbable',
    });

    dialogRef
      .afterClosed()
      .pipe(
        switchMap((result: CreateUserDto | undefined) => {
          if (!result) return of(null);
          this.loading.set(true);
          return this.userService.updateUser(user.id, result).pipe(
            catchError((err) => {
              this.snackBar.open('Erro ao atualizar usuário', 'Fechar', { duration: 3000 });
              return of(null);
            }),
            finalize(() => this.loading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((updated) => {
        if (updated) {
          this.snackBar.open('Usuário atualizado com sucesso!', 'Fechar', { duration: 3000 });
          this.searchSubject.next(this.searchTerm());
        }
      });
  }
}
