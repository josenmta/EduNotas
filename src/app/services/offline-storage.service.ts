import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
export interface Pendiente {
  id: number;
  titulo: string;
  contenido: string;
  fecha: string;
}
@Injectable({ providedIn: 'root' })
export class OfflineStorageService {
  private storage = inject(Storage);
  private listo = this.storage.create(); // abre la base local
  private CLAVE = 'pendientes';

  //devuelve los datos guardados sin conexión
  async getPendientes(): Promise<Pendiente[]> {
    await this.listo;
    return (await this.storage.get(this.CLAVE)) ?? [];
  }
  //agrega un dato a la cola de pendientes
  async agregar(p: Pendiente) {
    const lista = await this.getPendientes();
    lista.push(p);
    await this.storage.set(this.CLAVE, lista);
  }

  //borra la cola (se usa después de sincronizar)
  async limpiar() {
    await this.listo;
    await this.storage.remove(this.CLAVE);
  }
}
