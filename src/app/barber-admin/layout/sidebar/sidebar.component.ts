import { Component } from '@angular/core';
import { TestingService } from 'src/app/State/Customer/testing.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  constructor(public testingService: TestingService) {}
}
