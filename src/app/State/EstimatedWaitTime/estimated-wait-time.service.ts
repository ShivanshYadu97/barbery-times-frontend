import { Injectable, NgZone } from '@angular/core';
import { Store } from '@ngrx/store';
import { catchError, map, Observable, of, Subscription } from 'rxjs';
import { BASE_API_URL } from 'src/app/config/api';
import {
  estimatedWaitTimeFailed,
  estimatedWaitTimeReceived
} from './estimated-wait-time.action';

export interface EstimatedWaitTimeEvent {
  shopId: number;
  barberId: number;
  customerId: number;
  queuePosition: number | null;
  estimatedWaitTime: string;
  countdownRunning: boolean;
  inQueue: boolean;
}

@Injectable({ providedIn: 'root' })
export class EstimatedWaitTimeService {
  constructor(
    private zone: NgZone,
    private store: Store
  ) {}

  // SSE gives the current EWT immediately, then sends recalculated values on queue changes.
  connectToEstimatedWaitTime(
    shopId: number,
    barberId: number,
    customerId: number
  ): Subscription {
    const url = new URL(`${BASE_API_URL}/api/queue/estimated-wait-time/events`);
    url.searchParams.set('shopId', String(shopId));
    url.searchParams.set('barberId', String(barberId));
    url.searchParams.set('customerId', String(customerId));

    return new Observable<EstimatedWaitTimeEvent>((subscriber) => {
      const source = new EventSource(url.toString());
      const onEstimatedWaitTime = (event: MessageEvent<string>) => {
        this.zone.run(() => {
          try {
            subscriber.next(JSON.parse(event.data) as EstimatedWaitTimeEvent);
          } catch (error) {
            subscriber.error(error);
          }
        });
      };
      const onError = () => {
        // EventSource reconnects automatically; keep the last EWT until it reconnects.
        console.warn('Estimated Wait Time SSE disconnected; reconnecting.');
      };

      source.addEventListener('estimated-wait-time', onEstimatedWaitTime as EventListener);
      source.addEventListener('error', onError);

      return () => {
        source.removeEventListener('estimated-wait-time', onEstimatedWaitTime as EventListener);
        source.removeEventListener('error', onError);
        source.close();
      };
    }).pipe(
      map((event) => estimatedWaitTimeReceived({ event })),
      catchError((error) => {
        const message = error?.message || 'Failed to read Estimated Wait Time update';
        return of(estimatedWaitTimeFailed({ error: message }));
      })
    ).subscribe((action) => this.store.dispatch(action));
  }
}
