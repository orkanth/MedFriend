import { Pipe, PipeTransform } from '@angular/core';

export type Tone = 'red' | 'amber' | 'green' | 'blue' | 'gray';

const MAP: Record<string, Tone> = {
  HIGH: 'red', LOW: 'amber', NORMAL: 'green',
  URGENT: 'red', WATCH: 'amber', INFO: 'blue',
  READY: 'green', PROCESSING: 'blue', UPLOADED: 'gray', FAILED: 'red',
  ACTIVE: 'green', PENDING: 'amber',
};

/** Maps a flag / severity / status code to a badge colour. */
@Pipe({ name: 'tone' })
export class TonePipe implements PipeTransform {
  transform(code: string): Tone {
    return MAP[code] ?? 'gray';
  }
}
