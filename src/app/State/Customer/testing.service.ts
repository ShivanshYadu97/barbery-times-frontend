
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class TestingService {

  // Central UI test values. Update these values here to switch the test shop,
  // customer, barber, and profile labels used across the frontend.
  readonly customerId = 2;
  readonly shopId = 1;
  readonly barberId = 1;

  readonly customerName = 'Rahul';
  readonly shopName = "Sharma's Cuts";
  readonly barberName = 'Rohit Sharma';
  readonly barberAdminName = 'Rohit Sharma';
  readonly superAdminName = 'Super Admin';

  // Placeholder dashboard metrics until these values come from backend APIs.
  readonly barberAdminDashboardStats = {
    walkInQueue: '8',
    onlineQueue: '5',
    appointments: '24',
    revenue: '₹18,750',
    revenueComparison: '↑ 12.5% vs yesterday',
    averageRating: '4.8',
    ratingReviews: '★★★★★ From 186 reviews'
  };

  readonly superAdminDashboardStats = [
    { icon: '🏪', title: 'Total Shops', value: '24', subtitle: '+12% this month' },
    { icon: '👥', title: 'Total Users', value: '1,284', subtitle: '+8.4% this month' },
    { icon: '💈', title: 'Active Barbers', value: '86', subtitle: '' },
    { icon: '📅', title: "Today's Appointments", value: '142', subtitle: '' }
  ];

  readonly superAdminActivityValues = [420, 560, 710, 680, 900, 1120, 1280];
  readonly superAdminActivityDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  readonly superAdminRecentActivity = [
    { icon: '🏪', title: 'New shop registered', detail: 'Urban Cuts joined the platform', time: '10 min ago' },
    { icon: '👤', title: 'New barber added', detail: 'Rahul Mehta added to Style Studio', time: '1 hr ago' },
    { icon: '📅', title: 'Appointment completed', detail: 'Service at The Groom Room', time: '2 hrs ago' }
  ];

  readonly superAdminRecentShops = [
    { name: 'Urban Cuts', owner: 'Aman Verma', barbers: 4, status: 'Active', joined: 'Today', initials: 'UC' },
    { name: 'Style Studio', owner: 'Neha Kapoor', barbers: 6, status: 'Active', joined: 'Yesterday', initials: 'SS' },
    { name: 'The Groom Room', owner: 'Karan Singh', barbers: 3, status: 'Pending', joined: '2 days ago', initials: 'GR' }
  ];

  readonly superAdminShopSummary = {
    total: 24,
    active: 19,
    pending: 3
  };

  readonly superAdminShops = [
    { name: 'Urban Cuts', owner: 'Aman Verma', city: 'Mumbai', barbers: 4, status: 'Active', initials: 'UC' },
    { name: 'Style Studio', owner: 'Neha Kapoor', city: 'Pune', barbers: 6, status: 'Active', initials: 'SS' },
    { name: 'The Groom Room', owner: 'Karan Singh', city: 'Delhi', barbers: 3, status: 'Pending', initials: 'GR' },
    { name: "King's Barbers", owner: 'Rohit Mehta', city: 'Bengaluru', barbers: 5, status: 'Active', initials: 'KB' },
    { name: 'Fade Factory', owner: 'Vikram Joshi', city: 'Hyderabad', barbers: 4, status: 'Active', initials: 'FF' },
    { name: 'Royal Cuts', owner: 'Aditya Sharma', city: 'Chennai', barbers: 7, status: 'Active', initials: 'RC' }
  ];
}
