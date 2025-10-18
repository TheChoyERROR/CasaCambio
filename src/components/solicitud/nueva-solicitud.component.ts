import { Component, OnInit, signal, computed, effect } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, ArrowRightLeft, UploadCloud, CheckCircle } from 'lucide-angular';
import { ExchangeRateService } from '../../services/exchange-rate.service';
import { CuentaService } from '../../services/cuenta.service';
import { SolicitudService } from '../../services/solicitud.service';
import { AuthService } from '../../services/auth.service';
import { CuentaBancaria } from '../../models/user.model';

@Component({
  selector: 'app-nueva-solicitud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe, LucideAngularModule],
  templateUrl: './nueva-solicitud.component.html',
  styleUrls: ['./nueva-solicitud.component.css']
})
export class NuevaSolicitudComponent implements OnInit {
  readonly ArrowRightLeft = ArrowRightLeft;
  readonly UploadCloud = UploadCloud;
  readonly CheckCircle = CheckCircle;

  solicitudForm: FormGroup;
  tipoCambio = this.exchangeRateService.tipoCambioActual;
  cuentas = signal<CuentaBancaria[]>([]);
  
  cuentasPEN = computed(() => this.cuentas().filter(c => c.moneda === 'PEN'));
  cuentasUSD = computed(() => this.cuentas().filter(c => c.moneda === 'USD'));

  fileName = signal<string | null>(null);
  success = signal(false);

  constructor(
    private fb: FormBuilder,
    private exchangeRateService: ExchangeRateService,
    private cuentaService: CuentaService,
    private solicitudService: SolicitudService,
    private authService: AuthService,
    private router: Router
  ) {
    this.solicitudForm = this.fb.group({
      montoEnviar: [1000, [Validators.required, Validators.min(1)]],
      monedaEnviar: ['USD', Validators.required],
      montoRecibir: [0, Validators.required],
      monedaRecibir: ['PEN', Validators.required],
      cuentaOrigenId: ['', Validators.required],
      cuentaDestinoId: ['', Validators.required],
      comprobante: [null, Validators.required]
    });

    effect(() => {
      this.recalculate();
    }, { allowSignalWrites: true });

    this.solicitudForm.get('montoEnviar')?.valueChanges.subscribe(() => this.recalculate());
    this.solicitudForm.get('monedaEnviar')?.valueChanges.subscribe(() => this.swapCurrencies());
  }

  ngOnInit(): void {
    const userId = this.authService.currentUser()?.id;
    if (userId) {
      this.cuentas.set(this.cuentaService.getCuentasByUserId(userId));
    }
  }

  recalculate(): void {
    const { montoEnviar, monedaEnviar } = this.solicitudForm.value;
    if (montoEnviar > 0) {
      const tipo = monedaEnviar === 'USD' ? 'venta' : 'compra';
      const montoRecibir = this.exchangeRateService.calcularCambio(montoEnviar, tipo);
      this.solicitudForm.get('montoRecibir')?.setValue(montoRecibir, { emitEvent: false });
    }
  }

  swapCurrencies(): void {
    const { monedaEnviar } = this.solicitudForm.value;
    const nuevaMonedaRecibir = monedaEnviar === 'USD' ? 'PEN' : 'USD';
    this.solicitudForm.get('monedaRecibir')?.setValue(nuevaMonedaRecibir, { emitEvent: false });
    this.recalculate();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      this.fileName.set(file.name);
      this.solicitudForm.patchValue({ comprobante: file });
    }
  }

  onSubmit(): void {
    if (this.solicitudForm.invalid) return;

    const form = this.solicitudForm.value;
    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    const cuentaOrigen = this.cuentas().find(c => c.id === form.cuentaOrigenId);
    const cuentaDestino = this.cuentas().find(c => c.id === form.cuentaDestinoId);
    if (!cuentaOrigen || !cuentaDestino) return;

    this.solicitudService.createSolicitud({
      userId,
      monedaOrigen: form.monedaEnviar,
      monedaDestino: form.monedaRecibir,
      montoOrigen: form.montoEnviar,
      montoDestino: form.montoRecibir,
      tipoCambio: this.tipoCambio().venta, // Simplified for now
      cuentaOrigen,
      cuentaDestino,
      comprobante: this.fileName() ?? undefined,
    });

    this.success.set(true);
    setTimeout(() => this.router.navigate(['/dashboard']), 3000);
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }
}
