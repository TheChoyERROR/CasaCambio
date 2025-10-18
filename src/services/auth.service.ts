import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  currentUser = signal<User | undefined>(undefined);
  isAuthenticated = signal<boolean>(false);

  constructor(private router: Router) {
    this.checkStoredUser();
  }

  private checkStoredUser(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      this.currentUser.set(user);
      this.isAuthenticated.set(true);
    }
  }

  login(email: string, password: string): boolean {
    const users = this.getStoredUsers();
    const user = users.find(u => u.email === email);

    if (user) {
      this.currentUser.set(user);
      this.isAuthenticated.set(true);
      localStorage.setItem('currentUser', JSON.stringify(user));
      
      if (user.role === 'admin') {
        this.router.navigate(['/admin']);
      } else {
        this.router.navigate(['/dashboard']);
      }
      return true;
    }
    return false;
  }

  register(userData: Partial<User>): boolean {
    const users = this.getStoredUsers();
    
    if (users.find(u => u.email === userData.email)) {
      return false;
    }

    const newUser: User = {
      id: this.generateId(),
      email: userData.email!,
      nombre: userData.nombre!,
      apellido: userData.apellido!,
      telefono: userData.telefono!,
      tipoDocumento: userData.tipoDocumento!,
      numeroDocumento: userData.numeroDocumento!,
      role: 'cliente',
      fechaRegistro: new Date()
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return true;
  }

  logout(): void {
    this.currentUser.set(undefined);
    this.isAuthenticated.set(false);
    localStorage.removeItem('currentUser');
    this.router.navigate(['/']);
  }

  private getStoredUsers(): User[] {
    const stored = localStorage.getItem('users');
    if (!stored) {
      const adminUser: User = {
        id: 'admin-001',
        email: 'admin@casacambio.com',
        nombre: 'Administrador',
        apellido: 'Sistema',
        telefono: '999999999',
        tipoDocumento: 'DNI',
        numeroDocumento: '12345678',
        role: 'admin',
        fechaRegistro: new Date()
      };
      localStorage.setItem('users', JSON.stringify([adminUser]));
      return [adminUser];
    }
    return JSON.parse(stored);
  }

  private generateId(): string {
    return 'user-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'admin';
  }
}
