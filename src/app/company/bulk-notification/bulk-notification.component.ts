import { Component, OnInit } from '@angular/core';
import { ApiService } from "src/app/service/api-service/api-service.service";
interface User {
  id: number;
  name: string;
  zone: string;
  region: string;
  territory: string;
}

interface FilterOptions {
  zones: string[];
  regions: string[];
  territories: string[];
}

interface Filters {
  zone: string;
  region: string;
  territory: string;
}

interface Notification {
  title: string;
  message: string;
}


@Component({
  selector: 'app-bulk-notification',
  templateUrl: './bulk-notification.component.html',
  styleUrls: ['./bulk-notification.component.css']
})
export class BulkNotificationComponent implements OnInit {

  // Mock data - replace with your API calls

  constructor(
      private apiService: ApiService,

    ){}
  dataLoaded: boolean = false;

  mockUsers = {
    farmers: [
      { id: 1, name: 'Rajesh Kumar', zone: 'North', region: 'Punjab', territory: 'Ludhiana' },
      { id: 2, name: 'Amit Patel', zone: 'West', region: 'Gujarat', territory: 'Ahmedabad' },
      { id: 3, name: 'Suresh Singh', zone: 'North', region: 'Haryana', territory: 'Karnal' },
      { id: 4, name: 'Mahesh Yadav', zone: 'Central', region: 'MP', territory: 'Indore' },
      { id: 5, name: 'Ramesh Sharma', zone: 'North', region: 'Punjab', territory: 'Amritsar' },
    ],
    distributors: [
      { id: 6, name: 'Agrotech Solutions', zone: 'West', region: 'Maharashtra', territory: 'Mumbai' },
      { id: 7, name: 'FarmBest Supplies', zone: 'North', region: 'Delhi', territory: 'Central Delhi' },
      { id: 8, name: 'Green Valley Trading', zone: 'South', region: 'Karnataka', territory: 'Bangalore' },
      { id: 9, name: 'AgriConnect Co.', zone: 'East', region: 'West Bengal', territory: 'Kolkata' },
    ],
    retailers: [
      { id: 10, name: 'Farm Fresh Store', zone: 'North', region: 'Punjab', territory: 'Ludhiana' },
      { id: 11, name: 'Krishi Kendra', zone: 'West', region: 'Gujarat', territory: 'Surat' },
      { id: 12, name: 'Agro Mart', zone: 'Central', region: 'MP', territory: 'Bhopal' },
      { id: 13, name: 'Village Store', zone: 'South', region: 'Tamil Nadu', territory: 'Chennai' },
      { id: 14, name: 'Kisan Bazar', zone: 'North', region: 'Haryana', territory: 'Karnal' },
    ]
  };

  userType: 'farmers' | 'distributors' | 'retailers' = 'farmers';
  selectedUsers: number[] = [];
  filters: Filters = { zone: '', region: '', territory: '' };
  searchQuery: string = '';
  notification: Notification = { title: '', message: '' };
  showFilters: boolean = false;

  filterOptions: FilterOptions = { zones: [], regions: [], territories: [] };
  filteredUsers: User[] = [];

  ngOnInit() {
    this.updateFilterOptions();
    this.updateFilteredUsers();
  }

  get currentUsers(): User[] {
    return this.mockUsers[this.userType];
  }

  updateFilterOptions() {
    const users = this.currentUsers;
    this.filterOptions = {
      zones: [...new Set(users.map(u => u.zone))],
      regions: [...new Set(users.map(u => u.region))],
      territories: [...new Set(users.map(u => u.territory))]
    };
  }

  updateFilteredUsers() {
    let users = this.currentUsers;
    
    if (this.filters.zone) {
      users = users.filter(u => u.zone === this.filters.zone);
    }
    if (this.filters.region) {
      users = users.filter(u => u.region === this.filters.region);
    }
    if (this.filters.territory) {
      users = users.filter(u => u.territory === this.filters.territory);
    }
    
    
    this.filteredUsers = users;
  }

 onUserTypeChange(type: 'farmers' | 'distributors' | 'retailers') {
  this.userType = type;
  this.selectedUsers = [];
  this.clearFilters();
  this.dataLoaded = false;   // Hide listing
}

fetchUsers() {
  this.apiService
    .post(`common/payal`, { 
      role: this.userType == 'distributors' ? 1 : this.userType == 'retailers' ? 2 : 3 
    })
    .subscribe((res: any) => {

     // console.log(res.);
      
      this.mockUsers[this.userType] = res.body.data.map((u: any) => ({
        id: u.id,
        name: u.name,
        zone: u.zone ?? '',        // prevent undefined
        region: u.region ?? '',
        territory: u.territory ?? ''
      }));

      this.dataLoaded = true;
      this.updateFilterOptions();
      this.updateFilteredUsers();
    });
}


loadData() {
  this.dataLoaded = true;
  this.updateFilterOptions();
  this.updateFilteredUsers();
}




  onFilterChange() {
    this.updateFilteredUsers();
  }

  onSearchChange() {
    this.updateFilteredUsers();
  }

  toggleUser(userId: number) {
    const index = this.selectedUsers.indexOf(userId);
    if (index > -1) {
      this.selectedUsers.splice(index, 1);
    } else {
      this.selectedUsers.push(userId);
    }
  }

  isUserSelected(userId: number): boolean {
    return this.selectedUsers.includes(userId);
  }

  selectAll() {
    this.selectedUsers = this.filteredUsers.map(u => u.id);
  }

  deselectAll() {
    this.selectedUsers = [];
  }

  clearFilters() {
    this.filters = { zone: '', region: '', territory: '' };
    this.updateFilteredUsers();
  }

  toggleFilters() {
    this.showFilters = !this.showFilters;
  }

  async handleSend() {
    if (this.selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }
    if (!this.notification.title || !this.notification.message) {
      alert('Please enter notification title and message');
      return;
    }

    // Call your backend API here
    const payload = {
      userIds: this.selectedUsers,
      userType: this.userType,
      title: this.notification.title,
      message: this.notification.message,
      filters: this.filters
    };

    console.log('Sending notification:', payload);
    
    // Example API call:
    // try {
    //   const response = await this.http.post('/api/notifications/bulk', payload).toPromise();
    //   alert('Notifications sent successfully!');
    //   // Reset form
    //   this.notification = { title: '', message: '' };
    //   this.selectedUsers = [];
    // } catch (error) {
    //   console.error('Error sending notifications:', error);
    // }

    alert(`Notification sent to ${this.selectedUsers.length} users!`);
    this.notification = { title: '', message: '' };
    this.selectedUsers = [];
  }
}
