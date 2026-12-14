import { Component } from '@angular/core';
import { BxCard } from '@voidbrain/bricks/components';

/** The app header: a 🧱 Bricks card (F-008-T04). */
@Component({
  selector: 'app-header',
  imports: [BxCard],
  templateUrl: './header.html',
})
export class Header {}
