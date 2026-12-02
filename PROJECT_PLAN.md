# Project plan

## Problem

Students applying to internships and jobs often split postings, application answers, and progress notes across browser tabs and spreadsheets. This project will provide one workflow for deciding which opportunities fit, preparing accurate answers, and remembering the next action.

## Initial scope

- Saved postings: create, edit, search, and remove opportunities.
- Preferences: role keywords, location, and work arrangement, with explicit explanations and unknown values distinguished from mismatches.
- Profile: user-provided skills and experience for answer preparation.
- Answer review: editable drafts, approval per answer, and approval invalidation after edits.
- Tracking: saved, preparing, applied, interviewing, offer, rejected, and withdrawn stages; notes and follow-up dates.
- Persistence: browser storage with JSON export and validated import for backups.
- Demonstration: fictional sample records and a usable empty state.

No employer submission will happen automatically. The initial app will help the user prepare answers and open the original application page. Any later submission automation must require explicit review and approval.

## Implementation milestones

Each milestone should produce a real change that is checked and committed when ready. Split milestones further when separate changes warrant it; do not manufacture commits or backdate history.

1. Record the problem, scope, and assignment requirements (this planning commit).
2. Build the web app shell and saved-posting workflow with persistence.
3. Add preferences and explainable matching.
4. Add profile-based draft preparation and individual answer review.
5. Add application progress, follow-up views, and backup import/export.
6. Check core workflows, fix issues, and improve accessibility and mobile layout.
7. Publish the app and documentation, add screenshots and examples, and verify submission links.

## Decisions to resolve during implementation

- Choose the web stack and confirm a deployment approach. A browser-only version can use GitHub Pages.
- Choose between local template-based drafts and an AI service. A service would require secure server-side credentials and a hosting plan; never put secret API keys in client code or the repository.
- Confirm which preferences and application questions are most useful for the user.

## Full-credit checklist

Due: Wednesday, December 9, 2026. Late deadline: Thursday, December 10, 2026.

- [x] Build a useful, non-trivial working web app.
- [x] Verify the source repository is public.
- [x] Push an organic history of actual development commits.
- [x] Publish a reachable GitHub Pages documentation page explaining the problem and solution.
- [x] Document how to use the tool with examples and screenshots of the graphical interface.
- [x] Include working repository and application links on the documentation page.
- [x] Deploy the app.
- [ ] Keep the public repository and Pages deployment available until final grades are submitted.
- [x] No login is required; grader credentials are unnecessary.
- [x] Create submission.txt with option, repo, page, and app fields containing verified URLs.
- [x] Verify the public repository, Pages page, app, and submission formatting. Recheck before the actual submission.

No item is considered complete solely because a file or URL has been planned.

## Implementation status (December 2, 2026)

The initial app is implemented as buildless HTML/CSS/JavaScript in docs/. Features include saved posting CRUD, browser persistence, search and stage filters, profile and preference checks, local template drafts, custom questions, per-answer approval, follow-ups, and validated JSON backups. Eight automated tests pass. Browser checks covered demo loading, profile and preference saving, posting edits, answer preparation, blocked placeholder approval, approval invalidation after editing, application stage persistence after reload, follow-up views, and desktop/mobile layouts.

Documentation and real screenshots are in docs/guide.html and docs/screenshots/. GitHub Pages is enabled from master /docs. The app, guide, JavaScript, stylesheet, and both screenshots returned HTTP 200 on December 2, 2026. The public app was also opened in a browser and its demo and follow-up view were exercised. The guide rendered its examples, screenshots, source link, and application link. GitHub Actions application checks and Pages deployment both succeeded. submission.txt contains the verified URLs. Keep the repository public and Pages enabled through final grading; the instructor still determines the manual grade.

## Validation plan

Exercise saving and editing postings, persistence after reload, preference match explanations, draft review and approval invalidation, stage changes, and backup restoration. Check invalid inputs, empty data, keyboard navigation, and narrow layouts. Validate deployed pages independently of local development.
