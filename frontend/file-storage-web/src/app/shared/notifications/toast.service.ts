import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  type: ToastType;
  text: string;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private messagesSubject = new BehaviorSubject<ToastMessage[]>([]);
  messages$ = this.messagesSubject.asObservable();

  private nextId = 1;

  show(type: ToastType, text: string, durationMs = 4000): void {
    const msg: ToastMessage = {
      id: this.nextId++,
      type,
      text,
    };

    const current = this.messagesSubject.value;
    this.messagesSubject.next([...current, msg]);

    setTimeout(() => {
      this.dismiss(msg.id);
    }, durationMs);
  }

  success(text: string, durationMs = 4000): void {
    this.show('success', text, durationMs);
  }

  error(text: string, durationMs = 4000): void {
    this.show('error', text, durationMs);
  }

  info(text: string, durationMs = 4000): void {
    this.show('info', text, durationMs);
  }

  dismiss(id: number): void {
    const filtered = this.messagesSubject.value.filter((m) => m.id !== id);
    this.messagesSubject.next(filtered);
  }
}
