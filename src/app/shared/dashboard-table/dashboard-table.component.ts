import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-dashboard-table',
  templateUrl: './dashboard-table.component.html',
  styleUrls: ['./dashboard-table.component.scss']
})
export class DashboardTableComponent {

  @Input() columns: {
  key: string;
  label: string;
  type?: string;
  variant?: string;
  actionText?: string;
}[] = [];

  @Input() data: any[] = [];
  @Input() clickableRows = false;
  @Output() rowSelected = new EventEmitter<any>();
  @Output() shiftToggled = new EventEmitter<any>();
  @Output() actionClicked = new EventEmitter<{ action: string; row: any }>();

}
