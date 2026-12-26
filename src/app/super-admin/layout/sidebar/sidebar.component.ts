import { Component } from '@angular/core';
import { TestingService } from 'src/app/State/Customer/testing.service';

@Component({
  selector: 'app-super-admin-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SuperAdminSidebarComponent {
  readonly navItems = [
    { icon: '👥', label: 'Users', route: '/super-admin/users' },
    { icon: '✂️', label: 'Services' },
    { icon: '▥', label: 'Reports' },
    { icon: '⚙️', label: 'Settings' }
  ];

  constructor(public testingService: TestingService) {}
}
