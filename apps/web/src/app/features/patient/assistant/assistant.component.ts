import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HealthDataService } from '../../../core/services/health-data.service';
import { ChatPanelComponent } from '../../../shared/components/chat-panel/chat-panel.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PageHeaderComponent } from '../../../shared/components/page-header/page-header.component';

@Component({
  selector: 'app-assistant',
  imports: [RouterLink, ChatPanelComponent, IconComponent, PageHeaderComponent],
  templateUrl: './assistant.component.html',
  styleUrl: './assistant.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssistantComponent {
  private readonly health = inject(HealthDataService);

  protected readonly gaps = this.health.gaps;
  protected readonly suggestions = ['Is my HbA1c getting worse?', 'Explain my LDL cholesterol', 'What is missing from my records?', 'Summarise my last report'];
  protected readonly counts = computed(() => {
    const docs = this.health.documents();
    const by = (t: string) => docs.filter((d) => d.type === t).length;
    return [
      { label: 'Lab reports', n: by('LAB_REPORT') },
      { label: 'Prescriptions', n: by('PRESCRIPTION') },
      { label: 'Imaging reports', n: by('IMAGING') },
      { label: 'Other', n: docs.length - by('LAB_REPORT') - by('PRESCRIPTION') - by('IMAGING') },
    ];
  });
}
