import { Component } from '@angular/core';
import { CustomerService } from 'src/app/State/Customer/customer.service';

@Component({
  selector: 'app-super-admin-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class UsersComponent {
  phone = '';
  columns: { key: string; label: string; type: string }[] = [];
  details: any[] = [];
  loading = false;
  searched = false;
  error = '';

  constructor(private customerService: CustomerService) {}

  findUser(): void {
    const phone = this.phone.trim();
    if (!phone || this.loading) return;

    this.loading = true;
    this.searched = true;
    this.error = '';
    this.details = [];

    this.customerService.getUserByPhone(phone).subscribe({
      next: (response: any) => {
        const record = response?.user ?? response?.data ?? response;
        if (!record || response?.exists === false) {
          this.columns = [];
          this.details = [];
        } else {
          const user = Array.isArray(record) ? record[0] : record;
          if (user && typeof user === 'object') {
            const fieldKeys = ['id', 'name', 'email', 'phone'];
            const availableKeys = fieldKeys.filter((key) => user[key] !== undefined);
            this.columns = availableKeys.map((key) => ({
              key,
              label: this.formatFieldName(key),
              type: 'text'
            }));
            this.details = [Object.fromEntries(
              availableKeys.map((key) => [key, this.formatValue(user[key])])
            )];
          } else {
            this.columns = [];
            this.details = [];
          }
        }
        this.loading = false;
      },
      error: (error: any) => {
        this.error = error?.error?.message || error?.message || 'Could not find user.';
        this.loading = false;
      }
    });
  }

  private formatFieldName(value: string): string {
    return value
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_-]/g, ' ')
      .replace(/^./, (character) => character.toUpperCase());
  }

  private formatValue(value: any): string {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }
}
