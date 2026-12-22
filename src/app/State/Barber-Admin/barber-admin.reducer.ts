import { createReducer, on } from '@ngrx/store';

import {
  getBarberAdminServices,
  getBarberAdminServicesSuccess,
  getBarberAdminServicesFailure,

  createBarberAdminService,
  createBarberAdminServiceSuccess,
  createBarberAdminServiceFailure,

  updateBarberAdminService,
  updateBarberAdminServiceSuccess,
  updateBarberAdminServiceFailure,

  deleteBarberAdminService,
  deleteBarberAdminServiceSuccess,
  deleteBarberAdminServiceFailure,

  getBarberAdminBarbers,
  getBarberAdminBarbersSuccess,
  getBarberAdminBarbersFailure,

  createBarberAdminBarber,
  createBarberAdminBarberSuccess,
  createBarberAdminBarberFailure,

  updateBarberAdminBarber,
  updateBarberAdminBarberSuccess,
  updateBarberAdminBarberFailure,

  deleteBarberAdminBarber,
  deleteBarberAdminBarberSuccess,
  deleteBarberAdminBarberFailure
} from './barber-admin.action';

export interface BarberAdminState {
  services: any[];
  barbers: any[];
  loading: boolean;
  error: any;
}

export const initialState: BarberAdminState = {
  services: [],
  barbers: [],
  loading: false,
  error: null
};

export const barberAdminReducer = createReducer(
  initialState,

  // ===============================
  // GET SERVICES
  // ===============================

  on(getBarberAdminServices, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(getBarberAdminServicesSuccess, (state, { payload }) => ({
    ...state,
    services: payload,
    loading: false,
    error: null
  })),

  on(getBarberAdminServicesFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // CREATE SERVICE
  // ===============================

  on(createBarberAdminService, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(createBarberAdminServiceSuccess, (state, { payload }) => ({
    ...state,
    services: [...state.services, payload],
    loading: false,
    error: null
  })),

  on(createBarberAdminServiceFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // UPDATE SERVICE
  // ===============================

  on(updateBarberAdminService, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(updateBarberAdminServiceSuccess, (state, { payload }) => ({
    ...state,
    services: state.services.map((service) =>
      service.id === payload.id
        ? payload
        : service
    ),
    loading: false,
    error: null
  })),

  on(updateBarberAdminServiceFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // DELETE / DEACTIVATE SERVICE
  // ===============================

  on(deleteBarberAdminService, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(deleteBarberAdminServiceSuccess, (state, { id }) => ({
    ...state,
    services: state.services.map((service) =>
      service.id === id
        ? { ...service, active: false }
        : service
    ),
    loading: false,
    error: null
  })),

  on(deleteBarberAdminServiceFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // GET BARBERS BY SHOP
  // ===============================

  on(getBarberAdminBarbers, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(getBarberAdminBarbersSuccess, (state, { payload }) => ({
    ...state,
    barbers: payload,
    loading: false,
    error: null
  })),

  on(getBarberAdminBarbersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // CREATE BARBER
  // ===============================

  on(createBarberAdminBarber, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(createBarberAdminBarberSuccess, (state, { payload }) => ({
    ...state,
    barbers: [...state.barbers, payload],
    loading: false,
    error: null
  })),

  on(createBarberAdminBarberFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // UPDATE BARBER
  // ===============================

  on(updateBarberAdminBarber, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(updateBarberAdminBarberSuccess, (state, { payload }) => ({
    ...state,
    barbers: state.barbers.map((barber) =>
      barber.id === payload.id ? payload : barber
    ),
    loading: false,
    error: null
  })),

  on(updateBarberAdminBarberFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),


  // ===============================
  // DELETE / DEACTIVATE BARBER
  // ===============================

  on(deleteBarberAdminBarber, (state) => ({
    ...state,
    loading: true,
    error: null
  })),

  on(deleteBarberAdminBarberSuccess, (state, { barberId }) => ({
    ...state,
    barbers: state.barbers.map((barber) =>
      barber.id === barberId
        ? { ...barber, active: false, shiftActive: false }
        : barber
    ),
    loading: false,
    error: null
  })),

  on(deleteBarberAdminBarberFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  }))
);
