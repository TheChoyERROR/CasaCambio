import { Injectable, signal } from '@angular/core';
import { SolicitudCambio } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {
  solicitudes = signal<SolicitudCambio[]>([]);

  constructor() {
    this.loadSolicitudes();
  }

  private loadSolicitudes(): void {
    const stored = localStorage.getItem('solicitudes');
    if (stored) {
      this.solicitudes.set(JSON.parse(stored).map((s: any) => ({
        ...s,
        fechaSolicitud: new Date(s.fechaSolicitud),
        fechaAprobacion: s.fechaAprobacion ? new Date(s.fechaAprobacion) : undefined
      })));
    }
  }

  getSolicitudesByUserId(userId: string): SolicitudCambio[] {
    return this.solicitudes().filter(s => s.userId === userId);
  }

  getAllSolicitudes(): SolicitudCambio[] {
    return this.solicitudes();
  }

  createSolicitud(solicitud: Omit<SolicitudCambio, 'id' | 'fechaSolicitud' | 'estado'>): void {
    const newSolicitud: SolicitudCambio = {
      ...solicitud,
      id: this.generateId(),
      fechaSolicitud: new Date(),
      estado: 'pendiente'
    };

    const updatedSolicitudes = [...this.solicitudes(), newSolicitud];
    this.solicitudes.set(updatedSolicitudes);
    localStorage.setItem('solicitudes', JSON.stringify(updatedSolicitudes));
  }

  updateSolicitud(id: string, estado: 'aprobada' | 'rechazada', comentario?: string): void {
    const updatedSolicitudes = this.solicitudes().map(s => 
      s.id === id ? { 
        ...s, 
        estado, 
        comentarioAdmin: comentario,
        fechaAprobacion: new Date()
      } : s
    );
    this.solicitudes.set(updatedSolicitudes);
    localStorage.setItem('solicitudes', JSON.stringify(updatedSolicitudes));
  }

  private generateId(): string {
    return 'sol-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
  }
}
