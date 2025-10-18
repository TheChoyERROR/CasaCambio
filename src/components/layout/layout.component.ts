import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterModule } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, Plus, CreditCard, ShieldCheck, LogOut, User as UserIcon } from 'lucide-angular';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule, LucideAngularModule],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent {
  readonly LayoutDashboard = LayoutDashboard;
  readonly Plus = Plus;
  readonly CreditCard = CreditCard;
  readonly ShieldCheck = ShieldCheck;
  readonly LogOut = LogOut;
  readonly UserIcon = UserIcon;

  currentUser = this.authService.currentUser;
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  logout(): void {
    this.authService.logout();
  }
}
