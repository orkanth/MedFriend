import { ChangeDetectionStrategy, Component, ElementRef, effect, inject, input, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../../../core/services/chat.service';
import { ChatMessage } from '../../models/health.models';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-chat-panel',
  imports: [FormsModule, IconComponent],
  templateUrl: './chat-panel.component.html',
  styleUrl: './chat-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatPanelComponent {
  private readonly chat = inject(ChatService);

  readonly mode = input<'PATIENT' | 'DOCTOR'>('PATIENT');
  readonly title = input('Health Assistant');
  readonly subtitle = input('Answers use only your own records');
  readonly intro = input('Ask about your reports, trends or medicines.');
  readonly suggestions = input<string[]>([]);

  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly typing = signal(false);
  protected draft = '';
  private readonly log = viewChild<ElementRef<HTMLElement>>('log');

  constructor() {
    // keep the newest message in view
    effect(() => {
      this.messages();
      this.typing();
      queueMicrotask(() => {
        const el = this.log()?.nativeElement;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });
  }

  protected send(text: string = this.draft): void {
    const q = text.trim();
    if (!q || this.typing()) return;
    this.draft = '';
    this.messages.update((m) => [...m, { role: 'user', text: q }]);
    this.typing.set(true);
    this.chat.ask(q, this.mode()).subscribe((reply) => {
      this.typing.set(false);
      this.messages.update((m) => [...m, reply]);
    });
  }
}
