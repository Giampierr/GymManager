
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

  // Aquí agregaremos:
  // crear()
  // actualizar()
  // cambiarEstado()
  // restablecerPassword()
}
