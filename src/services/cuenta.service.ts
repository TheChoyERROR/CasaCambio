import { Injectable, signal } from '@angular/core';
import { CuentaBancaria } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class CuentaService {
  cuentas = signal<CuentaBancaria[]>([]);

  constructor() {
    this.loadCuentas();
  }

  private loadCuentas(): void {
    const stored = localStorage.getItem('cuentas');
    if (stored) {
      this.cuentas.set(JSON.parse(stored));
    }
  }

  getCuentasByUserId(userId: string): CuentaBancaria[] {
    return this.cuentas().filter(c => c.userId === userId);
  }

  addCuenta(cuenta: Omit<CuentaBancaria, 'id'>): void {
    const newCuenta: CuentaBancaria = {
      ...cuenta,
      id: this.generateId()
    };

    const updatedCuentas = [...this.cuentas(), newCuenta];
    this.cuentas.set(updatedCuentas);
    localStorage.setItem('cuentas', JSON.stringify(updatedCuentas));
  }

  updateCuenta(id: string, updates: Partial<CuentaBancaria>): void {
    const updatedCuentas = this.cuentas().map(c => 
      c.id === id ? { ...c, ...updates } : c
    );
    this.cuentas.set(updatedCuentas);
    localStorage.setItem('cuentas', JSON.stringify(updatedCuentas));
  }

  deleteCuenta(id: string): void {
    const updatedCuentas = this.cuentas().filter(c => c.id !== id);
    this.cuentas.set(updatedCuentas);
    localStorage.setItem('cuentas', JSON.stringify(updatedCuentas));
  }

  private generateId(): string {
    return 'cuenta-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
}
