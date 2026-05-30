import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css'
})
export class PaginationComponent {
  @Input() length = 0;
  @Input() pageSize = 10;
  @Input() page = 1;
  @Output() pageChange = new EventEmitter<{ pageIndex: number; pageSize: number }>();

  get totalPages(): number {
    return Math.ceil(this.length / this.pageSize) || 1;
  }

  get pageNumbers(): number[] {
    const pages = [];
    const maxVisible = 7;
    let start = Math.max(1, this.page - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  changePage(p: number) {
    if (p >= 1 && p <= this.totalPages && p !== this.page) {
      this.pageChange.emit({ pageIndex: p - 1, pageSize: this.pageSize });
    }
  }
}
