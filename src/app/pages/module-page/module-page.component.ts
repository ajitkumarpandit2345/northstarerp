import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ERP_MODULES } from '../../data/mock-data';

@Component({
  selector: 'erp-module-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page-heading">
      <div><div class="eyebrow">WORKSPACE <span class="eyebrow-line"></span> MODULE OVERVIEW</div>
        <h1>{{ module()?.label ?? 'ERP module' }}</h1>
        <p>{{ module()?.description }}</p></div>
      <a routerLink="/" class="button button-secondary">← Back to dashboard</a>
    </div>
    <section class="module-intro panel">
      <div class="module-intro-icon">{{ module()?.icon }}</div>
      <div><span class="module-tag">IMPLEMENTATION ROADMAP</span><h2>{{ module()?.label }} workspace</h2>
        <p>This module is included in the approved 15-module ERP scope. The first prototype release focuses on the shared application shell, design system and interactive executive dashboard.</p></div>
      <span class="status status-pending"><i></i> Planned</span>
    </section>
    <div class="module-cards">
      <article class="panel module-card"><span class="metric-icon blue">▤</span><h3>Module screens</h3><p>List, detail, create and edit screens will be added in this module's implementation phase.</p></article>
      <article class="panel module-card"><span class="metric-icon mint">✓</span><h3>Frontend workflows</h3><p>Forms, validations, filters, status changes and browser-side persistence will be implemented with sample data.</p></article>
      <article class="panel module-card"><span class="metric-icon violet">◫</span><h3>Reports & insights</h3><p>Module-specific KPIs, charts, exports and role-aware views are part of the roadmap.</p></article>
    </div>
    <div class="panel next-step"><div><h3>Next implementation step</h3><p>Build the functional screens and local data workflows for {{ module()?.label }}.</p></div><span class="roadmap-pill">Prototype roadmap</span></div>
  `
})
export class ModulePageComponent {
  private route = inject(ActivatedRoute);
  readonly module = computed(() => {
    const id = this.route.snapshot.paramMap.get('module');
    return ERP_MODULES.find(m => m.id === id);
  });
}
