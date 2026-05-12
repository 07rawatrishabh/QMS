import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import * as $ from "jquery";
import { LocalService } from 'src/app/service/storage/local.service';
import { environment } from 'src/environments/environment';



@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  companyName: any;
  role: any;
  public adminId: any;
  public result: any;
  public user_name: any;
  public role_name: any;
  SyncAccess = false;
  localData: any;

  alertsOpen = false;

  smartAlerts = [
    { type: 'danger', title: 'Low Stock — Paracetamol API (RM001)',     desc: 'Stock below reorder level of 500 units. Immediate action required.',      tag: 'REORDER',  time: '2 min ago',  read: false },
    { type: 'danger', title: 'Expiry Alert — Batch API-2026-0412',       desc: 'Expires in 18 days. Dispatch or quarantine before expiry.',               tag: 'EXPIRY',   time: '15 min ago', read: false },
    { type: 'warning', title: 'Capacity Alert — Warehouse WH001',        desc: 'Warehouse at 82% capacity. Plan transfer or dispatch within 48 hrs.',     tag: 'CAPACITY', time: '1 hr ago',   read: false },
    { type: 'warning', title: 'Temperature Risk — Zone 2',               desc: 'Materials outside cold-chain area. Verify storage conditions.',            tag: 'STORAGE',  time: '2 hrs ago',  read: true  },
    { type: 'info',    title: 'Slot Consolidation — Zone B',             desc: 'Slots B3 & B4 over 50% free. AI suggests merging to free rack space.',    tag: 'OPTIMISE', time: '3 hrs ago',  read: true  },
    { type: 'info',    title: 'Dead Stock Detected — MCC Excipient',     desc: 'No movement in 62 days. Consider reclassifying or returning to supplier.', tag: 'IDLE',     time: '5 hrs ago',  read: true  },
  ];

  get unreadCount() { return this.smartAlerts.filter(a => !a.read).length; }

  toggleAlerts() { this.alertsOpen = !this.alertsOpen; }

  markRead(alert: any) { alert.read = true; }

  markAllRead() { this.smartAlerts.forEach(a => a.read = true); }

  constructor
    (private route: ActivatedRoute,
      private router: Router,
      private localStorageService: LocalService) {
    this.localData = this.localStorageService.getJsonValue(environment.typeDouble)
  }

  ngOnInit() {
    console.log(">>>>>>>>>>>localStorageData", this.localData);
    this.adminId = (localStorage.getItem('a_id')) ? localStorage.getItem('a_id') : "";
    this.user_name = this.localData?.name;
    this.role = this.localData?.role_id;
    this.role_name = this.localData?.role_name;
    this.companyName = this.localData?.location_code;
  }


  Logout() {
    localStorage.clear();
    this.localStorageService.clearToken();
    this.router.navigate(['/companylogin']);
  }

  /**
   * [switchToAdminAccount description]
   * @author Suresh Suthar
   * @Created Date 2019-04-02
   */
  switchToAdminAccount() {

    localStorage.clear();
    localStorage.setItem('id', "-1");

  }
}
