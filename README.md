# Prathamesh Jadhav | Developer portfolio

[Live portfolio](https://prathamesh-jadhav.juicyguild1.chatgpt.site) · [Recruiter view](https://prathamesh-jadhav.juicyguild1.chatgpt.site/recruiter)

Main contains the React, TypeScript and Vite portfolio. The [earlier Next.js developer console](https://github.com/Prathamesh-Jadhav04/Portfolio-Website/tree/319caadae1bd3a48adc1bb4c77c47e8c0dabc7de) is preserved in Git history.

## Version 2.4.0 · Motion and dashboard update

- The theme button starts a 2.05-second wave with 22 detached droplets. Reduced motion skips the effect. Browsers with View Transitions but no path clipping retain the decagon.
- Use Personalize → Interface sounds to opt in. Volume starts at 35%, includes a splash preview and persists in local browser storage. Pixel City music remains independent.
- Section jumps follow the moving target below the floating header. Wheel, touch and keyboard input cancel the animation.
- The authenticated dashboard edits the homepage intro, first About paragraph, availability and first built-in card. Leave custom text blank to restore defaults.
- Project manager supports 40 added HTTPS links, edit, hide, restore, search and confirmed deletion. New links appear above the gallery. Built-in cards can be hidden from the gallery. Their source, case studies, API, résumé references and direct links remain available. These are display settings, not privacy controls.
- Inbox search filters loaded messages. Use Load older for earlier messages. Existing settings storage is reused without a migration.
- Run `npm run verify` for local tests including admin permissions, link validation, visibility, water geometry and volume.

## Version 2.4.0

- Floating navigation, glass controls, section progress and a compact mobile menu.
- Project summaries on hover and keyboard focus. Touch users open the same details in one tap.
- Hardware cursor for project previews, skill category icons and active checkmarks.
- Portrait loading monogram and error fallback without a blocking splash screen.
- Save confirmations with Undo and an offline-safe layout.
- Existing magnetic controls, page transitions and decagon theme wipe respect reduced motion.

## Version 2.3.0

Released 18 December 2026. [Explore the gallery](https://prathamesh-jadhav.juicyguild1.chatgpt.site/?all=1#projects) or [read the illustrated notes](https://prathamesh-jadhav.juicyguild1.chatgpt.site/#notes).

| Area | What changed | Quick check |
| --- | --- | --- |
| Pixel City | Replaced the 50 ms timer with a browser frame callback. Elapsed time controls movement. Stars and the train light reuse prepared data. Pausing keeps the existing skyline. | Open Tech stack. Pause, resume, switch day and night, then scroll away. Hidden and offscreen scenes stop scheduling frames. |
| Scrolling | The header caches section positions on resize. Supporting browsers drive the progress bar and ring from scroll position in CSS. The fallback updates only the indicators. | Jump between sections and resize the window. Check the active link and reading progress. |
| Mobile | The sticky wordmark returns to the top. The floating arrow stays on larger screens, clear of phone bookmarks and article text. | At 320 px, save a project near the bottom of the viewport. Swipe from Featured to All projects and back. |
| Interaction feedback | Rapid theme changes cancel pending wipes. Project hover uses a single lift. Connection messages sit clear of bookmark confirmations. | Toggle the theme twice quickly, reload and check the final theme. |
| Gallery and notes | Added 27 local WebP illustrations, about 384 KiB combined. Cards request images lazily and reserve space before decoding. The three articles use their topic artwork in the page and share metadata. | Expand the gallery, check the first newly revealed project receives focus, then open an article. Illustrations represent concepts. Actual screenshots remain labelled separately. |
| GitHub heatmap | Reuse date formatters and computed labels when moving between days. | Select a month and navigate with arrow keys. |

### Performance checks

Run `npm run verify` for the production build, link checks, tests and asset budgets. The frame clock tests feed simulated 60, 90, 120, 144, 165 and 240 Hz timestamps and check elapsed time, duplicate starts, long frames and pause/resume. Release checks validate every topic image and its cache response.

In a 3.016 second side-by-side sample, the throttled test browser supplied 20 animation callbacks. The old timer drew 61 scenes and the new loop drew 20. The comparison measures redundant canvas work, not device FPS. Real frame rates depend on the display, browser, power settings and workload.

## Version 2.2.0

| Interaction | Where to try it |
| --- | --- |
| Number odometer | Open the portrait. Project and case study digits roll into place. Screen readers get the final count once. |
| Toast stack | Save two different projects in the gallery. Each notice names its project and has its own Undo. Repeated changes to one project replace its notice. |
| Swipe and collapse | Dismiss a notice with a horizontal swipe or its close button. The stack closes the gap. Dismissal leaves the bookmark unchanged. |
| Checkmark draw | Watch the checkmark on successful gallery saves, email and link copies, or contact confirmation. |
| Carousel depth | Use Previous or Next inside a project. The incoming page moves from the corresponding side and scales into place. |

Reduced motion keeps the same actions with stationary feedback. The decagon theme wipe and existing project swipes remain available. The gallery has no drag sorting or avatar group, so it skips drag lift and avatar fan-out. Collapse applies to notifications only. Removing a bookmark still updates the saved list immediately.

Run `npm run verify` to check the two-notice limit, replacement, independent Undo and swipe thresholds.

## Version 2.1.0

Released 18 December 2026. [Open the project gallery](https://prathamesh-jadhav.juicyguild1.chatgpt.site/#projects) to try the changes.

| Interaction | What changed | How to check |
| --- | --- | --- |
| Confirmation pulse | Successful saves and clipboard writes pulse briefly. Project details now show Undo inside the dialog. | Save a project and choose Undo. Check that the original state returns. |
| Expand in place | Filters expand from the same panel. Closed controls leave the tab order. | Open Filters and press Escape. Focus returns to Filters. |
| Icon crossfade | Paired icons share one slot and briefly blur as they change. | Toggle the mobile menu or pause the hero. Watch the label stay in place. |
| Elastic edges | The overflowing project scope strip resists outward horizontal touch drags up to 16 px. Page scrolling stays native. | On a narrow touchscreen, pull at either end and release. Try a vertical swipe too. |
| Mask reveal | The introduction, opening filters and project notices use a short directional reveal where supported. | Reload the homepage and open Filters. |
| Focus | Empty search highlights the field and softens nearby controls and results. | Type a query or leave the field to restore full contrast. |
| Fitts’s law | Key touch controls have at least 44 px targets. Undo sits beside the confirmation. | Try saving, clearing search and changing layout on a phone. |
| Hick’s law | The first four skills appear by default. Other selected skills remain visible. | Choose Spring Boot under More skills, then choose Fewer skills. |
| Response time | Contact submission immediately shows a busy state while awaiting the server. The 400 ms goal applies to feedback, not network completion. | In a test environment, throttle the request and check the pending state. |
| Frequent use | Confirmation pulses shorten from 300 to 175 to 105 ms as actions repeat. Timing stays in memory. | Save several projects quickly, then pause two seconds and save again. |

With reduced motion enabled, check that labels, status messages and Undo still work without the new motion effects. The expanded Filters button also keeps its contrast on hover in dark mode.

Run `npm run verify` for release checks, including pulse timing, drag direction and bounds, and collapsed filter accessibility. Shared behavior lives in `src/feedback.ts`, `src/feedback.css` and `src/IconSwap.tsx`. The table lists manual checks for the visual behavior.

## Run locally

Use Node.js 24 with npm. The development server uses Node's SQLite module.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Use Ctrl+K or Cmd+K for the command palette. Try asking the portfolio assistant about Minimal Reader or Smart Canteen.

## Check a release

```sh
npm run verify
```

This builds the production bundle, checks project links and runs the tests in order. The tests load the generated Worker and exercise routes, asset responses and the contact handler. Run npm run check:links for an additional network check.

See [the maintenance guide](docs/maintenance.md) for content and hosting details.

## Version 1.6

- Press `/` to search. Choose multiple technologies under Filters to require all of them. The URL keeps the selected filters.
- Open a project and choose Compare. Swap the projects or copy a link to the pair. Only the two project IDs go into the shared link. Bookmarks stay in the browser.
- Read [engineering notes](https://prathamesh-jadhav.juicyguild1.chatgpt.site/#notes) or jump to one from its case study. Edit the titles and slugs in `src/noteIndex.ts` and the worked examples in `tools/notes.mjs`.
- After service worker activation, offline navigation to the home or recruiter page offers a searchable copy of the public project summaries. Full articles, submissions, admin data and the résumé download require a connection.
- Supporting browsers offer installation in the footer when eligible. In standalone mode, the browser hides that control. A service worker update offers an optional reload.

The build generates article pages and a sitemap, and embeds the two PNG exports of the existing site mark from `tools/icons.json`. Verify the production response with `npm run verify` before publishing. Local development uses Vite and an in-memory contact database.

## Version 1.8

Open **Match a role** on the home page to paste a description or try one of four samples. The browser compares recognized technology keywords with project tags and excludes planned projects. Missing evidence means no matching tag was found. Coverage counts describe documented technologies. The tool does not grade a candidate or weigh job requirements.

**Ask** and **Interview** support English, Hindi and Marathi. Project names and technical tags remain in English. Job text and practice answers stay in memory until the dialog closes. Three practice questions include sample answers and a review list. English AI summaries and coaching require an available browser model. No cloud model key is required.

Voice input requires explicit activation and browser permission. The browser may use an external speech recognition service. The transcript is editable before submission. Playback depends on installed voices. Text controls remain available without speech support.

## Version 1.9

Choose **Developer mode** on the homepage or from the command palette. The terminal understands a fixed set of portfolio commands. Try `help`, `ls`, `find java`, `open reader`, `api`, `activity` and `clear`. Arrow keys recall previous commands. The terminal has no shell access.

- The HTML and CSS playground renders in a sandboxed frame. Drafts last until the workspace closes.
- The API panel calls `GET /api/projects`. Use `?id=reader` or filter by an exact tag such as `?skill=Java`. Only public catalog fields are returned.
- Activity shows public author commits when GitHub responds. A dated repository snapshot including collaborators is available when refresh fails. The globe maps days to dots, with larger pink dots for busier days. Select a repository to filter the timeline.
- LeetCode and HackerRank remain placeholders until the profile links are confirmed.

## Version 1.10

- Use the palette button or search for **Personalize portfolio** in the command palette. Choose a color and appearance, enable quiet interface sounds or add an optional local greeting. Reset defaults clears the greeting and restores the device theme.
- Open **View profile card** for a zoomable portrait, project totals and case studies. The original portrait asset is unchanged.
- Select **Filters → Bento view** to share a mixed-size gallery using `?view=bento#projects`. On phones, swipe horizontally across the gallery to move between categories. Buttons remain available as an alternative.
- The hidden `party` command in Developer mode respects reduced motion.

## Version 1.11

The owner dashboard at /admin includes recent page views, project and country rankings, monthly CSV exports, inbox status filters and publishing controls. See docs/maintenance.md for provisioning and privacy details.

## Version 1.12

Open /recruiter for the backend overview or /recruiter?role=full-stack for the full-stack view. Match a job description compares recognized English technology keywords with project tags in the browser. Build interview brief lets recruiters select case studies, preview technical questions and copy or download plain text with source links. Selections stay in memory per role until leaving the page. Neither the job description nor the selections are included in analytics.

## Version 2.0.0

[Public portfolio](https://prathamesh-jadhav.juicyguild1.chatgpt.site/) · [Recruiter view](https://prathamesh-jadhav.juicyguild1.chatgpt.site/recruiter)

The desktop arrow and hand follow the current accent and theme. Use Personalize → Custom cursor to return to the system default. Coarse pointers, forced colors and reduced motion keep the system cursor.

Run `npm ci` and `npm run verify` on Node 24 before publishing. Verification includes a production Worker smoke test, metadata, image revalidation, anonymous admin denial and an initial JS and CSS budget of 200 KiB gzipped. The separate `npm run check:links` probe requires outbound network access.

After deploying, check `GET /api/health` against the package version. It reports the running Worker version only. Review the home page, project links and recruiter flow separately. To roll back the frontend, deploy the last known good saved version with its matching archive. This release requires no database migration.

### Portfolio usability update

- Availability links to Contact and follows the publishing setting.
- Project cards show technologies on touch screens. Search accepts JS, TS, SpringBoot, dotnet and comma-separated terms. Escape clears the search field.
- Contact fields stay locked during submission. A 15-second timeout preserves the draft when delivery is uncertain.
- The renderer normalizes Windows asset paths. Run `npm run verify` for build and regression checks.
