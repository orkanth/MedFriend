import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent, IconName } from '../icon/icon.component';

interface Point {
  icon: IconName;
  title: string;
  text: string;
}

/** Split-screen layout shared by login and register. The form is projected into the right panel. */
@Component({
  selector: 'app-auth-layout',
  imports: [IconComponent],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthLayoutComponent {
  readonly headline = input('All your health records. One smart place.');
  readonly lead = input('Upload reports and prescriptions, see trends over time, and get gentle alerts when something changes.');
  readonly showPoints = input(true);

  protected readonly points: Point[] = [
    { icon: 'upload', title: 'Upload anything', text: 'Lab reports, prescriptions, discharge summaries' },
    { icon: 'chat', title: 'Ask the AI assistant', text: 'Plain-language answers with the source shown' },
    { icon: 'share', title: 'Share only graphs', text: 'No doctor or hospital details are ever shared' },
    { icon: 'lock', title: 'Private by design', text: 'Encrypted, consent-based access, full audit trail' },
  ];
}
