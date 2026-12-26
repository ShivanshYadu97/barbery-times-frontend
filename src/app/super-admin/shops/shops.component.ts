import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter, skip, Subscription, take } from 'rxjs';
import { ShopService } from 'src/app/State/Shop/shop.service';
import { ShopState } from 'src/app/State/Shop/shop.reducer';
import { TestingService } from 'src/app/State/Customer/testing.service';
import { BarberAdminService } from 'src/app/State/Barber-Admin/barber-admin.service';
import { BarberAdminState } from 'src/app/State/Barber-Admin/barber-admin.reducer';
import { BarberService } from 'src/app/State/Barber/barber.service';

interface ShopRow {
  shopId?: number;
  name: string;
  owner: string;
  city: string;
  barbers: number;
  status: string;
  isOpen: boolean;
  initials: string;
}

@Component({
  selector: 'app-super-admin-shops',
  templateUrl: './shops.component.html',
  styleUrls: ['./shops.component.scss']
})
export class ShopsComponent implements OnInit, OnDestroy {
  readonly columns = [
    { key: 'name', label: 'Shop', type: 'barber' },
    { key: 'owner', label: 'Owner', type: 'text' },
    { key: 'city', label: 'Location', type: 'text' },
    { key: 'barbers', label: 'Barbers', type: 'text' },
    { key: 'status', label: 'Status', type: 'status' }
  ];
  readonly barberColumns = [
    { key: 'name', label: 'Barber', type: 'barber' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'shiftStatus', label: 'Shift Status', type: 'status' }
  ];
  readonly barberDetailColumns = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'name', label: 'Barber', type: 'barber' },
    { key: 'email', label: 'Email', type: 'text' },
    { key: 'phone', label: 'Phone', type: 'text' },
    { key: 'shiftActive', label: 'Shift Status', type: 'shift-toggle' },
    { key: 'shiftStartedAt', label: 'Shift Started At', type: 'date' },
    { key: 'activeStatus', label: 'Active', type: 'text' },
    { key: 'edit', label: 'Edit', type: 'action' },
    { key: 'delete', label: 'Delete', type: 'action', variant: 'danger' }
  ];
  readonly serviceColumns = [
    { key: 'id', label: 'ID', type: 'text' },
    { key: 'name', label: 'Service Name', type: 'text' },
    { key: 'priceDisplay', label: 'Price', type: 'text' },
    { key: 'description', label: 'Description', type: 'text' },
    { key: 'durationDisplay', label: 'Duration', type: 'text' },
    { key: 'activeStatus', label: 'Active', type: 'status' },
    { key: 'edit', label: 'Edit', type: 'action' },
    { key: 'delete', label: 'Delete', type: 'action', variant: 'danger' }
  ];

  shops: ShopRow[] = [];
  loading = false;
  error = '';
  searchTerm = '';
  statusFilter = 'ALL';
  cityFilter = 'ALL';
  currentPage = 1;
  readonly pageSize = 5;

  showAddShopDialog = false;
  selectedShop: ShopRow | null = null;
  editingShop: ShopRow | null = null;
  showBarbers = false;
  showServices = false;
  barbers: any[] = [];
  barberLoading = false;
  barberError = '';
  selectedBarber: any = null;
  barberDetailLoading = false;
  private barberDetailSubscription?: Subscription;
  showAddBarberDialog = false;
  addingBarber = false;
  addBarberError = '';
  newBarber = { name: '', email: '', phone: '' };
  showEditBarberDialog = false;
  updatingBarber = false;
  editBarberError = '';
  editingBarber: any = null;
  editBarberForm = { name: '', email: '', phone: '' };
  deletingBarber = false;
  barberActionError = '';
  services: any[] = [];
  servicesLoading = false;
  servicesError = '';
  isServiceFormOpen = false;
  isServiceEditMode = false;
  selectedService: any = null;
  private servicesSubscription?: Subscription;
  newShop = { name: '', owner: '', city: '', barbers: 1 };
  private shopSubscription = new Subscription();

  constructor(
    public testingService: TestingService,
    private shopService: ShopService,
    private store: Store<{ shop: ShopState; barberAdmin: BarberAdminState }>,
    private barberAdminService: BarberAdminService,
    private barberService: BarberService
  ) {}

  ngOnInit(): void {
    this.shopSubscription = this.store.select((state) => state.shop).subscribe((state) => {
      this.loading = state.loading;
      this.error = state.error ? String(state.error) : '';
      this.shops = (state.shops ?? []).map((shop) => this.mapShop(shop));
      if (this.selectedShop && this.editingShop && state.error) {
        this.editingShop.isOpen = this.selectedShop.isOpen;
      } else if (this.selectedShop && !state.loading) {
        const updatedShop = this.shops.find((shop) => shop.shopId === this.selectedShop?.shopId);
        if (updatedShop) {
          this.selectedShop = { ...updatedShop };
          this.editingShop = { ...this.editingShop, isOpen: updatedShop.isOpen } as ShopRow;
        }
      }
      this.currentPage = Math.min(this.currentPage, this.pageCount);
    });

    this.shopService.getShops();
  }

  ngOnDestroy(): void {
    this.shopSubscription.unsubscribe();
    this.barberDetailSubscription?.unsubscribe();
    this.servicesSubscription?.unsubscribe();
  }

  get cityOptions(): string[] {
    return [...new Set(this.shops.map((shop) => shop.city))].sort();
  }

  get filteredShops(): ShopRow[] {
    const term = this.searchTerm.trim().toLowerCase();
    return this.shops.filter((shop) => {
      const matchesTerm = !term
        || shop.name.toLowerCase().includes(term)
        || shop.owner.toLowerCase().includes(term);
      const matchesStatus = this.statusFilter === 'ALL' || shop.status === this.statusFilter;
      const matchesCity = this.cityFilter === 'ALL' || shop.city === this.cityFilter;
      return matchesTerm && matchesStatus && matchesCity;
    });
  }

  get visibleShops(): ShopRow[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredShops.slice(start, start + this.pageSize);
  }

  get pageCount(): number {
    return Math.max(1, Math.ceil(this.filteredShops.length / this.pageSize));
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredShops.length);
  }

  get pages(): number[] {
    return Array.from({ length: this.pageCount }, (_, index) => index + 1);
  }

  get summaryCards() {
    return [
      { icon: '🏪', title: 'Total Shops', value: String(this.shops.length) },
      { icon: '✅', title: 'Active Shops', value: String(this.shops.filter((shop) => shop.status === 'Active').length) },
      { icon: '🕒', title: 'Pending Review', value: String(this.shops.filter((shop) => shop.status === 'Pending').length) }
    ];
  }

  private mapShop(shop: any): ShopRow {
    const name = String(shop?.name ?? shop?.shopName ?? 'Unnamed shop');
    const owner = shop?.ownerName
      ?? shop?.owner?.name
      ?? shop?.adminName
      ?? shop?.user?.name
      ?? '—';
    const city = shop?.city
      ?? shop?.address?.city
      ?? shop?.location
      ?? '—';
    const explicitStatus = String(shop?.status ?? shop?.accountStatus ?? '').toLowerCase();
    const statusMap: Record<string, string> = {
      active: 'Active',
      open: 'Active',
      pending: 'Pending',
      suspended: 'Suspended',
      closed: 'Closed'
    };
    const status = statusMap[explicitStatus]
      ?? (shop?.active === false ? 'Suspended'
        : shop?.isOpen === false ? 'Closed' : 'Active');
    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');

    return {
      shopId: Number(shop?.id ?? shop?.shopId) || undefined,
      name,
      owner: String(owner),
      city: String(city),
      barbers: Number(shop?.barberCount ?? shop?.barbers?.length ?? 0),
      status,
      isOpen: Boolean(shop?.isOpen ?? shop?.open ?? status === 'Active'),
      initials
    };
  }

  updateFilters(): void {
    this.currentPage = 1;
  }

  openShop(shop: ShopRow): void {
    this.selectedShop = { ...shop };
    this.editingShop = { ...shop };
    this.showBarbers = false;
    this.showServices = false;
  }

  backToList(): void {
    this.selectedShop = null;
    this.editingShop = null;
  }

  showShopBarbers(): void {
    if (!this.editingShop?.shopId) return;
    this.showBarbers = true;
    this.showServices = false;
    this.selectedBarber = null;
    this.barberLoading = true;
    this.barberError = '';
    this.shopSubscription.add(this.store.select((state) => state.barberAdmin).subscribe((state) => {
      this.barberLoading = state.loading;
      this.barberError = state.error ? String(state.error) : '';
      this.barbers = (state.barbers ?? []).map((barber: any) => ({
        ...barber,
        barberId: Number(barber.id ?? barber.barberId),
        initials: (barber.name ?? '').split(/\s+/).slice(0, 2).map((part: string) => part[0]?.toUpperCase()).join(''),
        shiftStatus: barber.shiftActive ? 'On-Shift' : 'Off-Shift'
      }));
    }));
    this.barberAdminService.getBarbersByShop(this.editingShop.shopId);
  }

  showShopServices(): void {
    const shopId = Number(this.editingShop?.shopId);
    if (!shopId) return;

    this.showServices = true;
    this.showBarbers = false;
    this.selectedBarber = null;
    this.servicesLoading = true;
    this.servicesError = '';
    this.servicesSubscription?.unsubscribe();

    let previousServices: any[] | null = null;
    this.servicesSubscription = this.store.select((state) => state.barberAdmin).subscribe((state) => {
      this.services = (state.services ?? []).map((service: any) => this.mapService(service));
      if (state.error) {
        this.servicesError = String(state.error);
        this.servicesLoading = false;
      } else if (previousServices !== null && state.services !== previousServices) {
        this.servicesLoading = false;
      }
      previousServices = state.services;
    });

    this.barberAdminService.getServicesByShop(shopId);
  }

  private mapService(service: any): any {
    return {
      ...service,
      priceDisplay: `₹${service.price ?? 0}`,
      durationDisplay: `${service.durationMinutes ?? 0} min`,
      active: Boolean(service.active),
      activeStatus: service.active ? 'Active' : 'Inactive'
    };
  }

  backToShopDetails(): void {
    this.showBarbers = false;
    this.showServices = false;
    this.selectedBarber = null;
    this.servicesSubscription?.unsubscribe();
  }

  addShopService(): void {
    this.isServiceEditMode = false;
    this.selectedService = null;
    this.isServiceFormOpen = true;
  }

  editShopService(service: any): void {
    this.isServiceEditMode = true;
    this.selectedService = service;
    this.isServiceFormOpen = true;
  }

  closeServiceForm(): void {
    this.isServiceFormOpen = false;
    this.isServiceEditMode = false;
    this.selectedService = null;
  }

  saveShopService(formData: any): void {
    const shopId = Number(this.editingShop?.shopId);
    if (!shopId) return;

    const payload = {
      shopId,
      name: formData.name,
      description: formData.description,
      durationMinutes: formData.durationMinutes,
      price: formData.price,
      ...(this.isServiceEditMode ? { active: Boolean(this.selectedService?.active) } : {})
    };

    if (this.isServiceEditMode && this.selectedService) {
      this.barberAdminService.updateService(this.selectedService.id, payload);
    } else {
      this.barberAdminService.createService(payload);
    }

    this.closeServiceForm();
  }

  handleShopServiceAction(event: { action: string; row: any }): void {
    if (event.action === 'edit') {
      this.editShopService(event.row);
    } else if (event.action === 'delete') {
      const serviceId = Number(event.row?.id);
      if (serviceId) {
        this.barberAdminService.deleteService(serviceId);
      }
    }
  }

  openBarberDetails(barber: any): void {
    const barberId = Number(barber.id ?? barber.barberId);
    if (!barberId) return;
    this.barberDetailLoading = true;
    this.selectedBarber = null;
    this.barberDetailSubscription?.unsubscribe();
    this.barberDetailSubscription = this.barberService.getBarberById(barberId).subscribe((details) => {
      this.selectedBarber = details ? [{
        ...details,
        initials: String(details.name ?? '').split(/\s+/).slice(0, 2).map((part: string) => part[0]?.toUpperCase()).join(''),
        shiftActive: Boolean(details.shiftActive),
        shiftStatus: details.shiftActive ? 'On-Shift' : 'Off-Shift',
        activeStatus: details.active ? 'Yes' : 'No'
      }] : [];
      this.barberDetailLoading = false;
    });
  }

  toggleBarberShift(barber: any): void {
    const barberId = Number(barber.id ?? barber.barberId);
    if (!barberId) return;

    const shiftActive = !barber.shiftActive;
    this.barberService.updateBarberShift(barberId, shiftActive);
    this.selectedBarber = (this.selectedBarber ?? []).map((item: any) =>
      Number(item.id ?? item.barberId) === barberId
        ? { ...item, shiftActive, shiftStatus: shiftActive ? 'On-Shift' : 'Off-Shift' }
        : item
    );
  }

  openAddBarberDialog(): void {
    this.newBarber = { name: '', email: '', phone: '' };
    this.addBarberError = '';
    this.showAddBarberDialog = true;
  }

  submitNewBarber(): void {
    const shopId = Number(this.editingShop?.shopId);
    if (!shopId || this.addingBarber) return;

    const payload = {
      name: this.newBarber.name.trim(),
      email: this.newBarber.email.trim(),
      phone: this.newBarber.phone.trim()
    };
    if (!payload.name || !payload.email || !payload.phone) return;

    this.addingBarber = true;
    this.addBarberError = '';
    this.barberAdminService.createBarber(shopId, payload);
    this.shopSubscription.add(
      this.store.select((state) => state.barberAdmin).pipe(
        skip(1),
        filter((state) => !state.loading),
        take(1)
      ).subscribe((state) => {
        this.addingBarber = false;
        if (state.error) {
          this.addBarberError = String(state.error);
          return;
        }
        this.showAddBarberDialog = false;
        this.showShopBarbers();
      })
    );
  }

  openEditBarberDialog(barber: any): void {
    this.editingBarber = barber;
    this.editBarberForm = {
      name: String(barber.name ?? ''),
      email: String(barber.email ?? ''),
      phone: String(barber.phone ?? '')
    };
    this.editBarberError = '';
    this.showEditBarberDialog = true;
  }

  submitBarberEdit(): void {
    const barberId = Number(this.editingBarber?.id ?? this.editingBarber?.barberId);
    if (!barberId || this.updatingBarber) return;

    const payload = {
      name: this.editBarberForm.name.trim(),
      email: this.editBarberForm.email.trim(),
      phone: this.editBarberForm.phone.trim(),
      active: Boolean(this.editingBarber.active)
    };
    if (!payload.name || !payload.email || !payload.phone) return;

    this.updatingBarber = true;
    this.editBarberError = '';
    this.barberAdminService.updateBarber(barberId, payload);
    this.shopSubscription.add(
      this.store.select((state) => state.barberAdmin).pipe(
        skip(1),
        filter((state) => !state.loading),
        take(1)
      ).subscribe((state) => {
        this.updatingBarber = false;
        if (state.error) {
          this.editBarberError = String(state.error);
          return;
        }

        const current = this.editingBarber;
        const updated = state.barbers.find((item: any) => Number(item.id) === barberId);
        const details = { ...current, ...(updated ?? payload), ...payload };
        this.selectedBarber = [{
          ...details,
          initials: String(details.name ?? '').split(/\s+/).slice(0, 2).map((part: string) => part[0]?.toUpperCase()).join(''),
          shiftActive: Boolean(details.shiftActive),
          shiftStatus: details.shiftActive ? 'On-Shift' : 'Off-Shift',
          activeStatus: details.active ? 'Yes' : 'No'
        }];
        this.showEditBarberDialog = false;
      })
    );
  }

  handleBarberAction(event: { action: string; row: any }): void {
    if (event.action === 'edit') {
      this.openEditBarberDialog(event.row);
    } else if (event.action === 'delete') {
      this.deactivateBarber(event.row);
    }
  }

  deactivateBarber(barber: any): void {
    const barberId = Number(barber.id ?? barber.barberId);
    if (!barberId || this.deletingBarber) return;

    this.deletingBarber = true;
    this.barberActionError = '';
    this.barberAdminService.deleteBarber(barberId);
    this.shopSubscription.add(
      this.store.select((state) => state.barberAdmin).pipe(
        skip(1),
        filter((state) => !state.loading),
        take(1)
      ).subscribe((state) => {
        this.deletingBarber = false;
        if (state.error) {
          this.barberActionError = String(state.error);
          return;
        }

        this.selectedBarber = (this.selectedBarber ?? []).map((item: any) =>
          Number(item.id ?? item.barberId) === barberId
            ? { ...item, active: false, activeStatus: 'No', shiftActive: false, shiftStatus: 'Off-Shift' }
            : item
        );
      })
    );
  }

  saveShopDetails(): void {
    if (!this.selectedShop || !this.editingShop) return;
    this.shops = this.shops.map((shop) => shop.shopId === this.selectedShop?.shopId
      ? { ...this.editingShop! }
      : shop);
    this.selectedShop = { ...this.editingShop };
  }

  toggleShopStatus(): void {
    if (!this.editingShop) return;
    this.editingShop.isOpen = !this.editingShop.isOpen;
    if (this.editingShop.shopId !== undefined) {
      this.shopService.updateShopStatus(this.editingShop.shopId, this.editingShop.isOpen);
    }
  }

  openAddShopDialog(): void {
    this.newShop = { name: '', owner: '', city: '', barbers: 1 };
    this.showAddShopDialog = true;
  }

  addShop(): void {
    const name = this.newShop.name.trim();
    const owner = this.newShop.owner.trim();
    const city = this.newShop.city.trim();
    if (!name || !owner || !city) return;

    const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join('');

    this.shops = [
      { ...this.newShop, name, owner, city, status: 'Pending', isOpen: false, initials },
      ...this.shops
    ];
    this.currentPage = 1;
    this.showAddShopDialog = false;
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}
