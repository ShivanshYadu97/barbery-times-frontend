import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '../shared/shared.module';
import { SuperAdminRoutingModule } from './super-admin-routing.module';
import { SuperAdminLayoutComponent } from './layout/super-admin-layout/super-admin-layout.component';
import { SuperAdminSidebarComponent } from './layout/sidebar/sidebar.component';
import { SuperAdminHeaderComponent } from './layout/header/header.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { ShopsComponent } from './shops/shops.component';
import { UsersComponent } from './users/users.component';
import { FormsModule } from '@angular/forms';

@NgModule({
  declarations: [
    SuperAdminLayoutComponent,
    SuperAdminSidebarComponent,
    SuperAdminHeaderComponent,
    DashboardComponent,
    ShopsComponent,
    UsersComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    SuperAdminRoutingModule
  ]
})
export class SuperAdminModule {}
