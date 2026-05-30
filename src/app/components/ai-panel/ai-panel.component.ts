import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { AiAssistantService, AiSuggestion, AiResponse } from '../../service/ai-assistant.service';

@Component({
  selector: 'app-ai-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-panel.component.html',
  styleUrl: './ai-panel.component.scss'
})
export class AiPanelComponent implements OnChanges {
  @Input() context = '';
  @Input() open = false;
  @Output() apply = new EventEmitter<AiSuggestion>();
  @Output() closePanel = new EventEmitter<void>();

  readonly insightOnlyContexts = new Set(['wms']);
  get isInsightOnly() { return this.insightOnlyContexts.has(this.context); }

  loading = false;
  response: AiResponse | null = null;
  applied = new Set<string>();

  constructor(private ai: AiAssistantService) {}

  ngOnChanges() {
    if (this.open && !this.response && !this.loading) {
      this.fetch();
    }
  }

  fetch() {
    this.loading = true;
    this.response = null;
    this.applied.clear();
    this.ai.getSuggestions(this.context).subscribe(r => {
      this.response = r;
      this.loading = false;
    });
  }

  applySuggestion(s: AiSuggestion) {
    this.applied.add(s.field);
    this.apply.emit(s);
  }

  applyAll() {
    this.response?.suggestions.forEach(s => this.applySuggestion(s));
  }

  close() {
    this.closePanel.emit();
  }

  regenerate() {
    this.response = null;
    this.fetch();
  }
}
