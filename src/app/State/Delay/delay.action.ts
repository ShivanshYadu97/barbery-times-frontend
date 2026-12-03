import { createAction, props } from '@ngrx/store';
import { DelayStatusEvent } from './delay.service';

export const delayStatusReceived = createAction(
  '[Delay] Status Received',
  props<{ event: DelayStatusEvent }>()
);

export const clearDelayStatus = createAction('[Delay] Clear Status');
