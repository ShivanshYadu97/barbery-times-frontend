import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-card',
  templateUrl: './status-card.component.html',
  styleUrls: ['./status-card.component.scss']
})
export class StatusCardComponent {
  @Input() icon = '';
  @Input() value: string | number = '';
  @Input() label = '';
  @Input() type: 'queue' | 'time' = 'queue';
  @Input() diceRoll = false;
  @Input() alert = false;
}
