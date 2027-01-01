# FPVBuddy as a server and a client on the phone (F-118-T01)

Written 2026-12-31 for the owner's words of 2026-12-30: "fpv buddy will be a server + client (native or pwa) on phone". This page decides no design. F-118's next steps are planned from the owner's answer at the end.

## What exists

- **The service on the Mac** keeps all data in one journal and reaches the tailnet through Tailscale Serve (`docs/mcp-tools.md`). Its read route (`/api/store`, with the judged pre-flight) answers only on the Mac itself, on loopback. The phone cannot read it over the tailnet today.
- **The app on the phone** keeps its own data in the browser and, since F-117-T12, the last good reading: each page opens without a connection, shows "Not connected" and the day and time of the reading, and marks no badge green. One entry in `localStorage`, deletable.
- **Notes from the field** (F-117-T13): a battery state, a flight or a crash noted on the phone is kept there and sent when the phone reaches the Mac again.
- **Reminders** (F-013-T05): the service knows a missed battery reminder; nothing carries it to the phone.

## What is missing for "server + client on phone"

1. A read route the phone may reach over the tailnet, with the same answer the Mac gets, and a way to say who may ask (the tailnet alone, or a token too).
2. The app reading from that route instead of its own browser data, with the last reading as the fallback it already has.
3. The reminder list in that answer, shown in the app.
4. Something that tells the owner while the app is closed. This is the only part where the choice below matters.

Steps 1 to 3 are the same for both options.

## Installed web app or native app

| | Installed web app (PWA) | Native app |
|---|---|---|
| Reuses | The Angular app as it is, the service worker, the last reading | Only the service and `src/fpv-core`; the screens are rebuilt or wrapped |
| Install | "Add to Home Screen" from the tailnet https address; updates with the service's build | A build per phone: on iOS an Apple developer account (paid yearly) or a sideload that expires after a week; on Android a file installed by hand |
| Reads the service | Yes, over the tailnet (after steps 1 and 2) | Yes, the same |
| Offline | The last reading and the field notes, as now | The same, with a store of its own |
| Notification, app open | Yes | Yes |
| Notification, app closed | Only by web push: needs the app installed to the Home Screen (iOS 16.4 or later), a push service of Apple or Google between the Mac and the phone, and a key pair kept on the Mac. The reminder text leaves the tailnet on its way | Local reminders scheduled on the phone from the last reading need no server and no push service, but only know what the phone knew. Push from the Mac goes through Apple's or Google's service as well |
| Cost | Least: no new app, no account | A second codebase, a build chain, a signing account on iOS, store or sideload rules |
| Risk | The system may stop a closed web app's push; behaviour differs between iOS and Android | More to keep updated for a fleet of a few drones |

Nothing is reachable from outside the tailnet in either option. Push is the one exception to "nothing leaves": the Mac sends outward to the push service, which an owner who wants reminders only on the tailnet would not accept.

## Recommendation

The installed web app: it reuses what F-117 built, costs no account and no second codebase, and steps 1 to 3 give the owner the service's data and reminders with the app open. Where a reminder must arrive with the app closed, add web push as its own step, after the owner has used the read route in the field. Choose native only if the closed-app reminder must work with no push service at all (local reminders), or if the owner wants something a browser cannot do.

## Answered: the app open is enough

2027-01-01, the owner in chat: reminders show when they open the app; none goes through Apple's or Google's service. So: the installed web app, steps 1 to 3 (F-118-T02, then F-013-T05). Web push may be added later as its own step, with a new answer. The question as it was asked:

Must a missed battery reminder reach the phone with the app closed, and if so, may it go through Apple's or Google's push service?

- **No, the app open is enough**: the installed web app, steps 1 to 3 only.
- **Yes, push is fine**: the installed web app with web push added.
- **Yes, but nothing may leave the tailnet**: native, with reminders scheduled on the phone (they know only the last reading).
