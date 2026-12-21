import { Component, ElementRef, HostListener, input, output, signal, inject } from '@angular/core';
import { ExportFormat } from '../../services/erp-export.utils';

@Component({
  selector: 'erp-export-menu',
  standalone: true,
  template: `
    <div class="export-wrap">
      <button type="button" class="button button-secondary" (click)="open.set(!open())">
        ↧ <span>{{ label() }}</span> <span class="export-caret">▾</span>
      </button>
      @if (open()) {
        <div class="export-menu" role="menu">
          <button type="button" (click)="choose('excel')"><span>▤</span> Excel (.xls)</button>
          <button type="button" (click)="choose('pdf')"><span>◫</span> PDF (.pdf)</button>
          <button type="button" (click)="choose('ppt')"><span>▥</span> PowerPoint (.pptx)</button>
          <button type="button" (click)="choose('word')"><span>≡</span> Word (.doc)</button>
        </div>
      }
    </div>
  `
})
export class ExportMenuComponent {
  private readonly el = inject(ElementRef<HTMLElement>);
  readonly label = input('Export');
  readonly selected = output<ExportFormat>();
  readonly open = signal(false);

  choose(format: ExportFormat): void {
    this.open.set(false);
    this.selected.emit(format);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: Event): void {
    if (this.open() && !this.el.nativeElement.contains(event.target)) {
      this.open.set(false);
    }
  }
}
