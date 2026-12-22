import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { BarberAdminService } from 'src/app/State/Barber-Admin/barber-admin.service';
import { BarberAdminState } from 'src/app/State/Barber-Admin/barber-admin.reducer';
import { TestingService } from 'src/app/State/Customer/testing.service';

interface Barber {
  id: number;
  name: string;
  email: string;
  phone: string;
  active: boolean;
  shiftActive?: boolean;
}

type BarberFilter = 'ALL' | 'ON_SHIFT' | 'OFF_SHIFT';

@Component({
  selector: 'app-manage-barbers',
  templateUrl: './manage-barbers.component.html',
  styleUrls: ['./manage-barbers.component.scss']
})
export class ManageBarbersComponent implements OnInit, OnDestroy {
  readonly shopId = this.testingService.shopId;

  barbers: Barber[] = [];
  loading = true;
  error = '';
  editingBarber: Barber | null = null;

  newBarber = {
    name: '',
    email: '',
    phone: ''
  };

  searchTerm = '';
  filter: BarberFilter = 'ALL';
  private stateSubscription = new Subscription();

  constructor(
    private testingService: TestingService,
    private barberAdminService: BarberAdminService,
    private store: Store<{ barberAdmin: BarberAdminState }>
  ) {}

  ngOnInit(): void {
    this.stateSubscription.add(
      this.store.select((state) => state.barberAdmin).subscribe((state) => {
        this.barbers = state.barbers;
        this.loading = state.loading;
        this.error = state.error || '';
      })
    );

    this.barberAdminService.getBarbersByShop(this.shopId);
  }

  get onShiftCount(): number {
    return this.barbers.filter((barber) => barber.shiftActive).length;
  }

  get offShiftCount(): number {
    return this.barbers.length - this.onShiftCount;
  }

  get filteredBarbers(): Barber[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.barbers.filter((barber) => {
      const matchesFilter = this.filter === 'ALL'
        || (this.filter === 'ON_SHIFT' && barber.shiftActive)
        || (this.filter === 'OFF_SHIFT' && !barber.shiftActive);
      const matchesSearch = !term
        || barber.name.toLowerCase().includes(term)
        || barber.email.toLowerCase().includes(term)
        || barber.phone.toLowerCase().includes(term);
      return matchesFilter && matchesSearch;
    });
  }

  saveBarber(): void {
    const name = this.newBarber.name.trim();
    const email = this.newBarber.email.trim();
    const phone = this.newBarber.phone.trim();
    if (!name || !email || !phone) return;

    if (this.editingBarber) {
      this.barberAdminService.updateBarber(this.editingBarber.id, {
        name,
        email,
        phone,
        active: this.editingBarber.active
      });
    } else {
      this.barberAdminService.createBarber(this.shopId, {
        name,
        email,
        phone
      });
    }

    this.cancelEdit();
    this.filter = 'ALL';
    this.searchTerm = '';
  }

  editBarber(barber: Barber): void {
    this.editingBarber = barber;
    this.newBarber = {
      name: barber.name,
      email: barber.email,
      phone: barber.phone
    };
    this.error = '';
  }

  cancelEdit(): void {
    this.editingBarber = null;
    this.newBarber = { name: '', email: '', phone: '' };
  }

  toggleBarber(barber: Barber): void {
    this.barberAdminService.updateBarber(barber.id, {
      name: barber.name,
      email: barber.email,
      phone: barber.phone,
      active: !barber.active
    });
  }

  deleteBarber(barberId: number): void {
    this.barberAdminService.deleteBarber(barberId);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  ngOnDestroy(): void {
    this.stateSubscription.unsubscribe();
  }
}
