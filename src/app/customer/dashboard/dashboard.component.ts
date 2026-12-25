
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
import { clearDelayStatus, delayStatusReceived } from 'src/app/State/Delay/delay.action';
import { DelayState } from 'src/app/State/Delay/delay.reducer';
import {
  clearEstimatedWaitTime
} from 'src/app/State/EstimatedWaitTime/estimated-wait-time.action';
import {
  EstimatedWaitTimeEvent,
  EstimatedWaitTimeService
} from 'src/app/State/EstimatedWaitTime/estimated-wait-time.service';
import { EstimatedWaitTimeState } from 'src/app/State/EstimatedWaitTime/estimated-wait-time.reducer';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {

  get customerName(): string {
    return this.testingService.customerName;
  }

  get shopName(): string {
    return this.testingService.shopName;
  }

  get barberName(): string {
    return this.testingService.barberName;
  }

  get shopId(): number {
    return this.testingService.shopId;
  }

  get customerId(): number {
    return this.testingService.customerId;
  }

  queue: any = null;

  // Estimated Waiting Time
  countdown = '00:00:00';
  estimatedWaitEvent: EstimatedWaitTimeEvent | null = null;
  delayTimer = '00:00:00';
  delayEvent: DelayStatusEvent | null = null;
  displayDelayTimer = false;
  diceRoll = false;

  loading = false;
  error = '';

  private subscription = new Subscription();

  constructor(
    private customerService: CustomerService,
    private store: Store<{
      customer: CustomerState;
      delay: DelayState;
      estimatedWaitTime: EstimatedWaitTimeState;
    }>,
    private testingService: TestingService,
    private delayService: DelayService,
    private estimatedWaitTimeService: EstimatedWaitTimeService
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.store.select((state) => state.estimatedWaitTime.event).subscribe((event) => {
        this.applyEstimatedWaitTimeEvent(event);
      })
    );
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

            this.listenForDelay(data?.barberId);
            this.listenForEstimatedWaitTime(data?.barberId);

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
            this.estimatedWaitEvent = null;
            this.stopDelayDisplayCycle();
            this.store.dispatch(clearDelayStatus());
            this.store.dispatch(clearEstimatedWaitTime());

            this.error = errorMessage;
            this.loading = false;

            this.delaySubscription?.unsubscribe();
            this.estimatedWaitCountdownSubscription?.unsubscribe();
            this.estimatedWaitSubscription?.unsubscribe();

          }

        })
    );
  }

  private delaySubscription?: Subscription;
  private estimatedWaitSubscription?: Subscription;
  private estimatedWaitCountdownSubscription?: Subscription;
  private estimatedWaitReceivedAt = Date.now();
  private estimatedWaitBaseSeconds = 0;
  private pausedEstimatedWaitSeconds: number | null = null;
  private displayCycleSubscription?: Subscription;
  private diceRollResetTimeout?: ReturnType<typeof setTimeout>;

  private listenForEstimatedWaitTime(barberId: number | null | undefined): void {
    this.estimatedWaitSubscription?.unsubscribe();
    this.estimatedWaitCountdownSubscription?.unsubscribe();
    this.store.dispatch(clearEstimatedWaitTime());
    this.estimatedWaitEvent = null;
    this.countdown = '00:00:00';
    this.pausedEstimatedWaitSeconds = null;

    if (!barberId || !this.customerId || !this.shopId) return;

    this.estimatedWaitSubscription = this.estimatedWaitTimeService
      .connectToEstimatedWaitTime(this.shopId, Number(barberId), this.customerId);
  }

  private applyEstimatedWaitTimeEvent(event: EstimatedWaitTimeEvent | null): void {
    this.estimatedWaitEvent = event;
    this.estimatedWaitCountdownSubscription?.unsubscribe();

    if (!event || !event.inQueue) {
      this.countdown = '00:00:00';
      this.pausedEstimatedWaitSeconds = null;
      return;
    }

    this.estimatedWaitBaseSeconds = this.parseTime(event.estimatedWaitTime);
    this.estimatedWaitReceivedAt = Date.now();
    this.updateEstimatedWaitCountdown();

    if (event.countdownRunning && !this.isDelayOn() && this.estimatedWaitBaseSeconds > 0) {
      this.estimatedWaitCountdownSubscription = interval(1000).subscribe(() => {
        this.updateEstimatedWaitCountdown();
      });
    }
  }

  private updateEstimatedWaitCountdown(): void {
    const elapsedSeconds = this.estimatedWaitEvent?.countdownRunning && !this.isDelayOn()
      ? Math.floor((Date.now() - this.estimatedWaitReceivedAt) / 1000)
      : 0;
    const remainingSeconds = this.pausedEstimatedWaitSeconds !== null
      ? this.pausedEstimatedWaitSeconds
      : Math.max(0, this.estimatedWaitBaseSeconds - elapsedSeconds);
    this.countdown = this.formatTime(remainingSeconds);
  }

  private isDelayOn(): boolean {
    return this.delayEvent?.delayStatus === 'ON';
  }

  private parseTime(value: string | null | undefined): number {
    if (!value) return 0;
    const parts = value.split(':').map(Number);
    if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return 0;
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  private formatTime(totalSeconds: number): string {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
  }

  private listenForDelay(barberId: number | null | undefined): void {
    this.delaySubscription?.unsubscribe();
    this.stopDelayDisplayCycle();
    this.delayEvent = null;
    this.delayTimer = '00:00:00';

    if (!barberId) return;

    this.delaySubscription = this.delayService
      .listenToDelayStatus(this.shopId, Number(barberId))
      .subscribe({
        next: (event) => {
          const wasDelayOn = this.isDelayOn();
          if (event.delayStatus === 'ON' && !wasDelayOn) {
            this.updateEstimatedWaitCountdown();
            this.pausedEstimatedWaitSeconds = this.estimatedWaitEvent
              ? this.parseTime(this.countdown)
              : null;
            this.estimatedWaitCountdownSubscription?.unsubscribe();
          }

          this.delayEvent = event;
          this.eventReceivedAt = Date.now();
          this.store.dispatch(delayStatusReceived({ event }));
          this.updateDelayTimer();

          if (event.delayStatus === 'ON') {
            this.startDelayDisplayCycle();
          } else {
            this.stopDelayDisplayCycle();
          }

          if (event.delayStatus === 'OFF' && wasDelayOn) {
            this.estimatedWaitBaseSeconds = this.pausedEstimatedWaitSeconds ?? this.parseTime(this.countdown);
            this.pausedEstimatedWaitSeconds = null;
            this.estimatedWaitReceivedAt = Date.now();
            if (this.estimatedWaitEvent?.countdownRunning && this.estimatedWaitBaseSeconds > 0) {
              this.estimatedWaitCountdownSubscription = interval(1000).subscribe(() => {
                this.updateEstimatedWaitCountdown();
              });
            }
          }

          this.delayTimerSubscription?.unsubscribe();
          if (event.delayStatus === 'ON') {
            this.delayTimerSubscription = interval(1000).subscribe(() => this.updateDelayTimer());
          }
        },
        error: (error) => console.error('Delay SSE stream failed:', error)
      });
  }

  private startDelayDisplayCycle(): void {
    if (this.displayCycleSubscription && !this.displayCycleSubscription.closed) return;

    this.displayDelayTimer = false;
    this.displayCycleSubscription = interval(5000).subscribe(() => {
      this.displayDelayTimer = !this.displayDelayTimer;
      this.playDiceRoll();
    });
  }

  private stopDelayDisplayCycle(): void {
    this.displayCycleSubscription?.unsubscribe();
    this.displayCycleSubscription = undefined;
    this.displayDelayTimer = false;
    this.diceRoll = false;
    if (this.diceRollResetTimeout) {
      clearTimeout(this.diceRollResetTimeout);
      this.diceRollResetTimeout = undefined;
    }
  }

  private playDiceRoll(): void {
    this.diceRoll = false;
    if (this.diceRollResetTimeout) clearTimeout(this.diceRollResetTimeout);
    this.diceRollResetTimeout = setTimeout(() => {
      this.diceRoll = true;
    }, 20);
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

    this.delaySubscription?.unsubscribe();
    this.delayTimerSubscription?.unsubscribe();
    this.stopDelayDisplayCycle();
    this.estimatedWaitSubscription?.unsubscribe();
    this.estimatedWaitCountdownSubscription?.unsubscribe();

  }

}
