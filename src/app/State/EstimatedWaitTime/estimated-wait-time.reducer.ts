import { createReducer, on } from '@ngrx/store';
import {
  clearEstimatedWaitTime,
  estimatedWaitTimeFailed,
  estimatedWaitTimeReceived
} from './estimated-wait-time.action';
import { EstimatedWaitTimeEvent } from './estimated-wait-time.service';

export interface EstimatedWaitTimeState {
  event: EstimatedWaitTimeEvent | null;
  error: string | null;
}

export const initialEstimatedWaitTimeState: EstimatedWaitTimeState = {
  event: null,
  error: null
};

export const estimatedWaitTimeReducer = createReducer(
  initialEstimatedWaitTimeState,
  on(estimatedWaitTimeReceived, (state, { event }) => ({
    ...state,
    event,
    error: null
  })),
  on(estimatedWaitTimeFailed, (state, { error }) => ({ ...state, error })),
  on(clearEstimatedWaitTime, () => initialEstimatedWaitTimeState)
);
