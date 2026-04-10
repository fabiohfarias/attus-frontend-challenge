import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  let service: UserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return users', fakeAsync(() => {
    let usersResult: any;
    service.getUsers().subscribe(users => usersResult = users);
    tick(500); 
    expect(usersResult.length).toBeGreaterThan(0);
  }));

  it('should filter users by name', fakeAsync(() => {
    let usersResult: any;
    service.getUsers('Maria').subscribe(users => usersResult = users);
    tick(500);
    expect(usersResult.length).toBe(1);
    expect(usersResult[0].nome).toContain('Maria');
  }));

  it('should create a user', fakeAsync(() => {
    const newUser = {
      nome: 'Test',
      email: 'test@test.com',
      cpf: '000.000.000-00',
      telefone: '(00) 00000-0000',
      tipoTelefone: 'celular' as const
    };
    
    let result: any;
    service.createUser(newUser).subscribe(u => result = u);
    tick(500);
    
    expect(result.id).toBeDefined();
    expect(result.nome).toBe('Test');
  }));

  it('should update a user', fakeAsync(() => {
    const updateData = {
      nome: 'Maria Silva Update',
      email: 'maria.silva@email.com',
      cpf: '529.982.247-25',
      telefone: '(11) 99876-5432',
      tipoTelefone: 'celular' as const
    };
    
    let result: any;
    service.updateUser(1, updateData).subscribe(u => result = u);
    tick(500);
    
    expect(result.id).toBe(1);
    expect(result.nome).toBe('Maria Silva Update');
  }));
});
