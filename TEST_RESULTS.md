# QueueLess test results

Executed on 29 November 2026. The 10 workflow checks use the JavaScript rule functions with fixed dates and times. The UI event check dispatches events to the real application handlers using a minimal document and storage stub. Browser layout and native interactions require the separate Playwright suite.

| Test Case | Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| W01 Free booking | Reserve an available free slot | Confirmed, without payment or token | Confirmed and record counts unchanged | Pass |
| W02 Duplicate booking | Attempt to reserve a held then confirmed slot | Both duplicate attempts blocked | Both rejected | Pass |
| W03 Gateway reference and retry | Send pending, mismatch, success and duplicate | Only matched success confirms once | Original result and record count preserved | Pass |
| W04 Paid booking failure | Send matched failure | Slot released | Failed and available | Pass |
| W05 Expiry boundary | Check at deadline minus one and at deadline | Hold active before, released at deadline | Deadline transition and late result rejection verified | Pass |
| W06 Free and closed queue | Join closed, old and open free queues | Only open same-day queue issues token | Ineligible attempts rejected, free token issued | Pass |
| W07 Paid walk-in | Send pending, failure, success and duplicate | Exactly one token after success | Pending and failure issued zero, success issued one | Pass |
| W08 Closure during payment | Close queue before matched success | Payment recorded, entry rejected, no token | Expected separate outcomes recorded | Pass |
| W09 Queue progress | Call, complete and skip earlier tokens | Wait estimate reaches zero | Two ahead reduced to zero | Pass |
| W10 Admin setup | Edit duration and try to alter an active slot | Estimate changes and active slot edit rejected | Both verified | Pass |
| UI event routing | Dispatch login, date/slot, payment, tracking, preferences and admin actions | Correct screens and saved state | Both roles rendered, mismatch rejected, booking and token progress saved, RTL/Dark set and Help opened with stub | Pass |
| Desktop browser workflows | Run the Playwright suite | Verify both roles, refresh persistence, and native button interactions | Chromium launch blocked because the executable was unavailable | Pending |
| Mobile browser layout | Run the Playwright suite at 390 px | Free flows work, no overflow, Urdu/Dark/Help work | Browser executable unavailable | Pending |

White-box evidence is reproducible in `tests/workflows.test.js`. Event routing evidence is in `tests/ui-events.test.js`. Browser-level black-box checks are in `tests/browser_checks.py`.

Interactive release update. The UI event check also verified signup, automatic dashboard navigation, sign-out, returning-profile login, and the admin Intake, Registry, Rooms and Analytics routes. The browser layout checks remain pending.
