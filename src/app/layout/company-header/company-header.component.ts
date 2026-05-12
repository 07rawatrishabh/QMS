import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';



@Component({
  selector: 'app-company-header',
  templateUrl: './company-header.component.html',
  styleUrls: ['./company-header.component.css']
})
export class CompanyHeaderComponent implements OnInit {

  currentCompany = '';
  localStorageData = JSON.parse(localStorage.getItem('company_name')); 

  //console.log(localStorageData)
  curruntCompanyData : any = [];
  constructor(private route: ActivatedRoute, private router: Router) { }

  ngOnInit() {
      
  }

  getCompanyData(key){
    this.localStorageData = JSON.parse(localStorage.getItem('company_name')); 
    let splitted = this.router.url.split("/", 3);
    this.currentCompany = splitted['2'];
    console.log(this.currentCompany);
    this.curruntCompanyData = this.localStorageData['company_'+this.currentCompany];
    console.log("compnay",this.curruntCompanyData);
    console.log(this.curruntCompanyData[key]); 
    return this.curruntCompanyData[key];

  }

  
  Logout(){
    localStorage.clear();
    this.router.navigate(['/login']);
  }



}
