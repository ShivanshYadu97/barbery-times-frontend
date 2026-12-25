import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TestingService } from 'src/app/State/Customer/testing.service';

@Component({
  selector: 'app-super-admin-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class SuperAdminHeaderComponent {
  constructor(
    public testingService: TestingService,
    private router: Router
  ) {}

  get title(): string {
    return this.router.url.includes('/shops') ? 'Shops' : 'Super Admin Dashboard';
  }

  get subtitle(): string {
    return this.router.url.includes('/shops')
      ? 'Review and manage registered barber shops'
      : 'Platform overview and management';
  }
}
