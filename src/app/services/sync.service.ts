import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, Subject } from 'rxjs';
import { ToastController } from '@ionic/angular';
import { NetworkService } from './network.service';
import { OfflineStorageService, Pendiente } from './offline-storage.service';

@Injectable({ providedIn: 'root' })
export class SyncService {
  private net = inject(NetworkService);
  private store = inject(OfflineStorageService);
  private http = inject(HttpClient);
  private toast = inject(ToastController);
  private sincronizando = false;

  //Avisa a la pantalla cuando terminó una sincronización
  private fin = new Subject<void>();
  readonly sincronizado$ = this.fin.asObservable();

  //API de prueba que acepta datos. Si tu app tiene backend, cámbiala aquí.
  private API = 'https://jsonplaceholder.typicode.com/posts';

  constructor() {
    //Cuando vuelve la conexión, sincroniza automáticamente
    this.net.isOnline$.subscribe((online) => {
      if (online) this.sincronizar();
    });
  }

  //con internet: envía. Sin internet: guarda local y avisa.
  async guardar(titulo: string, contenido: string) {
    const dato: Pendiente = {
      id: Date.now(),
      titulo,
      contenido,
      fecha: new Date().toISOString(),
    };
    if (this.net.isOnline) {
      await this.enviar(dato);
      await this.mostrar('Dato enviado correctamente', 'success');
    } else {
      await this.store.agregar(dato);
      await this.mostrar('Estas sin conexion, tus datos se guardaran localmente', 'warning');
    }
  }

  //Envía todos los pendientes al servidor y limpia la cola
  async sincronizar() {
    if (this.sincronizando) return;
    const pendientes = await this.store.getPendientes();
    if (!pendientes.length) return;

    this.sincronizando = true;
    try {
      for (const p of pendientes) await this.enviar(p);
      await this.store.limpiar();
      this.fin.next();
      await this.mostrar(`Sincronizados ${pendientes.length} dato(s) con el servidor`, 'success');
    } catch {
      await this.mostrar('No se pudo sincronizar, se reintentara luego', 'danger');
    } finally {
      this.sincronizando = false;
    }
  }

  private enviar(p: Pendiente) {
    return firstValueFrom(this.http.post(this.API, p));
  }

  private async mostrar(message: string, color: string) {
    const t = await this.toast.create({ message, duration: 3000, color, position: 'top' });
    await t.present();
  }
}
