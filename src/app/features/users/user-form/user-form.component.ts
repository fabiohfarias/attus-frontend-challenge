import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { CommonModule } from '@angular/common';
import { User, TipoTelefone } from '../../../core/models/user.model';
import { cpfValidator } from '../../../core/validators/cpf.validator';
import { telefoneValidator } from '../../../core/validators/telefone.validator';

export interface UserFormData {
  user: User | null;
}

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
  ],
  template: `
    <h2 mat-dialog-title>
      <mat-icon class="dialog-title-icon">{{ data.user ? 'edit' : 'person_add' }}</mat-icon>
      {{ data.user ? 'Editar Usuário' : 'Novo Usuário' }}
    </h2>

    <mat-dialog-content>
      <form [formGroup]="form" class="user-form" id="userForm">
        <mat-form-field appearance="outline">
          <mat-label>Nome</mat-label>
          <input matInput formControlName="nome" placeholder="Nome completo" />
          <mat-icon matPrefix>person</mat-icon>
          @if (form.get('nome')?.hasError('required') && form.get('nome')?.touched) {
            <mat-error>Nome é obrigatório</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>E-mail</mat-label>
          <input matInput formControlName="email" placeholder="email@exemplo.com" type="email" />
          <mat-icon matPrefix>email</mat-icon>
          @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
            <mat-error>E-mail é obrigatório</mat-error>
          } @else if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
            <mat-error>E-mail inválido</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>CPF</mat-label>
          <input matInput formControlName="cpf" placeholder="000.000.000-00" />
          <mat-icon matPrefix>badge</mat-icon>
          @if (form.get('cpf')?.hasError('required') && form.get('cpf')?.touched) {
            <mat-error>CPF é obrigatório</mat-error>
          } @else if (form.get('cpf')?.hasError('cpf') && form.get('cpf')?.touched) {
            <mat-error>{{ form.get('cpf')?.getError('cpf') }}</mat-error>
          }
        </mat-form-field>

        <div class="phone-row">
          <mat-form-field appearance="outline" class="phone-field">
            <mat-label>Telefone</mat-label>
            <input matInput formControlName="telefone" placeholder="(00) 00000-0000" />
            <mat-icon matPrefix>phone</mat-icon>
            @if (form.get('telefone')?.hasError('required') && form.get('telefone')?.touched) {
              <mat-error>Telefone é obrigatório</mat-error>
            } @else if (form.get('telefone')?.hasError('telefone') && form.get('telefone')?.touched) {
              <mat-error>{{ form.get('telefone')?.getError('telefone') }}</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline" class="type-field">
            <mat-label>Tipo</mat-label>
            <mat-select formControlName="tipoTelefone">
              @for (tipo of tiposTelefone; track tipo.value) {
                <mat-option [value]="tipo.value">{{ tipo.label }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button
        mat-flat-button
        color="primary"
        [disabled]="form.invalid || saving"
        (click)="onSave()"
      >
        @if (saving) {
          Salvando...
        } @else {
          Salvar
        }
      </button>
    </mat-dialog-actions>

    @if (saving) {
      <mat-progress-bar mode="indeterminate" class="saving-bar"></mat-progress-bar>
    }
  `,
  styles: `
    .dialog-title-icon {
      vertical-align: middle;
      margin-right: 8px;
    }

    .user-form {
      display: flex;
      flex-direction: column;
      min-width: 400px;
      gap: 4px;
    }

    .phone-row {
      display: flex;
      gap: 12px;
    }

    .phone-field {
      flex: 2;
    }

    .type-field {
      flex: 1;
    }

    .saving-bar {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
    }

    mat-dialog-content {
      padding-top: 12px !important;
    }

    @media (max-width: 600px) {
      .user-form {
        min-width: unset;
      }

      .phone-row {
        flex-direction: column;
        gap: 4px;
      }
    }
  `,
})
export class UserFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<UserFormComponent>);
  readonly data: UserFormData = inject(MAT_DIALOG_DATA);

  form!: FormGroup;
  saving = false;

  readonly tiposTelefone: { value: TipoTelefone; label: string }[] = [
    { value: 'celular', label: 'Celular' },
    { value: 'residencial', label: 'Residencial' },
    { value: 'comercial', label: 'Comercial' },
  ];

  ngOnInit(): void {
    this.form = this.fb.group({
      nome: [this.data.user?.nome ?? '', [Validators.required]],
      email: [this.data.user?.email ?? '', [Validators.required, Validators.email]],
      cpf: [this.data.user?.cpf ?? '', [Validators.required, cpfValidator]],
      telefone: [this.data.user?.telefone ?? '', [Validators.required, telefoneValidator]],
      tipoTelefone: [this.data.user?.tipoTelefone ?? 'celular', [Validators.required]],
    });

    this.form.get('cpf')?.valueChanges.subscribe((value) => {
      if (value) {
        let formatted = value.replace(/\D/g, '');
        if (formatted.length > 11) formatted = formatted.substring(0, 11);

        if (formatted.length > 9) {
          formatted = formatted.replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4');
        } else if (formatted.length > 6) {
          formatted = formatted.replace(/(\d{3})(\d{3})(\d{1,3})/, '$1.$2.$3');
        } else if (formatted.length > 3) {
          formatted = formatted.replace(/(\d{3})(\d{1,3})/, '$1.$2');
        }

        if (value !== formatted) {
          this.form.get('cpf')?.setValue(formatted, { emitEvent: false });
        }
      }
    });
  }

  onSave(): void {
    if (this.form.invalid) return;
    this.saving = true;
    this.dialogRef.close(this.form.value);
  }
}
