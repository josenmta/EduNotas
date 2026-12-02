import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { IonChip, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { wifi, cloudOffline } from 'ionicons/icons';
import { NetworkService } from '../services/network.service';


//componente que muestra un chip verde "en línea" o rojo "sin conexion"
//todo según el valor que NetworkService.isOnline$ le de en tiempo real
@Component({
  selector: 'app-network-banner',
  standalone: true,
  imports: [AsyncPipe, IonChip, IonIcon, IonLabel],
  template: `
    @if (net.isOnline$ | async) {
      <ion-chip color="success">
        <ion-icon name="wifi"></ion-icon>
        <ion-label>En linea</ion-label>
      </ion-chip>
    } @else {
      <ion-chip color="danger">
        <ion-icon name="cloud-offline"></ion-icon>
        <ion-label>Sin conexion</ion-label>
      </ion-chip>
    }
  `,
})
export class NetworkBannerComponent {
  net = inject(NetworkService);

  constructor() {
    addIcons({ wifi, cloudOffline });
  }
}
