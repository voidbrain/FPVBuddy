# F-008-T08: owner look at FPVBuddy on Bricks

About ten minutes, plus the first `npm ci`. The vision and LLM panels named in the step's goal left the app with F-023-T02, so four pages remain: Batteries, one battery's page, Drones and Warehouse.

## The pictures

| Batteries | One battery | Drones, Italian | Warehouse |
|---|---|---|---|
| ![Batteries at 390 px](f-008-t09/after-batteries-en-390.png) | ![One battery at 390 px](f-008-t09/after-battery-detail-en-390.png) | ![Drones in Italian at 390 px](f-008-t09/after-drones-it-390.png) | ![Warehouse at 390 px](f-008-t09/after-warehouse-en-390.png) |

One battery was taken on Bricks 0.41.0, the others on 0.40.0. On 0.41.0 (2026-12-23) Drones and Warehouse are the same to the pixel, and Batteries looks the same.

## On the phone

The app is published nowhere, so the Mac serves it to the phone over the home Wi-Fi for as long as you look. It shows the app's sample data; nothing on the phone or in the MCP service changes. Use a copy of the code of its own: `~/Projects/NERV/FPVBuddy` runs the live MCP service.

On the Mac:

```sh
git clone --depth 1 https://github.com/voidbrain/FPVBuddy ~/Projects/NERV/previews/fpvbuddy/phone-look
cd ~/Projects/NERV/previews/fpvbuddy/phone-look && npm ci && npm run build
echo "On the phone open http://$(ipconfig getifaddr en0):4280"
node scripts/serve-dist.mjs 4280
```

`npm start` would show "Store unreachable" on the phone: the real store is read only on the Mac itself. This serves the built app with the invented sample store instead.

Expected: the Mac's address on the local network followed by `:4280`, then `Sample data served`. If macOS asks whether node may accept incoming connections, allow it. If the address has no number, the Mac isn't on Wi-Fi.

On the phone, on the same Wi-Fi, open that address in the browser:

1. Open Batteries, Drones and Warehouse from the bottom bar.
2. On Batteries, tap a battery: its own page opens, with the line chart of its cells' resistance and the readings under it. "Back to batteries" goes back.

Expected: the bar marks the page you are on, the EN / IT switch changes every label, the last row of each list can be scrolled clear of the bar, the chart's lines and its legend can be told apart, and nothing needs sideways scrolling.

When you are done, press Ctrl-C on the Mac and delete the copy:

```sh
cd ~ && rm -rf ~/Projects/NERV/previews/fpvbuddy/phone-look
```

Over plain http the browser doesn't install the app or keep it for offline use; that is F-007-T04's check.

Answer: `F-008-T08 ok`, or say what to change.
