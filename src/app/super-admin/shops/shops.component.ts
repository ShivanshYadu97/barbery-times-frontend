import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { filter, skip, Subscription, take } from 'rxjs';
import { ShopService } from 'src/app/State/Shop/shop.service';
import { ShopState } from 'src/app/State/Shop/shop.reducer';
import { TestingService } from 'src/app/State/Customer/testing.service';
import { BarberAdminService } from 'src/app/State/Barber-Admin/barber-admin.service';
import { BarberAdminState } from 'src/app/State/Barber-Admin/barber-admin.reducer';
import { BarberService } from 'src/app/State/Barber/barber.service';
import { BarberState } from 'src/app/State/Barber/barber.reducer';
import { SuperAdminService } from 'src/app/State/Super-Admin/super-admin.service';
import { SuperAdminState } from 'src/app/State/Super-Admin/super-admin.reducer';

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
    { key: 'status', label: 'Status', type: 'status' },
    { key: 'delete', label: 'Delete', type: 'action', variant: 'danger' }
  ];
  readonly shopDetailsColumns = [
    { key: 'shopId', label: 'Shop ID', type: 'text' },
    { key: 'name', label: 'Shop Name', type: 'text' },
    { key: 'address', label: 'Address', type: 'text' },
    { key: 'status', label: 'Shop Status', type: 'status' },
    { key: 'edit', label: 'Edit', type: 'action' }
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
    { key: 'delete', label: 'Delete', type: 'action', variant: 'danger' },
    { key: 'checkQueue', label: 'Check Queue', type: 'action', actionText: 'Check' }
  ];
  readonly customerQueueColumns = [
    { key: 'id', label: 'Queue ID', type: 'text' },
    { key: 'queuePosition', label: 'Queue Position', type: 'text' },
    { key: 'customerId', label: 'Customer ID', type: 'text' },
    { key: 'customerName', label: 'Customer Name', type: 'text' },
    { key: 'barberId', label: 'Barber ID', type: 'text' },
    { key: 'services', label: 'Services', type: 'text' },
    { key: 'totalDurationMinutes', label: 'Service Duration (min)', type: 'text' },
    { key: 'totalPrice', label: 'Total Price', type: 'text' },
    { key: 'joinedAt', label: 'Joined At', type: 'date' },
    { key: 'estimatedStartTime', label: 'Estimated Start', type: 'date' },
    { key: 'serviceStartedAt', label: 'Service Started At', type: 'date' },
    { key: 'status', label: 'Queue Status', type: 'text' }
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
  addingShop = false;
  addShopError = '';
  showEditShopDialog = false;
  updatingShop = false;
  editShopError = '';
  editShopForm = { name: '', address: '' };
  showDeleteShopDialog = false;
  deletingShop = false;
  deleteShopError = '';
  shopToDelete: ShopRow | null = null;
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
  private queueSubscription?: Subscription;
  customerQueue: any[] = [];
  queueLoading = false;
  queueError = '';
  queueChecked = false;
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
  newShop = { name: '', address: '', isOpen: true };
  private shopSubscription = new Subscription();

  constructor(
    public testingService: TestingService,
    private shopService: ShopService,
    private store: Store<{ shop: ShopState; barberAdmin: BarberAdminState; barber: BarberState; superAdmin: SuperAdminState }>,
    private barberAdminService: BarberAdminService,
    private barberService: BarberService,
    private superAdminService: SuperAdminService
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
    this.queueSubscription?.unsubscribe();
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

  get shopDetailsRows(): any[] {
    if (!this.editingShop) return [];
    return [
      {
        shopId: this.editingShop.shopId ?? '—',
        name: this.editingShop.name,
        address: this.editingShop.city,
        status: this.editingShop.isOpen ? 'Active' : 'Closed',
        edit: 'edit'
      }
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
      ?? (typeof shop?.address === 'string' ? shop.address : undefined)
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

  handleShopTableAction(event: { action: string; row: ShopRow }): void {
    if (event.action === 'delete') {
      this.shopToDelete = event.row;
      this.deleteShopError = '';
      this.showDeleteShopDialog = true;
    }
  }

  cancelShopDelete(): void {
    if (this.deletingShop) return;
    this.showDeleteShopDialog = false;
    this.shopToDelete = null;
    this.deleteShopError = '';
  }

  confirmShopDelete(): void {
    const shopId = Number(this.shopToDelete?.shopId);
    if (!shopId || this.deletingShop) return;

    this.deletingShop = true;
    this.deleteShopError = '';
    this.superAdminService.deleteShop(shopId);
    this.shopSubscription.add(
      this.store.select((state) => state.superAdmin).pipe(
        skip(1),
        filter((state) => !state.loading),
        take(1)
      ).subscribe((state) => {
        this.deletingShop = false;
        if (state.error) {
          this.deleteShopError = String(state.error);
          return;
        }

        this.shops = this.shops.filter((shop) => shop.shopId !== shopId);
        this.currentPage = Math.min(this.currentPage, this.pageCount);
        this.showDeleteShopDialog = false;
        this.shopToDelete = null;
        this.shopService.getShops();
      })
    );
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
    this.customerQueue = [];
    this.queueError = '';
    this.queueLoading = false;
    this.queueChecked = false;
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

  checkBarberQueue(barber: any): void {
    const shopId = Number(this.editingShop?.shopId);
    const barberId = Number(barber?.id ?? barber?.barberId);
    if (!shopId || !barberId) return;

    this.queueSubscription?.unsubscribe();
    this.queueLoading = true;
    this.queueError = '';
    this.queueChecked = false;
    this.customerQueue = [];

    this.queueSubscription = this.store.select((state) => state.barber).pipe(skip(1)).subscribe((state) => {
      if (state.loading) return;

      this.queueLoading = false;
      if (state.error) {
        this.queueError = String(state.error);
        return;
      }

      this.customerQueue = (state.queue ?? []).map((customer: any) => ({
        ...customer,
        queuePosition: customer.queuePosition ?? '—',
        customerId: customer.customerId ?? '—',
        customerName: customer.customerName ?? '—',
        services: customer.services ?? '—',
        totalDurationMinutes: customer.totalDurationMinutes ?? '—',
        totalPrice: customer.totalPrice == null ? '—' : `₹${customer.totalPrice}`,
        status: customer.status ?? '—'
      }));
      this.queueChecked = true;
    });

    this.barberService.getBarberQueue(shopId, barberId);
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
    if (event.action === 'checkQueue') {
      this.checkBarberQueue(event.row);
      return;
    }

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

  toggleShopStatus(): void {
    if (!this.editingShop) return;
    this.editingShop.isOpen = !this.editingShop.isOpen;
    if (this.editingShop.shopId !== undefined) {
      this.shopService.updateShopStatus(this.editingShop.shopId, this.editingShop.isOpen);
    }
  }

  openEditShopDialog(): void {
    if (!this.editingShop) return;
    this.editShopForm = {
      name: this.editingShop.name,
      address: this.editingShop.city
    };
    this.editShopError = '';
    this.showEditShopDialog = true;
  }

  saveShopDetails(): void {
    const shopId = Number(this.selectedShop?.shopId);
    const name = this.editShopForm.name.trim();
    const address = this.editShopForm.address.trim();
    if (!shopId || !name || !address || this.updatingShop) return;

    const payload = { name, address, isOpen: false };
    this.updatingShop = true;
    this.editShopError = '';
    this.superAdminService.updateShop(shopId, payload);
    this.shopSubscription.add(
      this.store.select((state) => state.superAdmin).pipe(
        skip(1),
        filter((state) => !state.loading),
        take(1)
      ).subscribe((state) => {
        this.updatingShop = false;
        if (state.error) {
          this.editShopError = String(state.error);
          return;
        }

        const updatedShop = {
          ...this.editingShop!,
          name,
          city: address,
          isOpen: payload.isOpen,
          status: payload.isOpen ? 'Active' : 'Closed',
          initials: name.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')
        };
        this.shops = this.shops.map((shop) => shop.shopId === shopId ? updatedShop : shop);
        this.selectedShop = { ...updatedShop };
        this.editingShop = { ...updatedShop };
        this.showEditShopDialog = false;
        this.shopService.getShops();
      })
    );
  }

  openAddShopDialog(): void {
    this.newShop = { name: '', address: '', isOpen: true };
    this.addShopError = '';
    this.showAddShopDialog = true;
  }

  addShop(): void {
    const name = this.newShop.name.trim();
    const address = this.newShop.address.trim();
    if (!name || !address || this.addingShop) return;

    const payload = {
      name,
      address,
      isOpen: Boolean(this.newShop.isOpen)
    };

    this.addingShop = true;
    this.addShopError = '';
    this.superAdminService.createShop(payload);
    this.shopSubscription.add(
      this.store.select((state) => state.superAdmin).pipe(
        skip(1),
        filter((state) => !state.loading),
        take(1)
      ).subscribe((state) => {
        this.addingShop = false;
        if (state.error) {
          this.addShopError = String(state.error);
          return;
        }

        this.showAddShopDialog = false;
        this.newShop = { name: '', address: '', isOpen: true };
        this.currentPage = 1;
        this.shopService.getShops();
      })
    );
  }

  trackByPage(_index: number, page: number): number {
    return page;
  }
}
