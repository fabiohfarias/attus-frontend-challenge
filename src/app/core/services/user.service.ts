import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { CreateUserDto, User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private users: User[] = [];
  private nextId = 1;

  constructor() {
    const saved = localStorage.getItem('users_data');
    if (saved) {
      this.users = JSON.parse(saved);
      this.nextId = Math.max(...this.users.map((u) => u.id), 0) + 1;
    } else {
      this.users = [
        {
          id: 1,
          nome: 'Maria Silva',
          email: 'maria.silva@email.com',
          cpf: '529.982.247-25',
          telefone: '(11) 99876-5432',
          tipoTelefone: 'celular',
        },
        {
          id: 2,
          nome: 'João Oliveira',
          email: 'joao.oliveira@email.com',
          cpf: '861.042.370-90',
          telefone: '(21) 3456-7890',
          tipoTelefone: 'residencial',
        },
        {
          id: 3,
          nome: 'Ana Costa',
          email: 'ana.costa@email.com',
          cpf: '074.515.640-07',
          telefone: '(31) 98765-4321',
          tipoTelefone: 'celular',
        },
        {
          id: 4,
          nome: 'Carlos Santos',
          email: 'carlos.santos@email.com',
          cpf: '327.658.910-56',
          telefone: '(41) 3222-1100',
          tipoTelefone: 'comercial',
        },
        {
          id: 5,
          nome: 'Fernanda Lima',
          email: 'fernanda.lima@email.com',
          cpf: '584.137.260-43',
          telefone: '(51) 99123-4567',
          tipoTelefone: 'celular',
        },
        {
          id: 6,
          nome: 'Roberto Almeida',
          email: 'roberto.almeida@email.com',
          cpf: '712.394.580-62',
          telefone: '(61) 3344-5566',
          tipoTelefone: 'comercial',
        },
      ];
      this.nextId = 7;
      this.saveToStorage();
    }
  }

  private saveToStorage(): void {
    localStorage.setItem('users_data', JSON.stringify(this.users));
  }

  getUsers(filter: string = ''): Observable<User[]> {
    const filtered = this.users.filter((u) =>
      u.nome.toLowerCase().includes(filter.toLowerCase())
    );
    return of([...filtered]).pipe(delay(500));
  }

  getUserById(id: number): Observable<User> {
    const user = this.users.find((u) => u.id === id);
    if (!user) {
      return throwError(() => new Error(`Usuário ${id} não encontrado`));
    }
    return of({ ...user }).pipe(delay(300));
  }

  createUser(dto: CreateUserDto): Observable<User> {
    const newUser: User = { ...dto, id: this.nextId++ };
    this.users.push(newUser);
    this.saveToStorage();
    return of({ ...newUser }).pipe(delay(500));
  }

  updateUser(id: number, dto: CreateUserDto): Observable<User> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) {
      return throwError(() => new Error(`Usuário ${id} não encontrado`));
    }
    this.users[index] = { ...dto, id };
    this.saveToStorage();
    return of({ ...this.users[index] }).pipe(delay(500));
  }
}
