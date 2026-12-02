import { Injectable, NgZone, inject } from '@angular/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  private zone = inject(NgZone);


  private online = new BehaviorSubject<boolean>(true);


  readonly isOnline$ = this.online.asObservable();

  constructor() {
    this.iniciar();
  }


  get isOnline(): boolean {
    return this.online.value;
  }

  private async iniciar() {

    const estado = await Network.getStatus();
    this.online.next(estado.connected);


    await Network.addListener('networkStatusChange', (nuevo) => {
      this.zone.run(() => this.online.next(nuevo.connected));
    });
  }
}
