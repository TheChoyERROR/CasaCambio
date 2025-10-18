export interface User {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  telefono: string;
  tipoDocumento: 'DNI' | 'CE' | 'Pasaporte';
  numeroDocumento: string;
  role: 'cliente' | 'admin';
  fechaRegistro: Date;
}

export interface CuentaBancaria {
  id: string;
  userId: string;
  banco: string;
  tipoCuenta: 'Ahorro' | 'Corriente';
  numeroCuenta: string;
  cci: string;
  moneda: 'PEN' | 'USD';
  titular: string;
  esPrincipal: boolean;
}

export interface SolicitudCambio {
  id: string;
  userId: string;
  fechaSolicitud: Date;
  monedaOrigen: 'PEN' | 'USD';
  monedaDestino: 'PEN' | 'USD';
  montoOrigen: number;
  montoDestino: number;
  tipoCambio: number;
  cuentaOrigen: CuentaBancaria;
  cuentaDestino: CuentaBancaria;
  comprobante?: string;
  estado: 'pendiente' | 'aprobada' | 'rechazada';
  comentarioAdmin?: string;
  fechaAprobacion?: Date;
}

export interface TipoCambio {
  moneda: string;
  compra: number;
  venta: number;
  fecha: Date;
}
