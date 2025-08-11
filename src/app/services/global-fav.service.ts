import { Injectable } from '@angular/core';


interface FavIcon {
  id: string,
  icono_activo: boolean,
}

interface ListaFavoritos {
  id: string,
}

@Injectable({
  providedIn: 'root'
})
export class GlobalFavService {

  stateFav: FavIcon[] = [];
  favList: ListaFavoritos[] = [];

  agregarEstadoFav(id: string) {
      this.stateFav.push(
        {
          id: id,
          icono_activo: false,
        }
      )
  }

  filledFav() {
    let filledNavbarFavIcon: boolean = false;
  
    if (this.favList.length === 0) {
      filledNavbarFavIcon = false;
    }
    else {
      filledNavbarFavIcon = true;
    }

    return filledNavbarFavIcon
  }

  favoritosOnOff(id: string) {
    const registro = this.stateFav.find(registro => registro.id === id)

    if (registro) {
      registro.icono_activo = !registro.icono_activo

      if(registro.icono_activo === true) {
        this.favList.push(
          {
            id: id,
          }
        )
      } else {
        if (this.favList.find(elemento_seleccionado => elemento_seleccionado.id === id)) {
          const registro = this.favList.findIndex(elemento_seleccionado => elemento_seleccionado.id === id)
          this.favList.splice(registro, 1)
        } else {
          
        }
      }
    }
  }

  getFavState(id: string) {
    const registro = this.stateFav.find(registro => registro.id === id)

    if (registro) {
      return registro.icono_activo
    } else {
      return false
    }
  }

  getAllFavId(){
    let lista_ids_favoritos: string[] = this.favList.map(idfav => idfav.id)
    return lista_ids_favoritos
  }

  emptyFavList() {
    if (this.favList.length === 0) {
      return true;
    }
    else {
      return false;
    }
  }
}
