import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { map, Observable } from 'rxjs';

import { ShopService } from 'src/app/State/Shop/shop.service';
import { ShopState } from 'src/app/State/Shop/shop.reducer';

import { BarberAdminService } from 'src/app/State/Barber-Admin/barber-admin.service';
import { BarberAdminState } from 'src/app/State/Barber-Admin/barber-admin.reducer';
import { TestingService } from 'src/app/State/Customer/testing.service';


@Component({

  selector: 'app-dashboard',

  templateUrl: './dashboard.component.html',

  styleUrls: ['./dashboard.component.scss']

})
export class DashboardComponent implements OnInit {


  // ==========================================
  // BARBER TABLE COLUMNS
  // ==========================================

  barberColumns = [

    {
      key: 'name',
      label: 'Barber Name',
      type: 'barber'
    },

    {
      key: 'shiftStartedAt',
      label: 'Shift Started at',
      type: 'date'
    },

    {
      key: 'todayServices',
      label: "Today's Services",
      type: 'text'
    },

    {
      key: 'rating',
      label: 'Individual Rating',
      type: 'rating'
    },

    {
      key: 'currentStatus',
      label: 'Current Status',
      type: 'status'
    }

  ];


  // ==========================================
  // BARBER STATE
  // ==========================================

  barbers$: Observable<any[]>;


  // ==========================================
  // SHOP STATE
  // ==========================================

  shops$: Observable<any[]>;

  shopId!: number;

  isShopOpen: boolean = false;

  get adminName(): string {
    return this.testingService.barberAdminName;
  }

  get dashboardStats() {
    return this.testingService.barberAdminDashboardStats;
  }


  constructor(

    private shopService: ShopService,

    private barberAdminService: BarberAdminService,
    private testingService: TestingService,

    private store: Store<{
      shop: ShopState;
      barberAdmin: BarberAdminState;
    }>

  ) {


    // Shop Store

    this.shops$ = this.store.select(
      state => state.shop.shops
    );


    // Barber Store

    this.barbers$ = this.store.select(
      state => state.barberAdmin.barbers
    ).pipe(
      map((barbers) => barbers.map((barber) => ({
        ...barber,
        initials: this.getInitials(barber.name)
      })))
    );

  }


  ngOnInit(): void {


    // ==========================================
    // LOAD SHOPS
    // ==========================================

    this.shopService.getShops();


    // ==========================================
    // GET CURRENT SHOP
    // ==========================================

    this.shops$.subscribe((shops) => {

      if (shops.length > 0) {

        const shop = shops.find(
          (candidate) => Number(candidate.id) === this.testingService.shopId
        ) ?? shops[0];

        this.shopId = shop.id;

        this.isShopOpen = shop.isOpen;


        // ==========================================
        // LOAD BARBERS OF THIS SHOP
        // ==========================================

        this.barberAdminService.getBarberStatusByShop(this.shopId);

      }

    });

  }


  private getInitials(name: string): string {
    return (name || '')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }


  // ==========================================
  // TOGGLE SHOP STATUS
  // ==========================================

  toggleShopStatus(): void {

    const newStatus = !this.isShopOpen;


    // Update backend

    this.shopService.updateShopStatus(
      this.shopId,
      newStatus
    );


    // Update UI immediately

    this.isShopOpen = newStatus;

  }

}
