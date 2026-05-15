import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChartConfiguration, ChartOptions, ChartType } from 'chart.js';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NgChartsModule } from 'ng2-charts';

interface KpiCard {
  title: string;
  value: string | number;
  subtitle: string;
  icon: string;
  tone: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}

interface Batch {
  id: string;
  product: string;
  line: string;
  stage: string;
  records: string;
  status: 'Running' | 'Hold' | 'Completed';
}

interface ProgressStep {
  name: string;
  value: string;
  status: 'completed' | 'active' | 'pending';
}

interface Machine {
  name: string;
  area: string;
  temperature: string;
  pressure: string;
  vibration: string;
  status: 'running' | 'warning' | 'error';
  load: number;
}

interface Alert {
  time: string;
  level: 'HIGH' | 'MEDIUM' | 'LOW';
  source: string;
  message: string;
}

interface WorkOrder {
  id: string;
  time: string;
  product: string;
  units: string;
  status: 'completed' | 'in-progress' | 'pending';
}

interface DataNode {
  label: string;
  value: string;
  detail: string;
  icon: string;
}

@Component({
  selector: 'app-scada-plc-mes-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    NgChartsModule
  ],
  templateUrl: './scada-plc-mes-dashboard.component.html',
  styleUrl: './scada-plc-mes-dashboard.component.scss'
})
export class ScadaPlcMesDashboardComponent implements OnInit, OnDestroy {
  private eventSource: EventSource | null = null;

  ngOnInit(): void {
    if (typeof window !== 'undefined' && 'EventSource' in window) {
      try {
        this.eventSource = new EventSource('http://localhost:3000/api/v1/telemetry/stream');
        this.eventSource.addEventListener('telemetry', (event: MessageEvent) => {
          const data = JSON.parse(event.data);
          if (data.is_breach) {
            const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            this.alerts.unshift({
              time: timeStr,
              level: 'HIGH',
              source: `SCADA-${data.asset_id}`,
              message: `${data.asset_name}: ${data.parameter} breach (${data.value} ${data.uom}) -> Auto-Deviation Created!`
            });
            if (this.alerts.length > 8) this.alerts.pop();
          }
        });
      } catch (e) {
        console.warn('SSE Telemetry connection failed:', e);
      }
    }
  }

  ngOnDestroy(): void {
    if (this.eventSource) {
      this.eventSource.close();
    }
  }

  kpiCards: KpiCard[] = [
    { title: 'Live Tags', value: '128.4K', subtitle: 'SCADA points indexed', icon: 'memory', tone: 'primary' },
    { title: 'Records Today', value: '42.8M', subtitle: 'Historian samples stored', icon: 'storage', tone: 'info' },
    { title: 'Active Batches', value: 18, subtitle: '5 lines in execution', icon: 'layers', tone: 'success' },
    { title: 'Open Alarms', value: 27, subtitle: '3 high severity', icon: 'notifications_active', tone: 'warning' },
    { title: 'OEE', value: '86.7%', subtitle: '+2.4% vs last shift', icon: 'speed', tone: 'neutral' },
    { title: 'Data Quality', value: '99.92%', subtitle: 'Validated packets', icon: 'verified', tone: 'success' }
  ];

  dataNodes: DataNode[] = [
    { label: 'PLC Gateways', value: '64', detail: '62 online, 2 standby', icon: 'hub' },
    { label: 'MES Transactions', value: '18.6K/hr', detail: 'Batch, WIP, genealogy', icon: 'sync_alt' },
    { label: 'Historian Retention', value: '7.8 TB', detail: '24 months hot storage', icon: 'dns' },
    { label: 'Audit Events', value: '91.2K', detail: 'Signed GMP records', icon: 'fact_check' }
  ];

