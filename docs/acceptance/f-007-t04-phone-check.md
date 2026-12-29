# F-007-T04: Owner Phone Check After Angular 22 Upgrade

Run this 15-minute phone check once `F-007-T03` is merged and deployed (or served over HTTPS / local tunnel to the phone).

## Steps

1. **Open the installed PWA** on the phone (reload once while online so the updated Angular 22 bundle and `/sw.js` cache activate, then verify it also opens with Airplane Mode enabled).
   Offline the page shows "Store unreachable", not data: the data is read from the Mac. For the next step have the phone reach the data, through the sample-data command in [the phone look](f-008-t08-phone-look.md) (over plain http the app is not installed, so this step's offline start needs the HTTPS copy).
2. **Batteries page (`/batteries`)**: confirm the `TELEMETRY` header, battery status sections (`Charged`, `Stored`, `Discharged`), local fonts (`Space Grotesk`, `Inter`, `Material Symbols Outlined`), and bottom bar render cleanly without layout shift or missing icons.

## Recording the outcome

- If both checks pass, record the date and phone/browser in [`docs/work/records/F-007.md`](../work/records/F-007.md) and close `F-007-T04` and `F-007`.
- If anything broke, list the observed symptom and open a `B-` record for each regression.
