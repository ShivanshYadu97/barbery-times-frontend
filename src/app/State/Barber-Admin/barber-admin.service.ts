import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { catchError, map, of } from 'rxjs';

import { BASE_API_URL } from 'src/app/config/api';

import {
  getBarberAdminServicesSuccess,
  getBarberAdminServicesFailure,

  createBarberAdminServiceSuccess,
  createBarberAdminServiceFailure,

  updateBarberAdminServiceSuccess,
  updateBarberAdminServiceFailure,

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

@Injectable({
  providedIn: 'root'
})
export class BarberAdminService {

  API_BASE_URL = BASE_API_URL;

  constructor(
    private http: HttpClient,
    private store: Store
  ) {}

  // ===============================
  // GET SERVICES BY SHOP
  // ===============================

  getServicesByShop(shopId: number) {

    const url =
      `${this.API_BASE_URL}/api/barber-menu/shop/${shopId}`;

    return this.http.get<any[]>(url).pipe(

      map((data: any[]) => {

        console.log('Barber admin services:', data);

        return getBarberAdminServicesSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Get barber admin services error:',
          error
        );

        return of(
          getBarberAdminServicesFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // CREATE SERVICE
  // ===============================

  createService(reqData: any) {

    const url =
      `${this.API_BASE_URL}/api/barber-menu`;

    return this.http.post(url, reqData).pipe(

      map((data: any) => {

        console.log('Barber menu created:', data);

        return createBarberAdminServiceSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Create barber menu error:',
          error
        );

        return of(
          createBarberAdminServiceFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // UPDATE SERVICE
  // ===============================

  updateService(
    id: number,
    reqData: any
  ) {

    const url =
      `${this.API_BASE_URL}/api/barber-menu/${id}`;

    return this.http.put(url, reqData).pipe(

      map((data: any) => {

        console.log('Barber menu updated:', data);

        return updateBarberAdminServiceSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Update barber menu error:',
          error
        );

        return of(
          updateBarberAdminServiceFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // DELETE / DEACTIVATE SERVICE
  // ===============================

  deleteService(id: number) {

    const url =
      `${this.API_BASE_URL}/api/barber-menu/${id}`;

    return this.http.delete(url).pipe(

      map(() => {

        console.log(
          'Barber menu deactivated:',
          id
        );

        return deleteBarberAdminServiceSuccess({
          id
        });

      }),

      catchError((error: any) => {

        console.error(
          'Delete barber menu error:',
          error
        );

        return of(
          deleteBarberAdminServiceFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // GET BARBERS BY SHOP
  // ===============================

  getBarbersByShop(shopId: number) {

    this.store.dispatch(
      getBarberAdminBarbers({ shopId })
    );

    const url =
      `${this.API_BASE_URL}/api/barbers/shop/${shopId}`;

    return this.http.get<any[]>(url).pipe(

      map((data: any[]) => {

        console.log('Barber admin barbers:', data);

        return getBarberAdminBarbersSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Get barber admin barbers error:',
          error
        );

        return of(
          getBarberAdminBarbersFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // GET BARBER STATUS FOR DASHBOARD
  // ===============================

  getBarberStatusByShop(shopId: number) {

    this.store.dispatch(
      getBarberAdminBarbers({ shopId })
    );

    const url =
      `${this.API_BASE_URL}/api/barbers/shop/${shopId}/status`;

    return this.http.get<any[]>(url).pipe(

      map((data: any[]) => {

        console.log('Barber dashboard status:', data);

        return getBarberAdminBarbersSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Get barber dashboard status error:',
          error
        );

        return of(
          getBarberAdminBarbersFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // CREATE BARBER
  // ===============================

  createBarber(
    shopId: number,
    reqData: any
  ) {

    this.store.dispatch(
      createBarberAdminBarber({
        shopId,
        payload: reqData
      })
    );

    const url =
      `${this.API_BASE_URL}/api/barbers/shop/${shopId}`;

    return this.http.post(url, reqData).pipe(

      map((data: any) => {

        console.log('Barber created:', data);

        return createBarberAdminBarberSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Create barber error:',
          error
        );

        return of(
          createBarberAdminBarberFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // UPDATE BARBER
  // ===============================

  updateBarber(
    barberId: number,
    reqData: any
  ) {

    this.store.dispatch(
      updateBarberAdminBarber({
        barberId,
        payload: reqData
      })
    );

    const url =
      `${this.API_BASE_URL}/api/barbers/${barberId}`;

    return this.http.put(url, reqData).pipe(

      map((data: any) => {

        console.log('Barber updated:', data);

        return updateBarberAdminBarberSuccess({
          payload: data
        });

      }),

      catchError((error: any) => {

        console.error(
          'Update barber error:',
          error
        );

        return of(
          updateBarberAdminBarberFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }


  // ===============================
  // DELETE / DEACTIVATE BARBER
  // ===============================

  deleteBarber(barberId: number) {

    this.store.dispatch(
      deleteBarberAdminBarber({ barberId })
    );

    const url =
      `${this.API_BASE_URL}/api/barbers/${barberId}`;

    return this.http.delete(url).pipe(

      map(() => {

        console.log('Barber deactivated:', barberId);

        return deleteBarberAdminBarberSuccess({
          barberId
        });

      }),

      catchError((error: any) => {

        console.error(
          'Deactivate barber error:',
          error
        );

        return of(
          deleteBarberAdminBarberFailure({
            error: error?.error?.message || error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });
  }

}
