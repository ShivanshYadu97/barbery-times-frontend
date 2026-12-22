import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { BarberAdminRoutingModule } from './barber-admin-routing.module';
import { DashboardComponent } from './dashboard/dashboard.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { HeaderComponent } from './layout/header/header.component';
import { BarberAdminLayoutComponent } from './layout/barber-admin-layout/barber-admin-layout.component';
import { SharedModule } from '../shared/shared.module';
import { ServicesComponent } from './services/services.component';
import { ManageBarbersComponent } from './layout/manage-barbers/manage-barbers.component';
import { FormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    DashboardComponent,
    SidebarComponent,
    HeaderComponent,
    BarberAdminLayoutComponent,
    ServicesComponent,
    ManageBarbersComponent,
  ],
  imports: [
    CommonModule,
    BarberAdminRoutingModule,
    FormsModule,
    SharedModule
  ]
})
export class BarberAdminModule { }
