# Application Organizer

A browser-based workspace for students managing internship and job applications. Save postings, compare them with your preferences, prepare and review application answers, and track stages and follow-ups without juggling tabs and spreadsheets.

## Project status

The first working version is implemented in `docs/`. GitHub Pages deployment is pending. See [PROJECT_PLAN.md](PROJECT_PLAN.md) for the assignment checklist.

## Planned workflow

1. Save a posting with its company, role, URL, description, and deadline.
2. Compare the opportunity against your role, location, and work arrangement preferences, showing the reasons for each match.
3. Prepare editable application answers using information you provide about your experience.
4. Review and approve individual answers. Editing an approved answer will require reviewing it again.
5. Track application stages, notes, and follow-up dates.

The initial version supports manual posting entry and browser storage. It does not scrape postings, autofill external forms, or submit applications. Answer starters use local templates and your supplied profile text, not generative AI. Matches are keyword checks, not hiring predictions.

## Usage

### Run locally

With Node.js 22 or later installed, run `node scripts/serve.mjs` from this project folder and open http://127.0.0.1:4173. No dependencies need to be installed. Use an HTTP server rather than opening index.html directly because the app uses JavaScript modules.

### Try the workflow

1. Choose **Try demo** to add three fictional opportunities without replacing your existing records.
2. In **Profile & preferences**, add skills and experience. For the example, set role keywords to `data science, analytics`, locations to `San Diego, Remote`, and work arrangement to `Hybrid`. Save.
3. Open Northstar Labs to see three matching preferences and their explanations. Missing posting fields are unknown; unset preferences are ignored.
4. Choose **Prepare starter drafts**. Edit each answer, replace bracketed prompts, and verify your claims. Approve each answer before copying. Editing answers, postings, or profile details requires reviewing answers again. Profile changes preserve draft text.
5. Add custom questions as needed. Use **Open application page** on a posting with a URL to submit the application yourself on the employer's site.
6. Update the application stage and follow-up date. **Follow-ups** lists dated active opportunities in chronological order. Closed stages are omitted.
7. **Export backup** downloads a JSON workspace backup. **Import backup** validates it and asks before replacing current data.

Search by company, role, or location and filter by stage. Edit opportunities to update notes or posting details.

![Dashboard with fictional opportunities](docs/screenshots/opportunities.jpg)

![Application workspace and preference explanations](docs/screenshots/review.jpg)

### Data and checks

Data stays in this browser's local storage. There is no account, database, synchronization, or encryption layer. Export backups before clearing browser data or switching devices. Backups contain your profile and notes. Optional Google Fonts requests enhance typography; system fonts work if unavailable.

Run `node --test` to check preference matching, URL and HTML handling, drafts, approval invalidation, and backup validation. GitHub Actions runs checks on pushes and pull requests. Browser checks cover posting editing, profile saving, draft review, reload persistence, follow-ups, and desktop/mobile layouts.

### Publish

In repository **Settings → Pages**, choose **Deploy from a branch**, select **master** and **/docs**, then save. Verify the live app and guide before submitting submission.txt.

## Links

- [Source repository](https://github.com/ctruong0615/application-organizer)
- App after Pages is enabled: https://ctruong0615.github.io/application-organizer/
- Guide after Pages is enabled: https://ctruong0615.github.io/application-organizer/guide.html

See [PROJECT_PLAN.md](PROJECT_PLAN.md) for milestones and the assignment checklist.
