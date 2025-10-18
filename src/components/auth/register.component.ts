import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, DollarSign, User, Mail, Phone, CreditCard, Lock, CheckCircle, AlertCircle } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  readonly DollarSign = DollarSign;
  readonly User = User;
  readonly Mail = Mail;
  readonly Phone = Phone;
  readonly CreditCard = CreditCard;
  readonly Lock = Lock;
  readonly CheckCircle = CheckCircle;
  readonly AlertCircle = AlertCircle;

  registerForm: FormGroup;
  successMessage = signal<boolean>(false);
  errorMessage = signal<string>('');

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telefono: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      tipoDocumento: ['DNI', Validators.required],
      numeroDocumento: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      if (this.registerForm.value.password !== this.registerForm.value.confirmPassword) {
        this.errorMessage.set('Las contraseñas no coinciden');
        return;
      }

      const success = this.authService.register(this.registerForm.value);
      
      if (success) {
        this.successMessage.set(true);
        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 2000);
      } else {
        this.errorMessage.set('El correo ya está registrado');
      }
    }
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }
}
