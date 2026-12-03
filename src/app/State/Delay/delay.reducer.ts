import { createReducer, on } from '@ngrx/store';
import { clearDelayStatus, delayStatusReceived } from './delay.action';
import { DelayStatusEvent } from './delay.service';

export interface DelayState {
  event: DelayStatusEvent | null;
}

export const initialDelayState: DelayState = { event: null };

export const delayReducer = createReducer(
  initialDelayState,
  on(delayStatusReceived, (state, { event }) => ({ ...state, event })),
  on(clearDelayStatus, () => initialDelayState)
);
