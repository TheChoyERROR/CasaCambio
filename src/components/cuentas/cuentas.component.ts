import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, Plus, Edit, Trash2, Landmark, CreditCard, Star } from 'lucide-angular';
import { CuentaService } from '../../services/cuenta.service';
import { AuthService } from '../../services/auth.service';
import { CuentaBancaria } from '../../models/user.model';

@Component({
  selector: 'app-cuentas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './cuentas.component.html',
  styleUrls: ['./cuentas.component.css']
})
export class CuentasComponent implements OnInit {
  readonly Plus = Plus;
  readonly Edit = Edit;
  readonly Trash2 = Trash2;
  readonly Landmark = Landmark;
  readonly CreditCard = CreditCard;
  readonly Star = Star;

  cuentas = signal<CuentaBancaria[]>([]);
  showForm = signal(false);
  isEditing = signal(false);
  cuentaForm: FormGroup;
  currentUserId: string | undefined;
  cuentaToEditId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private cuentaService: CuentaService,
    private authService: AuthService
  ) {
    this.cuentaForm = this.fb.group({
      banco: ['', Validators.required],
      tipoCuenta: ['Ahorro', Validators.required],
      numeroCuenta: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      cci: ['', [Validators.required, Validators.pattern(/^\d{20}$/)]],
      moneda: ['PEN', Validators.required],
      esPrincipal: [false]
    });
  }

  ngOnInit(): void {
    this.currentUserId = this.authService.currentUser()?.id;
    this.loadCuentas();
  }

  loadCuentas(): void {
    if (this.currentUserId) {
      this.cuentas.set(this.cuentaService.getCuentasByUserId(this.currentUserId));
    }
  }

  toggleForm(open: boolean): void {
    this.showForm.set(open);
    if (!open) {
      this.isEditing.set(false);
      this.cuentaForm.reset({ tipoCuenta: 'Ahorro', moneda: 'PEN', esPrincipal: false });
      this.cuentaToEditId = null;
    }
  }

  editCuenta(cuenta: CuentaBancaria): void {
    this.isEditing.set(true);
    this.cuentaToEditId = cuenta.id;
    this.cuentaForm.patchValue(cuenta);
    this.showForm.set(true);
  }

  deleteCuenta(id: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta cuenta?')) {
      this.cuentaService.deleteCuenta(id);
      this.loadCuentas();
    }
  }

  onSubmit(): void {
    if (this.cuentaForm.invalid || !this.currentUserId) return;

    const formValue = this.cuentaForm.value;
    const user = this.authService.currentUser();
    const titular = `${user?.nombre} ${user?.apellido}`;

    if (this.isEditing() && this.cuentaToEditId) {
      this.cuentaService.updateCuenta(this.cuentaToEditId, formValue);
    } else {
      const newCuenta: Omit<CuentaBancaria, 'id'> = {
        ...formValue,
        userId: this.currentUserId,
        titular
      };
      this.cuentaService.addCuenta(newCuenta);
    }

    this.loadCuentas();
    this.toggleForm(false);
  }
}
