
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { UsuarioRespuesta } from '../models/auth.models';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private http = inject(HttpClient);

  private readonly API =
    `${environment.apiUrl}/accounts/usuarios/`;

  listar(): Observable<UsuarioRespuesta[]> {
    return this.http.get<UsuarioRespuesta[]>(this.API);
  }

  // crear()

  crear(usuario: {
    id_rol: number;
    nombres: string;
    apellidos: string;
    correo: string;
    password: string;
  }): Observable<any> {
    return this.http.post(this.API, usuario);
  }
  // cambiarEstado()
  desactivar(id: number): Observable<any> {
    return this.http.patch(
      `${this.API}${id}/desactivar/`,
      {}
    );
  }

  activar(id: number): Observable<any> {
    return this.http.patch(
      `${this.API}${id}/activar/`,
      {}
    );
  }
  //Actualizar

  actualizar(id: number, usuario: {
    id_rol?: number;
    nombres?: string;
    apellidos?: string;
    correo?: string;
    password?: string;
  }): Observable<any> {
    return this.http.patch(`${this.API}${id}/`, usuario);
  }
  // restablecerPassword()
}
