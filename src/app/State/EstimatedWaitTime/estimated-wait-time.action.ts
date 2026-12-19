import { createAction, props } from '@ngrx/store';
import { EstimatedWaitTimeEvent } from './estimated-wait-time.service';

export const estimatedWaitTimeReceived = createAction(
  '[Estimated Wait Time] Event Received',
  props<{ event: EstimatedWaitTimeEvent }>()
);

export const estimatedWaitTimeFailed = createAction(
  '[Estimated Wait Time] Stream Failed',
  props<{ error: string }>()
);

export const clearEstimatedWaitTime = createAction(
  '[Estimated Wait Time] Clear'
);
