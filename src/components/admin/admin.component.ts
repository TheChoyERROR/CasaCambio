import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { LucideAngularModule, Check, X, Clock, User, Banknote, FileText } from 'lucide-angular';
import { SolicitudService } from '../../services/solicitud.service';
import { SolicitudCambio } from '../../models/user.model';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, DatePipe, LucideAngularModule, CurrencyPipe],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {
  readonly Check = Check;
  readonly X = X;
  readonly Clock = Clock;
  readonly User = User;
  readonly Banknote = Banknote;
  readonly FileText = FileText;

  solicitudes = signal<SolicitudCambio[]>([]);
  selectedSolicitud = signal<SolicitudCambio | null>(null);
  showRechazoModal = signal(false);
  comentarioRechazo = signal('');

  constructor(private solicitudService: SolicitudService) {}

  ngOnInit(): void {
    this.loadSolicitudes();
  }

  loadSolicitudes(): void {
    const allSolicitudes = this.solicitudService.getAllSolicitudes();
    this.solicitudes.set(allSolicitudes.sort((a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime()));
  }

  aprobarSolicitud(id: string): void {
    this.solicitudService.updateSolicitud(id, 'aprobada');
    this.loadSolicitudes();
  }

  openRechazoModal(solicitud: SolicitudCambio): void {
    this.selectedSolicitud.set(solicitud);
    this.showRechazoModal.set(true);
  }

  closeRechazoModal(): void {
    this.showRechazoModal.set(false);
    this.comentarioRechazo.set('');
    this.selectedSolicitud.set(null);
  }

  onRechazoInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.comentarioRechazo.set(target.value);
  }

  confirmarRechazo(): void {
    const solicitud = this.selectedSolicitud();
    if (solicitud) {
      this.solicitudService.updateSolicitud(solicitud.id, 'rechazada', this.comentarioRechazo());
      this.loadSolicitudes();
      this.closeRechazoModal();
    }
  }

  getEstadoClass(estado: string): string {
    const classes: { [key: string]: string } = {
      'pendiente': 'estado-pendiente',
      'aprobada': 'estado-aprobada',
      'rechazada': 'estado-rechazada'
    };
    return classes[estado] || '';
  }
}
