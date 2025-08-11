import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { Price } from '../price/price';
import { ShowDiscount } from '../show-discount/show-discount';
import { InterestFree } from '../interest-free/interest-free';
import { ProductInterface, ProductsService } from '../services/products.service';
import { GlobalFavService } from '../services/global-fav.service';


interface FormStateFilter {
  medidas: string;
  color: string;
  origen: string;
  precio: number;
  precio_min: number | null;
  precio_max: number | null;
  dolares: boolean;
  descuento: number;
  cuotas: number;
  sin_interes: boolean;
  dia_de_entrega: string;
}

@Component({
  selector: 'app-products',
  imports: [FormsModule, RouterLink, Price, ShowDiscount, InterestFree],
  templateUrl: './products.html',
  styleUrl: './products.css'
})
export class Products {
  constructor(public globalFav: GlobalFavService, private ruta: Router) {}

  fav_list: boolean = false;

  products : ProductInterface[] = []
  filtered_products : ProductInterface[] = [];
  loading : boolean = true
  dollarsFilter : boolean = true;
  filtroSinInteres : boolean = true;
  private productsService = inject(ProductsService)

  collapsed_filters:boolean = true;
  borrar_validaciones:boolean = false;
  correct_relationship_prices:boolean = false;

  products_found:boolean = false;
  
  ruta_actual: string = '';

  fav_link_on: boolean = false;

  all_measures: string[] = [];
  all_colors: string[] = [];
  all_origins: string[] = [];
  all_dollars: boolean[] = [];
  min_price: number[] = [];
  max_price: number[] = [];
  all_discounts: number[] = [];
  all_installments: number[] = [];
  all_surcharge_percentage: number[] = [];
  all_free_shipping_days: string[] = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'];

  ngOnInit(){
    const products_observable = this.productsService.getProducts()
    this.ruta_actual = this.ruta.url;

    products_observable.subscribe(
      {
        next: (products) => {
          this.products = products
          this.filtered_products = this.products

          this.checkFavLink()
          
          this.loading = false

          this.products.map(product => this.globalFav.agregarEstadoFav(product._id));

          this.all_measures = [...new Set (this.products.map(producto => producto.measures))].sort();
          this.all_colors = [...new Set (this.products.map(producto => producto.color))].sort();
          this.all_origins = [...new Set (this.products.map(producto => producto.origin))].sort();
          this.all_dollars = this.products.map(producto => producto.us_dollars);
          this.min_price = this.products.map(producto => producto.price);
          this.max_price = this.products.map(producto => producto.price);
          this.all_discounts = [...new Set (this.products.map(producto => producto.discount))].sort((a, b) => a - b);
          this.all_installments = [...new Set (this.products.map(producto => producto.installments))].sort((a, b) => a - b);
          this.all_surcharge_percentage = [...new Set (this.products.map(producto => producto.surcharge_percentage))].sort((a, b) => a - b);

          this.filteredProductsLength()
        },
        error: (error) => {
          console.log("Se ha producido un error: " + error)
        }
      }
    )
  }

  checkFavLink() {
    if (this.ruta_actual === "/favoritos") {
      this.filtered_products = this.products.filter(producto =>
        this.globalFav.getAllFavId().includes(producto._id)
      )
      this.fav_link_on = true;
    }
  }

  permitirValidaciones() {
    this.borrar_validaciones = false;
  }

  borrarValidaciones() {
    this.borrar_validaciones = true;
  }

  checkCorrectRelationshipPrices() {
    if (Number(this.form_state_filter.precio_min) <= Number(this.form_state_filter.precio_max)) {
      this.correct_relationship_prices = true;
    }
    else {
      this.correct_relationship_prices = false;
    }
  }



  filtersCollapsed() {
    this.collapsed_filters = !this.collapsed_filters;
  }

  resetSearchFilterFields() {
    this.filtered_products = this.products
    this.checkFavLink()

    this.form_state_filter = {
      medidas: '',
      color: '',
      origen: '',
      precio: 0,
      precio_min: null,
      precio_max: null,
      dolares: false,
      descuento: 0,
      cuotas: 0,
      sin_interes: false,
      dia_de_entrega: ''
    }

    this.filteredProductsLength()
  }

  filteredProductsLength() {
    if (this.filtered_products.length > 0) {
      this.products_found = true;
    }
    else {
      this.products_found = false;
    }
  }

