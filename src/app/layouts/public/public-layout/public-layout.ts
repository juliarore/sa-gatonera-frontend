import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CompactMenu } from '../../../shared/navigation/compact-menu.service';
import { PublicFooter } from '../public-footer/public-footer';
import { PublicHeader } from '../public-header/public-header';

@Component({
  imports: [RouterOutlet, PublicHeader, PublicFooter],
  selector: 'app-public-layout',
  templateUrl: './public-layout.html',
  styleUrl: './public-layout.scss',
  providers: [CompactMenu],
})
export class PublicLayout {
  protected readonly menu = inject(CompactMenu);
}
