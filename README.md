# Orbit Study

A responsive website and installable progressive web app. Run `python -m http.server 4173 --bind 127.0.0.1` in this directory and visit http://127.0.0.1:4173. No build step or application dependencies.

For phone installation, serve the root files on HTTPS. Use Install app in Chrome or Share → Add to Home Screen in Safari. The first visit requires a connection. When changing app files, bump the cache version in sw.js.

## Daily workflow

- Replace the four example tasks with your own. Star your most important task to move it up. Unfinished tasks carry forward.
- Start a 25-minute session. Completed sessions count toward the editable goal. Focus counts background transitions including screen locks. It cannot block apps or websites.
- Create a question in Study, answer it from memory, then reveal the answer. Choose Again to retry or Remembered to space reviews.
- Use Journal to reflect and plan a response to distractions. Progress shows the last seven days.

Data stays in this browser's local storage. Clearing site data removes it. Use one tab at a time to avoid concurrent edits. No account or cross-device sync.

## Design references

[Regain](https://www.regainapp.ai/) inspired timed focus. [Todoist](https://www.todoist.com/productivity-methods/eat-the-frog) informed priority ordering and [TickTick](https://ticktick.com/features) informed quick task entry. This independent implementation uses original artwork.

[Roediger and Karpicke, 2006](https://doi.org/10.1111/j.1467-9280.2006.01693.x) studied retrieval practice and delayed retention. [Cepeda et al., 2006](https://doi.org/10.1037/0033-2909.132.3.354) reviewed distributed practice. The 1, 3, 7 and 14 day steps are adjustable in source and are a design choice. [Gollwitzer, 1999](https://doi.org/10.1037/0003-066X.54.7.493) describes the if-then planning used in Journal.

## Tests

With the local server running, install Python Playwright and Chromium at /usr/bin/chromium. Run `python tests/smoke.py` for desktop and mobile viewport checks including offline reload.
