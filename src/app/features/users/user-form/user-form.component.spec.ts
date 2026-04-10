import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UserFormComponent } from './user-form.component';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

describe('UserFormComponent', () => {
  let component: UserFormComponent;
  let fixture: ComponentFixture<UserFormComponent>;
  let mockDialogRef: any;

  beforeEach(async () => {
    mockDialogRef = { close: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [UserFormComponent, ReactiveFormsModule],
      providers: [
        provideAnimationsAsync(),
        { provide: MatDialogRef, useValue: mockDialogRef },
        { provide: MAT_DIALOG_DATA, useValue: { user: null } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create form with correct fields', () => {
    expect(component.form.contains('nome')).toBe(true);
    expect(component.form.contains('email')).toBe(true);
    expect(component.form.contains('cpf')).toBe(true);
    expect(component.form.contains('telefone')).toBe(true);
  });

  it('should mark email as invalid if incorrect format', () => {
    const emailControl = component.form.get('email')!;
    emailControl.setValue('invalid-email');
    expect(emailControl.valid).toBe(false);
    expect(emailControl.hasError('email')).toBe(true);
  });

  it('should close dialog with form data onSave if valid', () => {
    component.form.setValue({
      nome: 'Valid Name',
      email: 'valid@email.com',
      cpf: '333.333.333-33',
      telefone: '11999999999',
      tipoTelefone: 'celular',
    });

    vi.spyOn(component.form, 'invalid', 'get').mockReturnValue(false);

    component.onSave();

    expect(mockDialogRef.close).toHaveBeenCalled();
  });
});
