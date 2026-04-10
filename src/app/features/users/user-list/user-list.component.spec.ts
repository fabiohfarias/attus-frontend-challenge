import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { UserListComponent } from './user-list.component';
import { UserService } from '../../../core/services/user.service';
import { of } from 'rxjs';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

describe('UserListComponent', () => {
  let component: UserListComponent;
  let fixture: ComponentFixture<UserListComponent>;
  let mockUserService: any;

  beforeEach(async () => {
    mockUserService = {
      getUsers: vi.fn(),
      createUser: vi.fn(),
      updateUser: vi.fn()
    };
    
    mockUserService.getUsers.mockReturnValue(of([{
      id: 1, nome: 'Test', email: 'test@email.com', cpf: '000', telefone: '00', tipoTelefone: 'celular'
    }]));

    await TestBed.configureTestingModule({
      imports: [UserListComponent],
      providers: [
        provideAnimationsAsync(),
        { provide: UserService, useValue: mockUserService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(UserListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch users on init', fakeAsync(() => {
    tick(300); 
    expect(mockUserService.getUsers).toHaveBeenCalledWith('');
    expect(component.users().length).toBe(1);
    expect(component.users()[0].nome).toBe('Test');
  }));

  it('should call getUsers when searching', fakeAsync(() => {
    tick(300); 

    component.onSearch('Maria');
    tick(300);

    expect(mockUserService.getUsers).toHaveBeenCalledWith('Maria');
  }));
});
