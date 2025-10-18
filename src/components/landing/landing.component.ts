import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LucideAngularModule, DollarSign, Shield, Zap, TrendingUp, Users, Award } from 'lucide-angular';
import { ExchangeRateService } from '../../services/exchange-rate.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.css']
})
export class LandingComponent {
  readonly DollarSign = DollarSign;
  readonly Shield = Shield;
  readonly Zap = Zap;
  readonly TrendingUp = TrendingUp;
  readonly Users = Users;
  readonly Award = Award;

  tipoCambio = this.exchangeRateService.tipoCambioActual;

  constructor(
    private router: Router,
    private exchangeRateService: ExchangeRateService
  ) {}

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }
}
