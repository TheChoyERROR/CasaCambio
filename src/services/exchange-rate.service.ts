import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TipoCambio } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class ExchangeRateService {
  tipoCambioActual = signal<TipoCambio>({
    moneda: 'USD',
    compra: 3.72,
    venta: 3.76,
    fecha: new Date()
  });

  constructor(private http: HttpClient) {
    this.loadExchangeRates();
    setInterval(() => this.loadExchangeRates(), 60000);
  }

  private loadExchangeRates(): void {
    const variation = (Math.random() - 0.5) * 0.02;
    const baseRate = 3.74;
    const spread = 0.04;

    this.tipoCambioActual.set({
      moneda: 'USD',
      compra: Number((baseRate + variation - spread / 2).toFixed(3)),
      venta: Number((baseRate + variation + spread / 2).toFixed(3)),
      fecha: new Date()
    });
  }

  calcularCambio(monto: number, tipo: 'compra' | 'venta'): number {
    const rate = tipo === 'compra' ? this.tipoCambioActual().compra : this.tipoCambioActual().venta;
    return Number((monto * rate).toFixed(2));
  }
}
