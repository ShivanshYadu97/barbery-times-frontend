import { NgModule } from '@angular/core';

import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';

import { AppComponent } from './app.component';

import { DashboardTableComponent } from './shared/dashboard-table/dashboard-table.component';

import { CommonModule } from '@angular/common';

import { HttpClientModule } from '@angular/common/http';

import { BarberModule } from './barber/barber.module';

import { StoreModule } from '@ngrx/store';

import { shopReducer } from './State/Shop/shop.reducer';
import { barberReducer } from './State/Barber/barber.reducer';
import { barberAdminReducer } from './State/Barber-Admin/barber-admin.reducer';
import { customerReducer } from './State/Customer/customer.reducer';
import { delayReducer } from './State/Delay/delay.reducer';
import { estimatedWaitTimeReducer } from './State/EstimatedWaitTime/estimated-wait-time.reducer';
import { superAdminReducer } from './State/Super-Admin/super-admin.reducer';


@NgModule({

  declarations: [
    AppComponent,
    // DashboardCardComponent,
    // MobileHeaderComponent
  ],

  imports: [
    BrowserModule,
    AppRoutingModule,
    CommonModule,
    HttpClientModule,
    BarberModule,

    StoreModule.forRoot({
      shop: shopReducer,
      barber: barberReducer,
      barberAdmin: barberAdminReducer,
      customer: customerReducer,
      delay: delayReducer,
      estimatedWaitTime: estimatedWaitTimeReducer,
      superAdmin: superAdminReducer
    })
  ],

  providers: [],

  bootstrap: [AppComponent]

})

export class AppModule { }
