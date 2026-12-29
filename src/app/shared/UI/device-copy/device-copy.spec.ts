import { TestBed } from '@angular/core/testing';
import { createDemoStoreSnapshot, createJsonResponse } from '../../../testing/demo-fixtures';
import { STORE_FETCHER, StoreService } from '../../../services/store.service';
import { DeviceCopy } from './device-copy';

async function draw() {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: STORE_FETCHER,
        useValue: async () => createJsonResponse(createDemoStoreSnapshot()),
      },
    ],
  });
  await TestBed.inject(StoreService).ready;
  const fixture = TestBed.createComponent(DeviceCopy);
  const el = fixture.nativeElement as HTMLElement;
  document.body.append(el);
  await fixture.whenStable();
  const press = async (name: string, within: ParentNode = el) => {
    const button = Array.from(within.querySelectorAll('button')).find(
      (one) => one.textContent?.trim() === name,
    );
    button!.click();
    await fixture.whenStable();
  };
  return { el, press, dialog: el.querySelector('dialog')! };
}

describe('the copy on this device (F-117-T12)', () => {
  // The specs' DOM has a dialog without its methods; scripts/offline.test.mjs asks in a real browser.
  const dialogs = HTMLDialogElement.prototype;
  beforeEach(() => {
    localStorage.clear();
    dialogs.showModal = function () {
      this.open = true;
    };
    dialogs.close = function () {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });
  afterEach(() => localStorage.clear());

  it('is deleted only after a yes, and says so where the focus goes on', async () => {
    const { el, press, dialog } = await draw();
    expect(el.textContent).toContain('This device keeps a copy');

    await press('Delete the copy');
    expect(dialog.open).toBe(true);
    await press('Keep it', dialog);
    expect(localStorage.length).toBe(1);

    await press('Delete the copy');
    await press('Delete the copy', dialog);
    expect(localStorage.length).toBe(0);
    expect(el.textContent).not.toContain('This device keeps a copy');
    const outcome = el.querySelector('[role=status]')!;
    expect(outcome.textContent).toContain('The copy on this device is deleted.');
    expect(document.activeElement).toBe(outcome);
    el.remove();
  });
});
