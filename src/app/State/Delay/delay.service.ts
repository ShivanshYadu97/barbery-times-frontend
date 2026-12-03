import { Injectable, NgZone } from '@angular/core';
import { Observable } from 'rxjs';
import { BASE_API_URL } from 'src/app/config/api';

export interface DelayStatusEvent {
  shopId: number;
  barberId: number;
  delayStatus: 'ON' | 'OFF';
  triggerStartTime: string | null;
  triggerEndTime: string | null;
  serverTime: string;
}

@Injectable({ providedIn: 'root' })
export class DelayService {
  constructor(private zone: NgZone) {}

  listenToDelayStatus(shopId: number, barberId: number): Observable<DelayStatusEvent> {
    return new Observable<DelayStatusEvent>((subscriber) => {
      const url = new URL(`${BASE_API_URL}/api/queue/delay/events`);
      url.searchParams.set('shopId', String(shopId));
      url.searchParams.set('barberId', String(barberId));

      const source = new EventSource(url.toString());   //it keeps the connection open to recieve data from server to browser, also calls the backend
      const onDelayStatus = (event: MessageEvent<string>) => {
        this.zone.run(() => {
          try {
            subscriber.next(JSON.parse(event.data) as DelayStatusEvent);
          } catch (error) {
            subscriber.error(error);
          }
        });
      };

      const onError = () => this.zone.run(() => {
        // EventSource reconnects automatically; retain the last known delay state.
      });

      source.addEventListener('delay-status', onDelayStatus as EventListener);
      source.addEventListener('error', onError);

      return () => {
        source.removeEventListener('delay-status', onDelayStatus as EventListener);
        source.removeEventListener('error', onError);
        source.close();
      };
    });
  }
}
