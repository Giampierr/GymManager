import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { DataService } from '../../core/data.service';
import { ACCIONES, MODULOS, Rol, Usuario } from '../../core/models';
import { UsuarioRespuesta } from '../../core/models/auth.models';

import { ToastService } from '../../core/services';
import { UsuariosService } from '../../core/services/usuarios.services';

import { IconComponent } from '../../shared/icon/icon.component';
import { ModalComponent } from '../../shared/modal/modal.component';
import { ConfirmComponent } from '../../shared/confirm/confirm.component';
import { EstadoChipComponent } from '../../shared/estado-chip/estado-chip.component';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule, ModalComponent, ConfirmComponent, EstadoChipComponent, IconComponent],
  templateUrl: './usuarios.component.html',
})


export class UsuariosComponent implements OnInit {

  // ==========================================
  // DEPENDENCIAS
  // ==========================================

  data = inject(DataService);
  toast = inject(ToastService);
  usuariosService = inject(UsuariosService);

  // ==========================================
  // ESTADO DE LA VISTA
  // ==========================================

  usuarios = signal<UsuarioRespuesta[]>([]);
  cargando = signal(false);
  error = signal('');

  roles: Rol[] = [
    'Administrador',
    'Recepción',
    'Entrenador'
  ];

  modulos = MODULOS;
  acciones = ACCIONES;

  tab = signal<'u' | 'r'>('u');

  // ==========================================
  // ESTADO DE MODALES Y FORMULARIOS
  // ==========================================

  form = signal<Partial<Usuario> | null>(null);
  intento = signal(false);
  ver = signal(false);

  aToggle = signal<Usuario | null>(null);
  aReset = signal<Usuario | null>(null);

  // ==========================================
  // PERMISOS
  // ==========================================

  tiene = (r: Rol, m: string, a: string) =>
    (this.data.permisos()[r]?.[m] ?? []).includes(a);

  // ==========================================
  // VALIDACIONES
  // ==========================================

  fuerza = (v: string) =>
    [/.{8,}/, /[A-Z]/, /\d/, /[^\w\s]/]
      .filter((x) => x.test(v)).length;

  // ==========================================
  // CICLO DE VIDA
  // ==========================================

  ngOnInit(): void {
    this.listarUsuarios();
  }

  // ==========================================
  // LISTAR USUARIOS DESDE DJANGO
  // ==========================================

  listarUsuarios(): void {
    this.cargando.set(true);
    this.error.set('');

    this.usuariosService.listar().subscribe({
      next: (respuesta) => {
        this.usuarios.set(respuesta);
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al listar usuarios:', err);

        this.error.set('No se pudieron cargar los usuarios.');
        this.cargando.set(false);

        this.toast.error('Error al cargar los usuarios.');
      }
    });
  }

  // ==========================================
  // CREAR USUARIO
  // ==========================================

  nuevo(): void {
    this.intento.set(false);
    this.ver.set(false);

    this.form.set({
      nombre: '',
      apellido: '',
      correo: '',
      rol: 'Recepción',
      password: ''
    });
  }

  // ==========================================
  // EDITAR USUARIO
  // ==========================================

  editar(u: Usuario): void {
    this.intento.set(false);
    this.ver.set(false);

    this.form.set({
      ...u,
      password: ''
    });
  }

  // ==========================================
  // GUARDAR USUARIO
  // ==========================================

  guardar(): void {
    this.intento.set(true);

    const f = this.form();

    if (!f) return;

    // Validaciones generales
    if (
      !f.nombre?.trim() ||
      !f.apellido?.trim() ||
      !f.correo?.trim()
    ) {
      return;
    }

    // La contraseña es obligatoria solamente al crear
    if (!f.id && (!f.password || f.password.length < 8)) {
      return;
    }

    // Validar contraseña si se escribió al editar
    if (f.id && f.password && f.password.length < 8) {
      return;
    }

    const idsRoles: Record<Rol, number> = {
      'Administrador': 1,
      'Recepción': 2,
      'Entrenador': 3
    };

    const datos = {
      id_rol: idsRoles[f.rol as Rol],
      nombres: f.nombre.trim(),
      apellidos: f.apellido.trim(),
      correo: f.correo.trim(),
      ...(f.password ? { password: f.password } : {})
    };

    // EDITAR
    if (f.id) {
      this.usuariosService.actualizar(f.id, datos).subscribe({
        next: (respuesta) => {
          this.toast.ok(
            respuesta.mensaje || 'Usuario actualizado correctamente'
          );

          this.form.set(null);
          this.listarUsuarios();
        },
        error: (err) => {
          console.error('Error al actualizar usuario:', err);

          this.toast.error(
            err.error?.mensaje || 'No se pudo actualizar el usuario.'
          );
        }
      });

      return;
    }

    // CREAR
    this.usuariosService.crear({
      ...datos,
      password: f.password!
    }).subscribe({
      next: (respuesta) => {
        this.toast.ok(
          respuesta.mensaje || 'Usuario creado correctamente'
        );

        this.form.set(null);
        this.listarUsuarios();
      },
      error: (err) => {
        console.error('Error al crear usuario:', err);

        this.toast.error(
          err.error?.mensaje || 'No se pudo registrar el usuario.'
        );
      }
    });
  }
  // ==========================================
  // ACTIVAR / DESACTIVAR USUARIO
  // ==========================================

  toggle(u: Usuario): void {
    const peticion = u.activo
      ? this.usuariosService.desactivar(u.id)
      : this.usuariosService.activar(u.id);

    peticion.subscribe({
      next: (respuesta) => {
        this.toast.ok(
          respuesta.mensaje || 'Estado del usuario actualizado correctamente'
        );

        this.aToggle.set(null);
        this.listarUsuarios();
      },
      error: (err) => {
        console.error('Error al cambiar estado:', err);

        this.toast.error(
          err.error?.mensaje || 'No se pudo actualizar el estado del usuario'
        );
      }
    });
  }

  // ==========================================
  // RESTABLECER CONTRASEÑA
  // ==========================================

  reset(u: Usuario): void {
    // Pendiente: implementar recuperación de contraseña.
  }

  // ==========================================
  // ROLES Y PERMISOS
  // ==========================================

  // Aquí conservaremos la lógica de permisos y su futura
  // conexión con Django.



  comoUsuario(u: UsuarioRespuesta): Usuario {
  const roles: Record<string, Rol> = {
    ADMINISTRADOR: 'Administrador',
    RECEPCION: 'Recepción',
    ENTRENADOR: 'Entrenador'
  };

  return {
    id: u.id_usuario,
    usuario: u.correo.split('@')[0],
    nombre: u.nombres,
    apellido: u.apellidos,
    correo: u.correo,
    password: '',
    rol: roles[u.rol] ?? 'Recepción',
    activo: u.estado === 'ACTIVO',
    ultimoAcceso: '—'
  };
}
}
