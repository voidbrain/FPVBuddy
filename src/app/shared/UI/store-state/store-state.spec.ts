import { TestBed } from '@angular/core/testing';
import type { StoreStatus } from '../../../services/store.service';
import { StoreState } from './store-state';

describe('store state', () => {
  const shown = (status: StoreStatus) => {
    const fixture = TestBed.createComponent(StoreState);
    fixture.componentRef.setInput('status', status);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent?.trim() ?? '';
  };

  it('says that the store loads or does not answer, and nothing once the data is there', () => {
    expect(shown('loading')).not.toBe('');
    expect(shown('unreachable')).not.toBe('');
    expect(shown('unreachable')).not.toBe(shown('loading'));
    expect(shown('ready')).toBe('');
  });
});