  batches: Batch[] = [
    { id: 'BT-2026-001', product: 'Paracetamol 500mg', line: 'Line-01', stage: 'Compression', records: '4.8M', status: 'Running' },
    { id: 'BT-2026-002', product: 'Ibuprofen 400mg', line: 'Line-02', stage: 'Coating', records: '3.9M', status: 'Running' },
    { id: 'BT-2026-003', product: 'Aspirin 100mg', line: 'Line-04', stage: 'Packing', records: '5.1M', status: 'Running' },
    { id: 'BT-2026-004', product: 'Omeprazole 20mg', line: 'Line-03', stage: 'Granulation', records: '2.6M', status: 'Hold' },
    { id: 'BT-2026-005', product: 'Metformin 850mg', line: 'Line-05', stage: 'Drying', records: '4.4M', status: 'Running' },
    { id: 'BT-2026-006', product: 'Amoxicillin 250mg', line: 'Line-06', stage: 'Granulation', records: '3.2M', status: 'Running' },
    { id: 'BT-2026-007', product: 'Cetirizine 10mg', line: 'Line-02', stage: 'Coating', records: '6.0M', status: 'Completed' },
    { id: 'BT-2026-008', product: 'Lisinopril 5mg', line: 'Line-07', stage: 'Packing', records: '1.9M', status: 'Hold' }
  ];

  currentBatchId = 'BT-2026-001';
  progressSteps: ProgressStep[] = [
    { name: 'Material Dispensing', value: 'E-sign complete · 06:10', status: 'completed' },
    { name: 'Sifting & Milling', value: 'Particle size verified', status: 'completed' },
    { name: 'Granulation', value: '8,420 samples · 07:45', status: 'completed' },
    { name: 'Drying', value: 'LOD 1.8% — released', status: 'completed' },
    { name: 'Blending', value: 'Blend uniformity passed', status: 'completed' },
    { name: 'Compression', value: 'Live CPP capture · in progress', status: 'active' },
    { name: 'Coating', value: 'Queued from MES', status: 'pending' },
    { name: 'In-Process QC', value: 'Dissolution sampling pending', status: 'pending' },
    { name: 'Packing', value: 'Serialization pending', status: 'pending' },
    { name: 'Final Release', value: 'QA review not started', status: 'pending' },
  ];

  machines: Machine[] = [
    { name: 'Granulator-1', area: 'Granulation', temperature: '68 C', pressure: '2.4 bar', vibration: '1.8 mm/s', status: 'running', load: 76 },
    { name: 'Fluid Bed Dryer-1', area: 'Drying', temperature: '85 C', pressure: '1.8 bar', vibration: '1.2 mm/s', status: 'running', load: 81 },
    { name: 'Tablet Press-1', area: 'Compression', temperature: '42 C', pressure: '3.2 bar', vibration: '2.1 mm/s', status: 'running', load: 88 },
    { name: 'Tablet Press-2', area: 'Compression', temperature: '38 C', pressure: '0 bar', vibration: '3.7 mm/s', status: 'warning', load: 54 },
    { name: 'Coating Pan-1', area: 'Coating', temperature: '55 C', pressure: '1.5 bar', vibration: '1.5 mm/s', status: 'running', load: 69 },
    { name: 'Packing Line-1', area: 'Packing', temperature: '28 C', pressure: '0.8 bar', vibration: '1.0 mm/s', status: 'running', load: 91 },
    { name: 'Granulator-2', area: 'Granulation', temperature: '92 C', pressure: '0 bar', vibration: '4.8 mm/s', status: 'error', load: 22 },
    { name: 'Blister Pack-1', area: 'Packing', temperature: '45 C', pressure: '1.2 bar', vibration: '1.7 mm/s', status: 'running', load: 84 }
  ];

  alerts: Alert[] = [
    { time: '14:32', level: 'HIGH', source: 'PLC-GR-02', message: 'Granulator-2 temperature exceeded validated operating band' },
    { time: '14:15', level: 'MEDIUM', source: 'MES-BR-004', message: 'Batch BT-2026-004 hold: material verification pending QA release' },
    { time: '13:48', level: 'LOW', source: 'CMMS-TP-02', message: 'Preventive maintenance due for Tablet Press-2 in 16 runtime hours' },
    { time: '13:20', level: 'MEDIUM', source: 'SCADA-CP-01', message: 'Coating Pan-1 pressure fluctuation detected for 9 minutes' },
    { time: '12:55', level: 'LOW', source: 'EMS-RM-12', message: 'Room humidity stable at 58%, within action limits' }
  ];

