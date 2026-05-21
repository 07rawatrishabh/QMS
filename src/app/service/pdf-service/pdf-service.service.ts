import { Injectable } from '@angular/core';
import  jsPDF from "jspdf";
import * as moment from 'moment';
import * as XLSX from 'xlsx';
import autoTable from 'jspdf-autotable';
@Injectable({
  providedIn: 'root'
})
export class PdfServiceService {


  constructor() { }

  async exportPDFHorizonal(result: any, start, end, fileName: string, columnStyles = { 0: { cellWidth: 30 } }, headerName: any = ['Report', 220]) {
    let doc: jsPDF = new jsPDF("l", "px", "a4");
    let pdfExportData = result;
    console.log(pdfExportData)
    let currentDate = new Date();
    let imgData = new Image();
    imgData.src = '../../../../assets/images/header_logo.jpg';
    let headers = Object.keys(pdfExportData[0]);
    console.log(headers)
    const head = [['Sr', ...headers]]

    const data = pdfExportData.map((element, index) => {
      // let data = [index + 1]
      // headers.forEach(element => {
      //   data.push(pdfExportData[index][element]);
      // });
      return [index + 1, ...headers.map(header => element[header])];

    })

    //image 
    doc.addImage(imgData, 'PNG', 570, 10, 50, 50);
    // header
    doc.setFontSize(30)
    doc.text(headerName[0], headerName[1], 40)
    doc.setFontSize(10)
    // this.doc.text(`Start Date: ${moment(start).format("DD-MM-YYYY HH:mm")}`, 10, 40)
    // this.doc.text(`End Date: ${moment(end).format("DD-MM-YYYY HH:mm")}`, 10, 50)

    //Table
    autoTable(doc, {
      startY: 70,
      head: head,
      body: data,
      margin: { left: 10, right: 10 },
      columnStyles: columnStyles
    });

    //Footer
    doc.text(`Downloaded Date & Time : ${moment(new Date()).format("DD-MM-YYYY HH:mm")}`, 10, (doc as any).lastAutoTable.finalY + 20)
    // this.doc.text(`Downloaded By : ${this.userName}`, 10, (this.doc as any).lastAutoTable.finalY + 30)

    let startDate = start.split('-');
    let endDate = end.split('-');
    fileName = `${fileName}.pdf`;
    doc.save(fileName);
    // this.toastr.success("Report Exported Successfully");
    doc = new jsPDF("l", "px", "a4");
  }

  async exportPDFVertical(result: any, start, end, fileName: string, columnStyles = { 0: { cellWidth: 30 } }, headerName: any = ['Report', 220]) {
    let doc: jsPDF = new jsPDF("p", "px", "a4");
    let pdfExportData = result;
    console.log(pdfExportData)
    let currentDate = new Date();
    let imgData = new Image();
    imgData.src = '../../../../assets/images/header_logo.png';
    let headers = Object.keys(pdfExportData[0]);
    console.log(headers)
    const head = [['Sr', ...headers]]

    const data = pdfExportData.map((element, index) => {
      // let data = [index + 1]
      // headers.forEach(element => {
      //   data.push(pdfExportData[index][element]);
      // });
      return [index + 1, ...headers.map(header => element[header])];

    })

    //image 
    doc.addImage(imgData, 'PNG', 370, 10, 50, 50);
    // header
    doc.setFontSize(30)
    doc.text(headerName[0], headerName[1], 40)
    doc.setFontSize(10)
    // this.doc.text(`Start Date: ${moment(start).format("DD-MM-YYYY HH:mm")}`, 10, 40)
    // this.doc.text(`End Date: ${moment(end).format("DD-MM-YYYY HH:mm")}`, 10, 50)

    //Table
    autoTable(doc, {
      startY: 70,
      head: head,
      body: data,
      margin: { left: 10, right: 10 },
      columnStyles: columnStyles
    });

    //Footer
    doc.text(`Downloaded Date & Time : ${moment(new Date()).format("DD-MM-YYYY HH:mm")}`, 10, (doc as any).lastAutoTable.finalY + 20)
    // this.doc.text(`Downloaded By : ${this.userName}`, 10, (this.doc as any).lastAutoTable.finalY + 30)

    let startDate = start.split('-');
    let endDate = end.split('-');
    fileName = `${fileName}.pdf`;
    doc.save(fileName);
    // this.toastr.success("Report Exported Successfully");
    doc = new jsPDF("p", "px", "a4");
  }
}
