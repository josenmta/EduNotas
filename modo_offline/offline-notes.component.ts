import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonInput, IonItem, IonLabel, IonList } from '@ionic/angular';
import { SyncService } from '../services/sync.service';
import { OfflineStorageService, Pendiente } from '../services/offline-storage.service';

//formulario simple para probar el modo offline:
//guarda un dato y muestra la lista de pendientes por sincronizar.
@Component({
  selector: 'app-offline-notes',
  standalone: true,
  imports: [FormsModule, IonButton, IonInput, IonItem, IonLabel, IonList],
  template: `
    <ion-item>
      <ion-input label="Nuevo dato" labelPlacement="floating" [(ngModel)]="texto"></ion-input>
    </ion-item>
    <ion-button expand="block" (click)="guardar()">Guardar</ion-button>

    @if (pendientes.length) {
      <ion-list>
        <ion-item>
          <ion-label><strong>Pendientes de sincronizar ({{ pendientes.length }})</strong></ion-label>
        </ion-item>
        @for (p of pendientes; track p.id) {
          <ion-item><ion-label>{{ p.contenido }}</ion-label></ion-item>
        }
      </ion-list>
    }
  `,
})
export class OfflineNotesComponent implements OnInit {
  private sync = inject(SyncService);
  private store = inject(OfflineStorageService);

  texto = '';
  pendientes: Pendiente[] = [];

  async ngOnInit() {
    await this.cargar();
    // Cuando termina la sincronización, refresca la lista (queda vacía)
    this.sync.sincronizado$.subscribe(() => this.cargar());
  }

  async guardar() {
    if (!this.texto.trim()) return;
    await this.sync.guardar('Dato', this.texto.trim());
    this.texto = '';
    await this.cargar();
  }

  async cargar() {
    this.pendientes = await this.store.getPendientes();
  }
}
