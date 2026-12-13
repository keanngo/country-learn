# Browser test

`npm test` opens the app in Chrome, then clicks and hovers all 197 countries. It takes about a minute.

Run it only when the user explicitly says to do a test. Run it once, before doing what they asked. Do not run it while building or after each edit.

Skip it if the commit only changes docs, rules or comments.

If it fails, do not commit or push. Tell the user what failed, and fix the cause. Do not loosen the test to make it pass.

Tell the user the result, or that you skipped it and why.

When a change adds something new to click or hover, say whether the test should cover it.
