import { Component, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ShopService } from 'src/app/State/Shop/shop.service';
import { ShopState } from 'src/app/State/Shop/shop.reducer';
import { TestingService } from 'src/app/State/Customer/testing.service';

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
  newShop = { name: '', owner: '', city: '', barbers: 1 };
  private shopSubscription = new Subscription();

  constructor(
    public testingService: TestingService,
    private shopService: ShopService,
    private store: Store<{ shop: ShopState }>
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
  }

  backToList(): void {
    this.selectedShop = null;
    this.editingShop = null;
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
