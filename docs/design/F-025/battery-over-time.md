# A battery over time: is it right as drawn? (`F-025-T05`)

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

Time in a state, from `src/fpv-core/battery-storage-alerts.ts`: yellow from 21:00 of the day it was charged or discharged (of the next day when it happened after 21:00), red from 21:00 five days later. These are the hours of the first and second storage reminder.

**There is one pair of times, not one for each state.** The code, the decision on storage alerts and NERV's older reminder all treat charged and discharged alike. The drawing uses that one pair for both.

## Your answers

1. **Is it right as drawn?** `F-025-T05 ok`, or say what to change. Recommended: ok.
2. **Should discharged go red sooner than charged?** Suggested: yes, discharged red from 21:00 the next day, charged red after five days as today. The maker of Tattu writes "you should never leave your batteries in a discharged state" and "always charge your batteries after you use them" ([Gens Tattu, questions on LiPo batteries](https://genstattu.com/blog/faq-about-lipo-batteries-by-genstattu), read 2026-12-30), and gives no number of days: the one day is our proposal, not theirs. Without an answer both keep five days.
3. **Does the time start again when a charged battery is flown?** The drawing says yes, as in your words "passed time in that state". The storage reminder says no: it counts from the moment the battery left storage. A battery charged on Saturday and flown on Sunday is therefore green on this page while its reminder is already open. Suggested: keep both as they are.

## What today's data can and cannot draw

The store keeps every change of state and every reading with its date and time, and the app already reads both. These are the limits:

- The state a battery had when it was registered is not kept as a change, so its line starts at the first change after that.
- Cycles added by hand, without a change of state, have no date: they count in the battery's total and not in "times charged".
- A change nobody told FPVBuddy is not there. A battery put in storage without saying so looks discharged until the next change.
- A resistance check is asked for every 90 days or 30 cycles. With only those, six months hold two or three readings; the drawing has seven. "Weeks" often shows one or none.
