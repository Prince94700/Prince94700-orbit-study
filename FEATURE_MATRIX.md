# Directive coverage (module level, not feature-level certification)

| Directive sections | Status | Evidence / remaining gap |
|---|---|---|
| 5 Authentication | Not started | No backend; local guest use exists |
| 6 UI | In progress | style.css, workspace density; no light mode, full design system |
| 7 Dashboard | In progress | Next action, timer, existing tasks, progress; widgets missing |
| 8 Classrooms | In progress | orbit-workspace.js; create/import, focus, evidence; edit/archive/resources missing |
| 9 Syllabus | In progress | orbit-core.js + workspace; text/Markdown only, review and source retained; PDF/OCR/versioning missing |
| 10 Roadmaps | In progress | text import, tasks, milestones; editing/timeline/versioning missing |
| 11–12 Feasibility/planner/tasks | In progress | deterministic uniform daily capacity, deadline/dependency handling, proposals/undo; dependency UI and richer scheduling missing |
| 13–14 Timer/focus | In progress | legacy timer, linked completion history; stopwatch/custom/manual logging/sync missing |
| 15 AI classroom | Not started | Provider/backend required |
| 16–17 Mastery/assessment/revision | In progress | self-recorded result, heuristic states and revision; full assessments missing |
| 18 Exams | Not started | |
| 19 Library | Not started | |
| 20–21 Development/habits | In progress | legacy journal + daily habit outcomes; history UI and recurrence missing |
| 22 Executive function | In progress | next action only |
| 23 Recovery | In progress | manual rescheduling and one-level undo; reason capture and versioning missing |
| 24 Analytics | In progress | existing daily/seven-day minutes, topic session history; advanced analytics missing |
| 25 AI assistant | Not started | |
| 26 Graph | Not started | IDs exist, graph functionality absent |
| 27 Experiments | Not started | |
| 28 Portfolio | Not started | |
| 29 Multi-goal coordination | In progress | shared capacity across tasks; allocation constraints absent |
| 30–32 Gamification/social/notifications | Not started | |
| 33–34 Data/backend | In progress | local data only; no relational migrations/API |
| 35 Offline | In progress | service worker and local state; no outbox/conflict resolution |
| 36 Security/privacy | In progress | local disclosure/export, escaping; no account security |
| 37 Accessibility | In progress | labels, focus styling; audit pending |
| 38 Performance | In progress | no added dependencies; profiling pending |
| 39–40 Admin/integrations | Not started | |
| 41–43 Tests/effectiveness/journey | In progress | core assertions only; integrated journey unverified |
| 44–47 Delivery | In progress | isolated branch and reports, no production readiness |

No feature is certified as fully tested against the directive's definition of done. A requirement-by-requirement matrix remains outstanding.