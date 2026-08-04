import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-lab-test',
  templateUrl: './lab-test.component.html',
  styleUrls: ['./lab-test.component.css']
})
export class LabTestComponent implements OnInit {

  tests = [
    { name: 'Moisture Test', route: '/moisture-test-list', icon: 'water_drop' },
    { name: 'Vigor Test', route: '/vigor-test-entry-list', icon: 'bolt' },
    { name: 'Viability Test', route: '/viability-test-listing', icon: 'favorite' },
    { name: 'Germination Test', route: '/germination-list', icon: 'grass' },
    { name: 'Physical Purity Test', route: '/physical-purity-listing', icon: 'science' },
    { name: 'Disease Test', route: '/disease-screening-listing', icon: 'bug_report' } ,
    { name: 'Genetic Test', route: '/genetic-purity-test-list', icon: 'biotech' },
  ];

  constructor() {}

  ngOnInit(): void {}
}