  workOrders: WorkOrder[] = [
    { id: 'WO-2026-101', time: '08:00', product: 'Paracetamol 500mg', units: '50,000 units', status: 'completed' },
    { id: 'WO-2026-102', time: '10:00', product: 'Ibuprofen 400mg', units: '30,000 units', status: 'in-progress' },
    { id: 'WO-2026-103', time: '14:00', product: 'Aspirin 100mg', units: '40,000 units', status: 'in-progress' },
    { id: 'WO-2026-104', time: '16:00', product: 'Omeprazole 20mg', units: '25,000 units', status: 'pending' }
  ];

  public throughputChartType: ChartType = 'line';
  public throughputChartData: ChartConfiguration<'line'>['data'] = {
    labels: ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00'],
    datasets: [
      {
        label: 'Target output',
        data: [110, 225, 338, 450, 565, 680, 790],
        borderColor: '#766f8f',
        backgroundColor: 'rgba(118, 111, 143, 0.08)',
        borderWidth: 2,
        borderDash: [6, 5],
        fill: false,
        tension: 0.35,
        pointRadius: 0
      },
      {
        label: 'Actual output',
        data: [104, 218, 331, 428, 551, 664, 748],
        borderColor: '#8226f5',
        backgroundColor: 'rgba(130, 38, 245, 0.12)',
        borderWidth: 3,
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#e625ea',
        pointBorderColor: '#fff',
        pointHoverRadius: 6
      }
    ]
  };

  public tagVolumeChartType: ChartType = 'bar';
  public tagVolumeChartData: ChartConfiguration<'bar'>['data'] = {
    labels: ['Granulation', 'Drying', 'Compression', 'Coating', 'Packing', 'Utilities'],
    datasets: [
      {
        label: 'Samples per hour',
        data: [7200, 6100, 9400, 5300, 8800, 4100],
        backgroundColor: ['#8226f5', '#9b54f7', '#b06dfa', '#c983fb', '#e625ea', '#766f8f'],
        borderRadius: 6,
        maxBarThickness: 34
      }
    ]
  };

  public qualityChartType: ChartType = 'doughnut';
  public qualityChartData: ChartConfiguration<'doughnut'>['data'] = {
    labels: ['Validated', 'Warning', 'Rejected'],
    datasets: [
      {
        data: [99.92, 0.06, 0.02],
        backgroundColor: ['#2e7d4f', '#c47a00', '#b32642'],
        borderColor: '#ffffff',
        borderWidth: 3
      }
    ]
  };

  public trendChartOptions: ChartOptions<'line'> = this.baseCartesianOptions<'line'>();
  public barChartOptions: ChartOptions<'bar'> = this.baseCartesianOptions<'bar'>();
  public doughnutChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 10,
          usePointStyle: true,
          color: '#766f8f',
          font: { size: 11 }
        }
      },
      tooltip: {
        backgroundColor: '#2f2946',
        padding: 10,
        displayColors: false
      }
    },
    cutout: '68%'
  };

  getStatusText(status: string): string {
    switch (status) {
      case 'completed': return 'Completed';
      case 'in-progress': return 'In Progress';
      case 'pending': return 'Pending';
      default: return status;
    }
  }

  getAlertIcon(level: string): string {
    switch (level) {
      case 'HIGH': return 'error';
      case 'MEDIUM': return 'warning';
      case 'LOW': return 'info';
      default: return 'info';
    }
  }

  private baseCartesianOptions<TType extends 'line' | 'bar'>(): ChartOptions<TType> {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 10,
            usePointStyle: true,
            pointStyle: 'circle',
            color: '#766f8f',
            font: { size: 11, weight: 500 }
          }
        },
        tooltip: {
          backgroundColor: '#2f2946',
          padding: 10,
          titleFont: { size: 12 },
          bodyFont: { size: 12 },
          displayColors: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(123, 97, 255, 0.10)' },
          ticks: { font: { size: 10 }, color: '#766f8f' }
        },
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 }, color: '#766f8f' }
        }
      }
    } as unknown as ChartOptions<TType>;
  }
}
