import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';


export interface ProductInterface {
  measures: string,
  material: string,
  color: string,
  img: string,
  origin: string,
  price: number,
  us_dollars: boolean,
  discount: number,
  installments: number,
  surcharge_percentage: number,
  free_shipping_day: string,
  _id: string,
  date_upload: string,
  date_updated: string
}


@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private productsURL = 'https://tp-final-node-js.vercel.app/api/products'

  constructor(private http : HttpClient) {}

  getProducts () : Observable<ProductInterface[]> {
    return this.http.get<{ message: string, data: { products: ProductInterface[] } }>(this.productsURL)
      .pipe(
        map(response => response.data.products)
      );
  }

  getProductById(product_id: string): Observable<ProductInterface | undefined> {
    return this.http
      .get<{ message: string; data: { products: ProductInterface[] } }>(this.productsURL)
      .pipe(
        map(response => response.data.products.find(product => product._id === product_id))
      );
  }
}
