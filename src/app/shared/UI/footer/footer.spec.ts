import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../../app.routes';
import { Footer } from './footer';

describe('footer', () => {
  it('holds the bottom navigation', () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const fixture = TestBed.createComponent(Footer);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-nav bx-nav-bar nav')).not.toBeNull();
  });
});
