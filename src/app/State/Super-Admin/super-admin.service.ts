
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { catchError, map, of } from 'rxjs';

import { BASE_API_URL } from 'src/app/config/api';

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


@Injectable({
  providedIn: 'root'
})
export class SuperAdminService {

  API_BASE_URL = BASE_API_URL;

  constructor(
    private http: HttpClient,
    private store: Store
  ) {}


  // ==========================================
  // GET ALL SHOPS
  // ==========================================

  getShops() {

    this.store.dispatch(
      getSuperAdminShopsRequest()
    );

    const url =
      `${this.API_BASE_URL}/api/shops`;

    return this.http.get<any[]>(url).pipe(

      map((data: any[]) => {

        console.log('Super admin shops:', data);

        const shops = data.map((shop: any) => ({
          ...shop,
          isOpen: shop.open
        }));

        return getSuperAdminShopsSuccess({
          payload: shops
        });

      }),

      catchError((error: any) => {

        console.error(
          'Get super admin shops error:',
          error
        );

        return of(
          getSuperAdminShopsFailure({
            error:
              error?.error?.message ||
              error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });

  }


  // ==========================================
  // GET SHOP BY ID
  // ==========================================

  getShopById(shopId: number) {

    this.store.dispatch(
      getSuperAdminShopByIdRequest({
        shopId
      })
    );

    const url =
      `${this.API_BASE_URL}/api/shops/${shopId}`;

    return this.http.get<any>(url).pipe(

      map((data: any) => {

        console.log(
          'Super admin shop details:',
          data
        );

        const shop = {
          ...data,
          isOpen: data.open ?? data.isOpen
        };

        return getSuperAdminShopByIdSuccess({
          payload: shop
        });

      }),

      catchError((error: any) => {

        console.error(
          'Get super admin shop by id error:',
          error
        );

        return of(
          getSuperAdminShopByIdFailure({
            error:
              error?.error?.message ||
              error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });

  }


  // ==========================================
  // CREATE SHOP
  // ==========================================

  createShop(reqData: any) {

    this.store.dispatch(
      createSuperAdminShopRequest({
        payload: reqData
      })
    );

    const url =
      `${this.API_BASE_URL}/api/shops`;

    return this.http.post(url, reqData).pipe(

      map((data: any) => {

        console.log(
          'Super admin shop created:',
          data
        );

        const shop = {
          ...data,
          isOpen: data.open ?? data.isOpen
        };

        return createSuperAdminShopSuccess({
          payload: shop
        });

      }),

      catchError((error: any) => {

        console.error(
          'Create super admin shop error:',
          error
        );

        return of(
          createSuperAdminShopFailure({
            error:
              error?.error?.message ||
              error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });

  }


  // ==========================================
  // UPDATE SHOP
  // ==========================================

  updateShop(
    shopId: number,
    reqData: any
  ) {

    this.store.dispatch(
      updateSuperAdminShopRequest({
        shopId,
        payload: reqData
      })
    );

    const url =
      `${this.API_BASE_URL}/api/shops/${shopId}`;

    return this.http.put(url, reqData).pipe(

      map((data: any) => {

        console.log(
          'Super admin shop updated:',
          data
        );

        const shop = {
          ...data,
          isOpen: data.open ?? data.isOpen
        };

        return updateSuperAdminShopSuccess({
          payload: shop
        });

      }),

      catchError((error: any) => {

        console.error(
          'Update super admin shop error:',
          error
        );

        return of(
          updateSuperAdminShopFailure({
            error:
              error?.error?.message ||
              error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });

  }


  // ==========================================
  // DELETE SHOP
  // ==========================================

  deleteShop(shopId: number) {

    this.store.dispatch(
      deleteSuperAdminShopRequest({
        shopId
      })
    );

    const url =
      `${this.API_BASE_URL}/api/shops/${shopId}`;

    return this.http.delete(url).pipe(

      map(() => {

        console.log(
          'Super admin shop deleted:',
          shopId
        );

        return deleteSuperAdminShopSuccess({
          shopId
        });

      }),

      catchError((error: any) => {

        console.error(
          'Delete super admin shop error:',
          error
        );

        return of(
          deleteSuperAdminShopFailure({
            error:
              error?.error?.message ||
              error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });

  }


  // ==========================================
  // UPDATE SHOP OPEN / CLOSED STATUS
  // ==========================================

  updateShopStatus(
    shopId: number,
    isOpen: boolean
  ) {

    this.store.dispatch(
      updateSuperAdminShopStatusRequest({
        shopId,
        isOpen
      })
    );

    const url =
      `${this.API_BASE_URL}/api/shops/${shopId}/status?isOpen=${isOpen}`;

    return this.http.patch(url, {}).pipe(

      map((data: any) => {

        console.log(
          'Super admin shop status updated:',
          data
        );

        return updateSuperAdminShopStatusSuccess({
          payload: {
            id: shopId,
            ...data,
            open: data.isOpen,
            isOpen: data.isOpen
          }
        });

      }),

      catchError((error: any) => {

        console.error(
          'Update super admin shop status error:',
          error
        );

        return of(
          updateSuperAdminShopStatusFailure({
            error:
              error?.error?.message ||
              error?.message
          })
        );

      })

    ).subscribe((action) => {

      this.store.dispatch(action);

    });

  }

}
