import { Component } from '@angular/core';
import { TestingService } from 'src/app/State/Customer/testing.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {
  constructor(public testingService: TestingService) {}
}
