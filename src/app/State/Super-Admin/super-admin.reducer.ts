
import { createReducer, on } from '@ngrx/store';

import {
  getSuperAdminShopsRequest,
  getSuperAdminShopsSuccess,
  getSuperAdminShopsFailure,

  getSuperAdminShopByIdRequest,
  getSuperAdminShopByIdSuccess,
  getSuperAdminShopByIdFailure,

  createSuperAdminShopRequest,
  createSuperAdminShopSuccess,
  createSuperAdminShopFailure,

  updateSuperAdminShopRequest,
  updateSuperAdminShopSuccess,
  updateSuperAdminShopFailure,

  deleteSuperAdminShopRequest,
  deleteSuperAdminShopSuccess,
  deleteSuperAdminShopFailure,

  updateSuperAdminShopStatusRequest,
  updateSuperAdminShopStatusSuccess,
  updateSuperAdminShopStatusFailure
} from './super-admin.action';

// STATE INTERFACE
export interface SuperAdminState {
  shops: any[];
  selectedShop: any;
  loading: boolean;
  error: any;
}

// INITIAL STATE
export const initialSuperAdminState: SuperAdminState = {
  shops: [],
  selectedShop: null,
  loading: false,
  error: null
};

// REDUCER
export const superAdminReducer = createReducer(
  initialSuperAdminState,

  // GET ALL SHOPS
  on(getSuperAdminShopsRequest, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(getSuperAdminShopsSuccess, (state, { payload }) => ({
    ...state,
    shops: payload,
    loading: false,
    error: null
  })),

  // GET SHOP BY ID
  on(getSuperAdminShopByIdRequest, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(getSuperAdminShopByIdSuccess, (state, { payload }) => ({
    ...state,
    selectedShop: payload,
    loading: false,
    error: null
  })),

  // CREATE SHOP
  on(createSuperAdminShopRequest, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(createSuperAdminShopSuccess, (state, { payload }) => ({
    ...state,
    shops: [...state.shops, payload],
    loading: false,
    error: null
  })),

  // UPDATE SHOP
  on(updateSuperAdminShopRequest, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(updateSuperAdminShopSuccess, (state, { payload }) => ({
    ...state,
    shops: state.shops.map((shop) =>
      shop.id === payload.id ? payload : shop
    ),
    selectedShop:
      state.selectedShop?.id === payload.id
        ? payload
        : state.selectedShop,
    loading: false,
    error: null
  })),

  // DELETE SHOP
  on(deleteSuperAdminShopRequest, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(deleteSuperAdminShopSuccess, (state, { shopId }) => ({
    ...state,
    shops: state.shops.filter((shop) => shop.id !== shopId),
    selectedShop:
      state.selectedShop?.id === shopId
        ? null
        : state.selectedShop,
    loading: false,
    error: null
  })),

  // UPDATE SHOP STATUS
  on(updateSuperAdminShopStatusRequest, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(updateSuperAdminShopStatusSuccess, (state, { payload }) => ({
    ...state,
    shops: state.shops.map((shop) =>
      shop.id === payload.id ? payload : shop
    ),
    selectedShop:
      state.selectedShop?.id === payload.id
        ? payload
        : state.selectedShop,
    loading: false,
    error: null
  })),

  // COMMON FAILURE HANDLERS
  on(
    getSuperAdminShopsFailure,
    getSuperAdminShopByIdFailure,
    createSuperAdminShopFailure,
    updateSuperAdminShopFailure,
    deleteSuperAdminShopFailure,
    updateSuperAdminShopStatusFailure,
    (state, { error }) => ({
      ...state,
      loading: false,
      error
    })
  )
);
