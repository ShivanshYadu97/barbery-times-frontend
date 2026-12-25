import { Component } from '@angular/core';
import { TestingService } from 'src/app/State/Customer/testing.service';

@Component({
  selector: 'app-super-admin-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  readonly shopColumns = [
    { key: 'name', label: 'Shop', type: 'barber' },
    { key: 'owner', label: 'Owner', type: 'text' },
    { key: 'barbers', label: 'Barbers', type: 'text' },
    { key: 'status', label: 'Status', type: 'status' },
    { key: 'joined', label: 'Joined', type: 'text' }
  ];

  constructor(public testingService: TestingService) {}

  get stats() {
    return this.testingService.superAdminDashboardStats;
  }

  get activityPoints(): string {
    return this.activityChartDots.map((point) => `${point.x},${point.y}`).join(' ');
  }

  get activityChartDots(): { x: number; y: number }[] {
    const values = this.testingService.superAdminActivityValues;
    const max = Math.max(...values);
    const min = Math.min(...values);
    const range = Math.max(1, max - min);

    return values.map((value, index) => ({
      x: 24 + index * (552 / Math.max(1, values.length - 1)),
      y: 172 - ((value - min) / range) * 130
    }));
  }

  get activityAreaPoints(): string {
    return `24,180 ${this.activityPoints} 576,180`;
  }
}
