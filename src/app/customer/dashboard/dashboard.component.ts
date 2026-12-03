
import {
  Component,
  OnDestroy,
  OnInit
} from '@angular/core';

import { Store } from '@ngrx/store';
import { interval, Subscription } from 'rxjs';

import { CustomerService } from 'src/app/State/Customer/customer.service';
import { TestingService } from 'src/app/State/Customer/testing.service';

import {
  loadMyQueue,
  loadMyQueueSuccess,
  loadMyQueueFailure
} from 'src/app/State/Customer/customer.action';

import { CustomerState } from 'src/app/State/Customer/customer.reducer';
import { DelayService, DelayStatusEvent } from 'src/app/State/Delay/delay.service';
import { delayStatusReceived } from 'src/app/State/Delay/delay.action';
import { DelayState } from 'src/app/State/Delay/delay.reducer';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {

  get shopId(): number {
    return this.testingService.shopId;
  }

  get customerId(): number {
    return this.testingService.customerId;
  }

  queue: any = null;

  // Estimated Waiting Time
  countdown = '00:00:00';
  delayTimer = '00:00:00';
  delayEvent: DelayStatusEvent | null = null;

  loading = false;
  error = '';

  private subscription = new Subscription();

  private countdownSubscription?: Subscription;

  constructor(
    private customerService: CustomerService,
    private store: Store<{ customer: CustomerState; delay: DelayState }>,
    private testingService: TestingService,
    private delayService: DelayService
  ) {}

  ngOnInit(): void {
    this.loadMyQueue();
  }

  loadMyQueue(): void {

    this.store.dispatch(
      loadMyQueue({
        shopId: this.shopId,
        customerId: this.customerId
      })
    );

    this.loading = true;
    this.error = '';

    this.subscription.add(
      this.customerService
        .getMyQueue(this.shopId, this.customerId)
        .subscribe({

          next: (data) => {

            console.log('Customer Queue:', data);

            this.store.dispatch(
              loadMyQueueSuccess({
                queue: data
              })
            );

            this.queue = data;
            this.loading = false;

            this.startCountdown();
            this.listenForDelay(data?.barberId);

          },

          error: (error) => {

            console.error('Failed to load customer queue:', error);

            const errorMessage =
              error.status === 404
                ? 'You are not currently in the queue.'
                : 'Unable to load your queue status.';

            this.store.dispatch(
              loadMyQueueFailure({
                error: errorMessage
              })
            );

            this.queue = null;
            this.delayEvent = null;
            this.countdown = '00:00:00';

            this.error = errorMessage;
            this.loading = false;

            this.countdownSubscription?.unsubscribe();
            this.delaySubscription?.unsubscribe();

          }

        })
    );
  }

  private delaySubscription?: Subscription;

  private listenForDelay(barberId: number | null | undefined): void {
    this.delaySubscription?.unsubscribe();
    this.delayEvent = null;
    this.delayTimer = '00:00:00';

    if (!barberId) return;

    this.delaySubscription = this.delayService
      .listenToDelayStatus(this.shopId, Number(barberId))
      .subscribe({
        next: (event) => {
          this.delayEvent = event;
          this.eventReceivedAt = Date.now();
          this.store.dispatch(delayStatusReceived({ event }));
          this.updateDelayTimer();
          this.delayTimerSubscription?.unsubscribe();
          if (event.delayStatus === 'ON') {
            this.delayTimerSubscription = interval(1000).subscribe(() => this.updateDelayTimer());
          }
        },
        error: (error) => console.error('Delay SSE stream failed:', error)
      });
  }

  // Existing Estimated Waiting Time countdown
  startCountdown(): void {

    this.countdownSubscription?.unsubscribe();

    if (!this.queue?.estimatedStartTime) {
      this.countdown = '00:00:00';
      return;
    }

    this.updateCountdown();

    this.countdownSubscription = interval(1000).subscribe(() => {
      this.updateCountdown();
    });

  }

  updateCountdown(): void {

    const targetTime =
      new Date(this.queue.estimatedStartTime).getTime();

    const currentTime = Date.now();

    let remainingSeconds =
      Math.floor((targetTime - currentTime) / 1000);

    if (remainingSeconds <= 0) {
      this.countdown = '00:00:00';
      return;
    }

    const hours =
      Math.floor(remainingSeconds / 3600);

    remainingSeconds %= 3600;

    const minutes =
      Math.floor(remainingSeconds / 60);

    const seconds =
      remainingSeconds % 60;

    this.countdown =
      `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;

  }

  private updateDelayTimer(): void {
    const event = this.delayEvent;
    if (event?.delayStatus !== 'ON' || !event.triggerStartTime) {
      this.delayTimer = '00:00:00';
      return;
    }

    // Align the elapsed timer to the backend clock, then let it tick locally.
    const serverTime = new Date(event.serverTime).getTime();
    const startTime = new Date(event.triggerStartTime).getTime();
    if (!Number.isFinite(serverTime) || !Number.isFinite(startTime)) {
      this.delayTimer = '00:00:00';
      return;
    }

    const elapsedSeconds = Math.max(
      0,
      Math.floor((serverTime - startTime + (Date.now() - this.eventReceivedAt)) / 1000)
    );
    const hours = Math.floor(elapsedSeconds / 3600);
    const minutes = Math.floor((elapsedSeconds % 3600) / 60);
    const seconds = elapsedSeconds % 60;
    this.delayTimer = `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }

  private eventReceivedAt = Date.now();
  private delayTimerSubscription?: Subscription;

  private pad(value: number): string {
    return value.toString().padStart(2, '0');
  }

  ngOnDestroy(): void {

    this.subscription.unsubscribe();

    this.countdownSubscription?.unsubscribe();
    this.delaySubscription?.unsubscribe();
    this.delayTimerSubscription?.unsubscribe();

  }

}
