# Miko's Magic Touch, Chapter 1 website

Second version, 28 December 2026: the same content with a new look, asked for by the project owner (simple, friendly and easy to navigate for younger learners, in the spirit of Duolingo but in Miko's own colours, character and drawings). Built from Storyboard V1.1 (which wins where files differ), the Five-page UI Design Specification V1.0 and the UI Mockup Prompts V1.0. **Science, wording, scope and art rights are not approved.**

Plain HTML, CSS and JavaScript. No build step and no outside requests. Copy `index.html`, `css`, `js` and `assets` to any https host.

    python3 -m http.server 8123          # then open http://localhost:8123

## How the pages work now

- Every page is split into short screens with one thing to do. Back is always bottom left and the next step is always the yellow button bottom right.
- Story: the comic, then one prediction per screen. How to Use: the layers, then the three steps. Science Lab: three parts, as before. My Discovery: the diary, one question per screen, the taco, then the learning check.
- Results of a test and answers to a question appear in the bar at the bottom. Yellow = detected or try again, lilac = not detected, green = fits the model. The words always say it too.
- A green tick in the menu means "you have been through this page". It is not a score.
- Where this look differs from the UI Design Specification V1.0 (restrained panels, Noto Sans TC, four prediction rows on one screen), the owner's request was followed.

## Where things are

| File | What it holds |
|---|---|
| `js/strings.js` | Wording copied by script from the workbook. Do not edit; run `python3 tools/build_strings.py <workbook>` |
| `js/strings-added.js` | Wording the workbook does not have. Needs review and a place in Sheet 12 |
| `js/model.js` | Learning state and the one table of object outcomes (SC-03) |
| `js/art.js` | Placeholder drawings |
| `js/app.js` | Pages, controls and the place where AR attaches (search "place where AR attaches") |
| `tools/test_model.js`, `tools/test_site.js` | Rule tests and the full learner journey |
| `tools/build_font.sh` | Rebuilds the small font files after wording changes. Run it, or new Chinese characters fall back to the device font |

## Guesses to check

| Guess | Why it was needed |
|---|---|
| Menu rows are soft shell, crunchy shell, meat, vegetables, drinks; each sensor cell matches the tile with the same name | The tile-to-cell mapping is an open item in the specification |
| Four object outcomes: finger yes, cotton glove no, plastic spoon no, stylus yes | Taken from SC-03, which no science reviewer has signed off |
| Field-line picture: a tested finger or stylus pulls lines toward it; a glove or spoon bends them slightly | The storyboard asks for a conceptual picture but gives no drawing |
| "Reset experiment" clears records and all answers, and keeps predictions, language and the taco | The storyboard says "dependent answers" without listing them |
| "Skip prediction" marks only the unanswered objects as skipped | The storyboard has one Skip button and per-object data |
| "Compare" opens a table in the lab; "View my discovery" opens the diary page | Both buttons are listed for the same next page |
| An answer about evidence shows a note if records change after it was saved | "Record revisions invalidate dependent outcomes" |
| Answers survive a page refresh and go when the tab closes | "Session only" |
| "Next object", "Complete the sentence.", "Step 1 of 5" and "done" are new labels in `js/strings-added.js` | The one-step-per-screen layout needed them |
| The narration for P04.S02, P04.S03 and P05 is not shown on screen. The shorter on-screen text from the storyboard is used instead | Less to read per screen. The wording is still in `js/strings.js` for audio or later use |
| Miko rests on the last page; the Screen Tired Monster is left out | There is no reference picture for the monster in the project files |

Where the files disagree, the workbook was used: for example the story title is 觸控螢幕的謎題, not 觸控螢幕的秘密.

## Art and fonts

Miko is cut from the Character Design Reference Sheet V1.0 inside the specification. Rights are pending, so treat it as placeholder only. The restaurant, food, objects, layers and icons were drawn for this build. The rounded fonts are Nunito (English) and Chiron GoRound TC (Chinese), both under the SIL Open Font License 1.1; the licence texts are in `assets`.

## Tested

`tools/test_site.js` completes all five pages in Chromium at 1440x810, 720x900, 390x844 and 360x640, in both languages, by pointer and by keyboard, with axe-core WCAG 2.1 A/AA checks. Not yet tested: real phones and tablets, Safari, screen readers, or children.
