
import { createAction, props } from '@ngrx/store';

// GET ALL SHOPS
export const getSuperAdminShopsRequest = createAction(
  '[Super Admin] Get Shops Request'
);

export const getSuperAdminShopsSuccess = createAction(
  '[Super Admin] Get Shops Success',
  props<{ payload: any[] }>()
);

export const getSuperAdminShopsFailure = createAction(
  '[Super Admin] Get Shops Failure',
  props<{ error: any }>()
);

// GET SHOP BY ID
export const getSuperAdminShopByIdRequest = createAction(
  '[Super Admin] Get Shop By Id Request',
  props<{ shopId: number }>()
);

export const getSuperAdminShopByIdSuccess = createAction(
  '[Super Admin] Get Shop By Id Success',
  props<{ payload: any }>()
);

export const getSuperAdminShopByIdFailure = createAction(
  '[Super Admin] Get Shop By Id Failure',
  props<{ error: any }>()
);

// CREATE SHOP
export const createSuperAdminShopRequest = createAction(
  '[Super Admin] Create Shop Request',
  props<{ payload: any }>()
);

export const createSuperAdminShopSuccess = createAction(
  '[Super Admin] Create Shop Success',
  props<{ payload: any }>()
);

export const createSuperAdminShopFailure = createAction(
  '[Super Admin] Create Shop Failure',
  props<{ error: any }>()
);

// UPDATE SHOP
export const updateSuperAdminShopRequest = createAction(
  '[Super Admin] Update Shop Request',
  props<{ shopId: number; payload: any }>()
);

export const updateSuperAdminShopSuccess = createAction(
  '[Super Admin] Update Shop Success',
  props<{ payload: any }>()
);

export const updateSuperAdminShopFailure = createAction(
  '[Super Admin] Update Shop Failure',
  props<{ error: any }>()
);

// DELETE SHOP
export const deleteSuperAdminShopRequest = createAction(
  '[Super Admin] Delete Shop Request',
  props<{ shopId: number }>()
);

export const deleteSuperAdminShopSuccess = createAction(
  '[Super Admin] Delete Shop Success',
  props<{ shopId: number }>()
);

export const deleteSuperAdminShopFailure = createAction(
  '[Super Admin] Delete Shop Failure',
  props<{ error: any }>()
);

// UPDATE SHOP STATUS
export const updateSuperAdminShopStatusRequest = createAction(
  '[Super Admin] Update Shop Status Request',
  props<{ shopId: number; isOpen: boolean }>()
);

export const updateSuperAdminShopStatusSuccess = createAction(
  '[Super Admin] Update Shop Status Success',
  props<{ payload: any }>()
);

export const updateSuperAdminShopStatusFailure = createAction(
  '[Super Admin] Update Shop Status Failure',
  props<{ error: any }>()
);
