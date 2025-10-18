import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, TrendingUp, History, Plus } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { SolicitudService } from '../../services/solicitud.service';
import { SolicitudCambio } from '../../models/user.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, DatePipe, CurrencyPipe],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  readonly TrendingUp = TrendingUp;
  readonly History = History;
  readonly Plus = Plus;

  currentUser = this.authService.currentUser;
  tipoCambio = this.exchangeRateService.tipoCambioActual;
  solicitudes = signal<SolicitudCambio[]>([]);
  
  solicitudesPendientes = computed(() => 
    this.solicitudes().filter(s => s.estado === 'pendiente').length
  );

  totalEnviadoUSD = computed(() => this.calculateTotal('USD'));
  totalEnviadoPEN = computed(() => this.calculateTotal('PEN'));

  constructor(
    private authService: AuthService,
    private exchangeRateService: ExchangeRateService,
    private solicitudService: SolicitudService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadSolicitudes();
  }

  private loadSolicitudes(): void {
    const userId = this.currentUser()?.id;
    if (userId) {
      this.solicitudes.set(this.solicitudService.getSolicitudesByUserId(userId).sort((a, b) => new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime()));
    }
  }

  private calculateTotal(moneda: 'PEN' | 'USD'): number {
    return this.solicitudes()
      .filter(s => s.monedaOrigen === moneda && s.estado === 'aprobada')
      .reduce((acc, s) => acc + s.montoOrigen, 0);
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  getEstadoClass(estado: string): string {
    const classes: { [key: string]: string } = {
      'pendiente': 'estado-pendiente',
      'aprobada': 'estado-aprobada',
      'rechazada': 'estado-rechazada'
    };
    return classes[estado] || '';
  }

  getEstadoText(estado: string): string {
    const texts: { [key: string]: string } = {
      'pendiente': 'Pendiente',
      'aprobada': 'Aprobada',
      'rechazada': 'Rechazada'
    };
    return texts[estado] || estado;
  }
}
