# A battery over time: right as drawn (`F-025-T05`)

**Answered 2026-12-30, in chat:** "yes, right as drawn, discharged red after one day". The page and its pictures are the agreed mock; the discharged limit in them follows the answer.

A drawing with invented readings, made on 2026-12-30 after your words on the first chart. No product code was written. About five minutes.

- To press and change the time shown, open [the page](battery-over-time.html) from a copy of the repository, or `previews/fpvbuddy/battery-over-time/index.html` in the projects folder on this Mac: GitHub shows only its source.
- Pointing at or pressing a reading or a stretch says it in words. The arrow keys walk along the line, and the two arrow buttons do the same on a phone.

| Computer | Phone, 390 px |
|---|---|
| ![The page on a computer](battery-over-time-desktop.png) | ![The page on a phone](battery-over-time-390.png) |

## What you asked, and where it is

| Your words, 2026-12-30 | In the drawing |
|---|---|
| "battery resistance should show the 6 lines (6s) going up down based on the readings" | One line per cell, a mark on each real reading, the cell's name and last value at the end of its line |
| "time (probably weeks or months) in X" | Weeks (the last eight), Months (this one and the two before) or All, for both charts |
| "a cell that reach bad numbers show error (red line?)" | The line is red and thicker from that reading on, and a sentence names the cell, the value and the day |
| "batt status should show its status during time, how long / often has been charged, discharged, how stayed in that state" | One line on three levels, with four figures above it |
| "green is stored, discharged or charged from green go yellow and red based on passed time in that state" | Green, then yellow, then red along the same line |

## The limits it uses

Resistance, from `src/fpv-core/battery-health.ts`: for the Tattu R-Line 6S 1480, ageing from 4.5 mΩ, warning from 7, stop using from 8. A cell more than 30% above the middle value of the other cells is also bad for this model, so a line can turn red below 8; the sentence will then say why. Other batteries have only the last limit (12 mΩ, or 10 for LiHV) and general rules on growth and on the distance from the other cells, so their page shows one band.

Time in a state, from the clock of `src/fpv-core/battery-storage-alerts.ts` (21:00 local):

| State | Yellow | Red |
|---|---|---|
| Charged | from 21:00 of the day it was charged | from 21:00 five days later |
| Discharged | from 21:00 of the day it was discharged | from 21:00 one day later |

After 21:00 the first day is the next one. The times for charged are those of the first and second storage reminder. The one day for discharged is our proposal, not a number from the battery's maker.

**The one day changes the colour on the page only.** The reminders FPVBuddy and NERV send stay as they are: charged and discharged alike, at 21:00, again after five days, then daily. So a discharged battery is red here four days before its second reminder.

## The questions and your answers

1. **Is it right as drawn?** Yes.
2. **Should discharged go red sooner than charged?** Yes, after one day; charged stays at five. The maker of Tattu writes "you should never leave your batteries in a discharged state" and "always charge your batteries after you use them" ([Gens Tattu, questions on LiPo batteries](https://genstattu.com/blog/faq-about-lipo-batteries-by-genstattu), read 2026-12-30), and gives no number of days.
3. **Does the time start again when a charged battery is flown?** As drawn: yes, it starts again when the state changes. The storage reminder counts from the moment the battery left storage. A battery charged on Saturday and flown on Sunday is therefore green on this page while its reminder is already open.

## What today's data can and cannot draw

The store keeps every change of state and every reading with its date and time, and the app already reads both. These are the limits:

- The state a battery had when it was registered is not kept as a change, so its line starts at the first change after that.
- Cycles added by hand, without a change of state, have no date: they count in the battery's total and not in "times charged".
- A change nobody told FPVBuddy is not there. A battery put in storage without saying so looks discharged until the next change.
- A resistance check is asked for every 90 days or 30 cycles. With only those, six months hold two or three readings; the drawing has seven. "Weeks" often shows one or none.
