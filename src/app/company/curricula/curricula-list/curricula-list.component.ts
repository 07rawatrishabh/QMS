import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ApiService } from '../../../service/api.service';
import { Curriculum } from '../../../models';
import { AuthService } from '../../../service/auth.service';

@Component({ selector: 'app-curricula-list',
  template: `
  <div class="page-container"><div class="action-toolbar"><h2 style="margin:0">Curricula</h2><span class="spacer"></span>
    <a mat-raised-button color="primary" routerLink="/qms/curricula/new"><mat-icon>add</mat-icon> New Curriculum</a>
  </div>
  <div class="table-container"><table mat-table [dataSource]="items">
    <ng-container matColumnDef="curriculum_id"><th mat-header-cell *matHeaderCellDef>ID</th><td mat-cell *matCellDef="let r">{{r.curriculum_id}}</td></ng-container>
    <ng-container matColumnDef="name"><th mat-header-cell *matHeaderCellDef>Name</th><td mat-cell *matCellDef="let r">{{r.name}}</td></ng-container>
    <ng-container matColumnDef="target_role"><th mat-header-cell *matHeaderCellDef>Target Role</th><td mat-cell *matCellDef="let r">{{r.target_role}}</td></ng-container>
    <ng-container matColumnDef="status"><th mat-header-cell *matHeaderCellDef>Status</th><td mat-cell *matCellDef="let r"><span class="status-chip {{r.status}}">{{r.status}}</span></td></ng-container>
    <ng-container matColumnDef="actions"><th mat-header-cell *matHeaderCellDef>Actions</th>
      <td mat-cell *matCellDef="let r">
        <a mat-icon-button [routerLink]="['/qms/curricula', r.id]"><mat-icon>edit</mat-icon></a>
        <button mat-icon-button color="warn" (click)="del(r.id)"><mat-icon>delete</mat-icon></button>
      </td>
    </ng-container>
    <tr mat-header-row *matHeaderRowDef="cols"></tr><tr mat-row *matRowDef="let row; columns: cols;"></tr>
  </table></div></div>`
})
export class CurriculaListComponent implements OnInit {
  items: Curriculum[]=[]; cols=['curriculum_id','name','target_role','status','actions'];
  constructor(private api: ApiService, public auth: AuthService, private snack: MatSnackBar) {}
  ngOnInit() { this.api.get<Curriculum[]>('curricula').subscribe(r=>this.items=r); }
  del(id: number) { if(!confirm('Delete?'))return; this.api.delete(`curricula/${id}`).subscribe({next:()=>{this.snack.open('Deleted','',{duration:2000});this.ngOnInit();}}); }
}