  filtrarProductos(formulario: NgForm) {
    this.filtered_products = this.products
    this.checkFavLink()

    const tipo_precio_min = typeof this.form_state_filter.precio_min
    const tipo_precio_max = typeof this.form_state_filter.precio_max

    if (this.form_state_filter.medidas !== '') {
        this.filtered_products = this.filtered_products.filter(producto => producto.measures === this.form_state_filter.medidas)
    }
    if (this.form_state_filter.color !== '') {
        this.filtered_products = this.filtered_products.filter(producto => producto.color === this.form_state_filter.color)
    }
    if (this.form_state_filter.origen !== '') {
        this.filtered_products = this.filtered_products.filter(producto => producto.origin === this.form_state_filter.origen)
    }
    if (this.form_state_filter.precio !== 0) {
        this.filtered_products = this.filtered_products.filter(producto => producto.price === this.form_state_filter.precio)
    }
    if (this.form_state_filter.dolares !== false) {
        this.filtered_products = this.filtered_products.filter(producto => producto.us_dollars === this.form_state_filter.dolares)
    }
    if (String(this.form_state_filter.descuento) !== "0") {
        this.filtered_products = this.filtered_products.filter(producto => producto.discount === Number(this.form_state_filter.descuento))
    }
    if (String(this.form_state_filter.cuotas) !== "0") {
        this.filtered_products = this.filtered_products.filter(producto => producto.installments === Number(this.form_state_filter.cuotas))
    }
    if (this.form_state_filter.sin_interes !== false) {
        this.filtered_products = this.filtered_products.filter(producto => producto.surcharge_percentage === 0)
    }
    if (this.form_state_filter.dia_de_entrega !== '') {
        this.filtered_products = this.filtered_products.filter(producto => producto.free_shipping_day === this.form_state_filter.dia_de_entrega)
    }

    if ((this.form_state_filter.precio_min !== null && this.form_state_filter.precio_max !== null) && (Number(this.form_state_filter.precio_min) <= Number(this.form_state_filter.precio_max))) {
      this.filtered_products = this.filtered_products.filter(producto => Math.round((producto.price / 100) * (100 - producto.discount)) >= Number(this.form_state_filter.precio_min) && Math.round((producto.price / 100) * (100 - producto.discount)) <= Number(this.form_state_filter.precio_max))
    }

    if((tipo_precio_min === 'string' || tipo_precio_min === 'object' || tipo_precio_min === 'undefined') && String(this.form_state_filter.precio_min).length === 0) {
      this.form_state_filter.precio_min = null;
    }

    if((tipo_precio_max === 'string' || tipo_precio_max === 'object' || tipo_precio_max === 'undefined') && String(this.form_state_filter.precio_max).length === 0) {
      this.form_state_filter.precio_max = null;
    }

    this.filteredProductsLength()

    /*
    this.all_measures = [...new Set (this.filtered_products.map(producto => producto.measures))].sort();
    this.all_colors = [...new Set (this.filtered_products.map(producto => producto.color))].sort();
    this.all_origins = [...new Set (this.filtered_products.map(producto => producto.origin))].sort();
    this.all_dollars = this.filtered_products.map(producto => producto.us_dollars);
    this.min_price = this.filtered_products.map(producto => producto.price);
    this.max_price = this.filtered_products.map(producto => producto.price);
    this.all_discounts = [...new Set (this.filtered_products.map(producto => producto.discount))].sort((a, b) => a - b);
    this.all_installments = [...new Set (this.filtered_products.map(producto => producto.installments))].sort((a, b) => a - b);
    this.all_surcharge_percentage = [...new Set (this.filtered_products.map(producto => producto.surcharge_percentage))].sort((a, b) => a - b);

    if (this.filtered_products.some(producto => producto.us_dollars === true)) {
      this.dollarsFilter = true;
    }
    else {
      this.dollarsFilter = false;
    }

    if (this.filtered_products.some(producto => producto.surcharge_percentage === 0)) {
      this.filtroSinInteres = true;
    }
    else {
      this.filtroSinInteres = false;
    }
    */
  }

  form_state_filter: FormStateFilter = {
    medidas: '',
    color: '',
    origen: '',
    precio: 0,
    precio_min: null,
    precio_max: null,
    dolares: false,
    descuento: 0,
    cuotas: 0,
    sin_interes: false,
    dia_de_entrega: ''
  }
}
