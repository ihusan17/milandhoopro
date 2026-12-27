# Projects command centre

Everything about each project in one place: the procurement plan, bids and committees, work logs, progress, checklists, completion, retention, letters, payments and files. It also generates the council's documents from its own Word and Excel templates.

## Where things are

**Projects** in the side bar opens these tabs:

| Tab | What it is for |
|---|---|
| Overview | KPI cards, the "Handed over to contractor" strip with live countdowns, and every project as a table, cards or a timeline |
| Goods / Works / Non-consultancy / Consultancy | The same overview for each category — the four sheets of the PR-09 plan |
| Procurement plan | The yearly plan, with Excel template download, export and upload |
| Work Logs | Work log entries for all projects |
| Documents | Every generated or uploaded file, with filters |
| Templates *(administrators)* | Master Word and Excel templates, placeholders, reference-number patterns |

Open a project to see its 13 tabs: Summary, Procurement plan, Bid Documents, Evaluation, Work Logs, Progress Reports, Checklist, Completion, Retention, Letters & Memos, Payments, Files and Activity.

### Countdowns

Days left = due date − today. The due date is the handover date plus the duration, plus any extensions of time.

| Colour | Meaning |
|---|---|
| Green | more than 30 days |
| Amber | 8 to 30 days |
| Red | 0 to 7 days (shows hours in the last week) |
| Dark red | "Overdue by X days" |
| Grey | completed |

The retention end date counts down the same way.

## Putting in your own templates (no code changes)

The built-in templates are **demo** stand-ins marked *Demo*. To replace one:

1. Open your original Word or Excel file. Type placeholders where values should go, for example `{project_name_dv}`, `{contract_value}`, `{contract_value_words_dv}` or `{handover_date_dv}`. The **Placeholder cheat-sheet** (Templates tab) lists every field with an example. Click a placeholder to copy it.
2. For a table row that repeats (bidders, committee members, payments), put `{#bidders}` in the first cell of the row and `{/bidders}` in the last cell. Use the loop fields in between, for example `{bidder_name}` and `{bid_amount}`.
3. Save the file as .docx or .xlsx. Then open **Projects › Templates**, find the template and choose **Upload new version**. Use **Add template** for a new one.
4. The program lists the placeholders it found. Use **Placeholders** to point any unknown ones at a program field, or have the program ask for them when you generate.

Everything outside the placeholders stays exactly as in your file: letterhead, logo, fonts, RTL paragraphs, table borders, margins and signature blocks. In Excel, formulas stay live, and loop rows fill the formatted rows below them. New rows are inserted only when the formatted rows run out. Instead of placeholders, an Excel template can also use a **cell map**, for example `PR-12!C5 = project_name_dv`.

Earlier documents keep a link to the template version they were made with. **Versions** lets you download any old version or make it current again.

### Using your original documents without typing placeholders

The program changes only text it knows about. Any text without a placeholder or a rule is copied unchanged, which is why an original document with the previous project's name, Iulaan number and dates comes out unchanged.

On the template, press **Replace text**:
1. Pick the project the original document was made for, then press **Find its values in the file**. The program looks for that project's values in the file:
   - name (Dhivehi and English),
   - Iulaan number,
   - reference and PR number,
   - contractor,
   - dates (Dhivehi, English and dd.mm.yyyy formats),
   - amounts and amounts in words.
2. Tick the suggestions you want, add any others by hand, and **Save**.

Every document generated from that template then gets the current project's values in those places. The rules work even when Word has split the text into pieces. The template's details must match the original document for its values to be found. In particular, fill in the **Iulaan number** in the project (Edit › Iulaan number).

Placeholders typed with a Dhivehi keyboard sometimes come out reversed, like `}project_name{`. The program reads those correctly too.

The Templates list shows **"0 — nothing fills"** for a template that has neither placeholders nor rules. Generating such a template asks for confirmation first.

## Committee packs

On **Bid Documents** or **Evaluation**:

1. Add the committee members. Pick them from Staff and add their Dhivehi names and designations.
2. Record the bids under **Evaluation**, then **Award** the winning bid. This sets the contractor and the contract value.
3. Press **Generate Bid Committee pack** or **Generate Evaluation Committee pack**.
   - The panel shows every value the documents need, filled in from the project.
   - Change any value for this pack only, or tick *Save changed values back to the project*.
   - Untick a document to leave it out, or use **+ Add document** to include any other template.
   - Empty fields are listed for each document before anything is generated.
4. The files download as `{ProjectRef}_{BidCommittee|Evaluation}_{date}.zip`. Each file is also saved under the project's **Files** tab, and you can preview it in the browser.

Documents marked "one per member" (BC-INV and PR-02) make one file for each committee member.

Generating again creates v2, v3 and so on; nothing is overwritten. Use **Delete** on a document, an older version or an uploaded file to remove it; the stored file is removed too unless another project's copy (from a meeting) still uses it. Old template versions can be deleted under Templates › Versions; the current version cannot be deleted. After signing, use **Upload signed** to attach the scanned PDF. The document then shows as *Signed*.

### Dates, times and the year-month-day format

Two more Dhivehi date styles work on any date placeholder; the day always has two digits:

| Add | Example | Gives |
|---|---|---|
| `_dv_ymd` | `{bid_meeting_date_dv_ymd}` | `2026 ނޮވެމްބަރ 09` |
| `_dv_dmy` | `{bid_meeting_date_dv_dmy}` | `09 ނޮވެމްބަރ 2026` |
| `_dv_both` | `{bid_meeting_date_dv_both}` | `09 ނޮވެމްބަރ 2026 / 2026 ނޮވެމްބަރ 09` (read from the right) |

The times are `{evaluation_time}`, `{bid_meeting_time}` and `{eval_meeting_time}`. Enter them on the project (Edit), or record them with a committee meeting.

### Meeting numbers in documents

The placeholders `{bid_meeting_no}` and `{eval_meeting_no}` give the meeting numbers. Add `_date`, `_date_dv`, `_date_en` or `_date_hijri` for the meeting dates, for example `{eval_meeting_date_dv}`.

Each value comes from the number typed on the project (Edit › Committee meetings, where **Take next number** issues one). If none is typed, the program uses the latest meeting recorded for that project.

### Standing committees and members on leave

**Projects › Templates › Standing committees** holds the council's usual Bid Committee (and Evaluation Committee). New projects start with these members; on a project, **Use the standing committee** copies them in.

To mark someone **on leave** for a project, use **Edit** on that member; for a meeting, use the member list when recording it. Pick the reason, e.g. ޗުއްޓީ or ސަފަރު. In the attendance table of the Yaumiyya:
- the `{absent_mark}` column shows "-",
- the cells from `{leave}` to the end of the row merge into one cell showing the reason,
- both are shaded light grey.

Members on leave do not get a per-member invitation or declaration.

**Which member is which?** There are two ways to fill a committee table:

- **One repeating row (recommended).** Keep only the first member row, written like this:
  `{#bid_members}{no}` | `{member_name_dv}` | `{member_designation_dv}` | `{absent_mark}` | `{leave}` | … | `{/bid_members}`.
  The program repeats the row for every member in order: 1, 2, 3…
- **Numbered placeholders for fixed rows.** Use `{bid_m1_name_dv}`, `{bid_m1_designation_dv}`, `{bid_m1_absent_mark}` and `{bid_m1_leave}` in row 1, then `bid_m2_…` in row 2, and so on. For the Evaluation Committee, use `eval_m1_…`. The number is the member's position in the project's committee list.

The plain `{member_…}` placeholders only work inside a repeating row, or in a document made once per member (such as an invitation).

Templates with **fixed rows** (each member's name typed in the table instead of a `{#bid_members}` row) work too. The program finds the row with the member's name; after the name and designation cells, the next empty cell gets "-" and the remaining empty cells merge into the reason, shaded grey. Keep those cells empty in the template. A row that is already merged and grey in the template stays as it is in every document.

### One meeting for several projects

When the Bid Committee or Evaluation Committee decides on two or more projects in one meeting:

1. On a project's **Bid Documents** or **Evaluation** tab, press **New meeting for several projects**.
2. Choose the date, time and place, tick the projects decided at the meeting, and pick whose committee members attend.
3. Press **Generate documents**. You get:
   - **one Yaumiyya** with a section for every project: its name, reference, Iulaan number, bid opening date, estimated cost and bidders table;
   - **one invitation per member** that lists all the projects.

The meeting gets its own number. Bid Committee and Evaluation Committee meetings are numbered separately, for example `…/BM001` and `…/EM001`; the patterns are under Templates › Reference numbers. The files are saved in every project of the meeting.

Meeting templates repeat a block per project between `{#projects}` and `{/projects}`. Inside the block every project field works, including the `{#bidders}` table. The demo meeting templates are BC-YAU-M, BC-INV-M and EV-YAU-M; replace them with the council's originals the same way as the other templates.

## Letters, memos and reference numbers

On **Letters & Memos**, choose a template and fill in the recipient, subject and text (Dhivehi or English). Then press **Generate**. The reference number is taken automatically from the pattern under **Templates › Reference numbers**, for example `(IUL)351-PRO/{YYYY}/{###}`. Numbers restart each year and are never reused.

The extension-of-time letter can also record the extension, and the due date then moves.

## Payments

Add the payment schedule: advance, interim, final and retention release. **Payment memo** generates the memo with the payment amount in Dhivehi and English words, earlier payments, retention deducted and the balance. **Mark paid** updates the totals: paid, balance, retention held and retention released.

## Procurement plan (PR-09)

The plan follows the council's **Annual Procurement Plan (PR-09)** workbook, which has four sheets: Goods, Works, Non consultancy and Consultancy. Each plan item has:
- a procurement number, such as `PC-284/2026/W-01`,
- the procurement name,
- the estimated amount,
- the funded method and the procurement method (NCB, ICB, Shopping, Direct, QCBS, IC),
- the allocated budget for three years,
- remarks such as the fund (J-GOM or J-LCL),
- the planned dates of its category:

  | Category | Planned dates |
  |---|---|
  | Goods and Works | Invitation for bids, bid opening, contract award |
  | Non-consultancy | Also the bid evaluation report |
  | Consultancy | REOI, RFP issue and submission, technical evaluation, financial opening, combined evaluation, award |

**Download template (PR-09)** and **Export plan** use the council's own workbook, kept as template `PLAN`, with its logo, layout, borders and formulas. Each sheet has one loop row: `{#goods}` … `{/goods}`, and likewise `works`, `noncons` and `cons`. If the layout changes, upload a new version of `PLAN` under Templates.

**Upload / update from Excel** reads all four sheets. Rows are matched by procurement number, or by name when a row has none. You then see:
- new rows,
- changed values (old → new),
- items missing from the file,
- rows with errors.

Then choose one of these modes:

| Mode | What it does |
|---|---|
| Add new only | Adds new rows only |
| Add + update | Adds new rows and applies the changes |
| Replace whole year | Also removes missing items; items linked to a project are kept |

**Import history** can roll the plan back to before any import.

The council's 2026 PR-09 plan was loaded into the portal once: 4 goods, 16 works and 3 non-consultancy items. Each item also has a project, with the procurement number as its reference. The projects start as *Planned*; update each one as it moves on.

## Dhivehi

- Dhivehi fields are right-to-left and use the Faruma font.
- The **ދިވެހި / ABC** button switches the phonetic Thaana keyboard on or off. With it on, typing `h` gives ހ, `a` gives ަ, and so on. The program remembers the choice on each device.
- Amounts in words are available in Dhivehi and English, with laari. Dates are available in Dhivehi, in English, and as a Hijri date.
- Check the Dhivehi amount words on important documents. Any value can be corrected in the pack panel before generating.

## Sample data

On the Overview, an administrator can press **Load sample projects**. This adds:
- 3 ongoing works projects: one with 45 days left, one with 6 days left, and one overdue,
- 1 project in retention,
- 5 plan items, with bidders and committees.

**Remove sample data** deletes all of it and leaves your own data alone.

## Where files are kept

Templates, generated documents, photos and signed scans are stored:
- in the browser (IndexedDB) on the device that made them,
- and in the Firestore `office` collection as documents named `f_<id>_<n>`, in pieces of 600 KB.

The Firestore rules already cover this collection, so nothing needs to change in Firebase. Large files count against the Firestore storage quota (1 GB on the free plan). Uploads are limited to 15 MB, and templates to 8 MB.

## Not included yet

- **E-mail reminders.** Reminders show in the bell and on the dashboard only. E-mail needs a server-side function.
- **PDF output.** Open the .docx in Word and use *Save as PDF*.

## For developers

The module source is readable and kept outside the minified bundle:

- `src/pcc/01-core.js` … `99-init.js`: the module, concatenated in name order into one IIFE.
- `src/pcc/pcc.css`: the module's styles.
- `src/pcc/doclibs.min.js`: docxtemplater, pizzip, jszip and docx-preview. Rebuild it with `tools/build-doclibs.sh`.
- `src/pcc/demo/`: the demo templates. Rebuild them with `python3 tools/make_demo_templates.py` (needs python-docx and openpyxl).

After editing, run `node tools/build-pcc.mjs`. It replaces the block between `<!--PCC:BEGIN-->` and `<!--PCC:END-->` in `index.html`. The app reaches the portal's helpers through `window.__app.K`. The bell, dashboard and search call into `window.__pcc`.

## When your own template does not fill

- **Typing slips are fixed for you.** Spaces inside the braces (`{ bid_meeting_no }`), hidden RTL marks or non-breaking spaces from a Dhivehi paragraph, capitals (`{BID_MEETING_NO}`), double braces (`{{bid_meeting_no}}`), full-width braces and braces reversed by an RTL keyboard (`}bid_meeting_no{`) are cleaned to `{bid_meeting_no}` when the file is scanned and filled.
- **Check the Placeholders column** on Templates. A number means the file is read; open **Placeholders** and map anything shown as *Not recognised*. "0 — nothing fills" means no `{…}` was found.
- **Upload new version on the template itself** (Projects › Templates). A file uploaded as a signed copy in a project's Documents is stored as it is and is never filled.
- **Generate again from the project** (Bid / Evaluation tab › Generate pack). Documents made earlier keep their old values; the template Preview uses a sample project, not yours.
- **Fonts and English text in filled values.** Values take the font your document's Dhivehi text uses (e.g. Faruma), never the MV Boli fallback, and English/number values such as `BC/284/2026-01` or `IUL(2026)14` are written left-to-right so they don't appear reversed.
- **Leave boxes.** Put `{bid_mN_leave}` in any of the signature/time boxes: the grey leave cell covers all the empty boxes under the grouped headers (e.g. both "ސޮއި | ގަޑި" pairs) through to the end of the row.

## Using your original documents without typing placeholders

1. Projects › Templates › **Add template** (or **Upload new version**) and choose the document exactly as it was used for a past project.
2. If the file has no `{placeholders}`, the **Replace text** window opens by itself and **Find values automatically** lists every date (19.01.2026, 28 ޖަނަވަރީ 2026, 2026 ޖަނަވަރީ 28), Hijri date, reference / meeting / Iulaan number, time, amount and committee member name, each with the field it should become. The guess comes from the words just before it (އިޢުލާން → Iulaan, ހުޅުވި → bid opening, އިވެލުއޭޓް → evaluation, a date followed by a time → meeting date and time).
3. Change any field that's wrong, untick text that must stay as it is, copy the project's name from the document into **Project name exactly as written in this file**, press **Use the ticked values**, then **Save**. A preview opens filled with a project so you can check it.
4. The same text can become different fields: if 28.01.2026 is both the bid opening and the evaluation date, each place gets its own field ("Only place 1 / 2 where this text appears").

The original file is not changed; the rules are applied every time a document is generated. Open **Replace text** again at any time and press **Detect values in this file** to review.

## Minutes (Yaumiyya) fields

- `{bid_meeting_year}`, `{bid_meeting_seq}`: the meeting's year and its number only ("BC/2026/18" → 18).
- `{bid_meeting_time}` (scheduled), `{bid_meeting_start_time}`, `{bid_meeting_end_time}`: typed on the project (Edit › Committee meetings › Meeting started at / ended at).
- `{bid_meeting_date_hijri}`, `{bid_chair_short_dv}` (chair without އަލްފާޟިލް).
- Table loops: `{#bid_attendance}{present_name_dv}` | `{absent_name_dv}{/bid_attendance}` puts present and on-leave members side by side; `{#bid_present}{no}` | `{member_short_dv}` | `{/bid_present}` lists the members who attended, numbered 1, 2, 3…; `{#bid_absent}` lists those on leave. All exist for `eval_` too.

## Award sheet fields

- `{estimated_cost}` approved budget, `{award_amount}` awarded price, `{award_duration}` days, `{award_bidder}` winning bidder (Bidders tab, marked awarded).
- `{budget_after_award}` = estimated cost − awarded amount; `{budget_extra_needed}` = awarded amount above the estimated cost, or "-" when within budget.
- Any date + `_dash` gives 10-11-2026 (e.g. `{bid_meeting_date_dash}`).

## Your own placeholders

Any placeholder the program has no field for (e.g. `{meeting_venue_dv}`, `{secretary_name_dv}`, `{site_visit_date}`) is kept as **your own field**: it appears on every project's **Edit** form under **Other template fields**, where you type the value once per project, and it fills every template that uses it. Names ending in `_date` get a date picker (and the usual `_dv`, `_dv_dmy`, `_dash`… variants), `_time` a time picker, `_dv` a Dhivehi box. To fill it from a program field instead, map it under **Placeholders**.
- Excel: a date placeholder alone in a cell formatted as a date (e.g. `{award_date}`) is written as a real Excel date, so the workbook's own date format shows; amounts alone in a cell are written as numbers. `{award_year}` is the award date's year.
- **Add a field before using it:** Projects › Templates › Placeholder cheat-sheet › **Your own fields** › **Add a field** — give a name (e.g. `psip_no`), its meaning and the kind of value (text, Dhivehi text, date, time, number). It then shows as recognised in every template, appears on each project's Edit form, and date fields also get `_dv`, `_en`, `_hijri`, `_dv_dmy`, `_dv_ymd`, `_dash`. Placeholders found in templates are listed there too — press **Describe** to give them a meaning and kind.

## Evaluation documents (PR-02, PR-03)

- PR-02 declaration is one template, one copy per Evaluation Committee member: `{member_short_dv}`, `{member_id_card}`, `{member_office_dv}`, `{member_designation_dv}`, `{evaluation_date_dv_dmy}`. Type each member's ID card number and office on the committee member (or the standing committee) — ID numbers are kept only in the portal's database.
- PR-03 summary sheet: `{plan_year1..3}` and `{plan_budget_y1..3}` come from the linked PR-09 plan item; `{scope_dv}` is the Dhivehi scope (or the project name); `{bidder_count}` and the `{#bidders}` list come from Bidders.
- Your own fields added for these forms (Placeholder cheat-sheet › Your own fields, typed on each project): `{agenda_no}`, `{iulaan_count}` (empty → 01), `{interest_count}`, `{prev_meeting_no}`, `{prev_meeting_date}`, `{prev_decision_dv}` (empty → -), `{psip_no}`.

## Deleting a template

Templates › **Delete** on the template's row (administrators). Documents already generated from it stay in the projects; a built-in demo template that is deleted is not added back. To stop using a template but keep it, press **Edit** and untick **Active** instead. The demo EV-YAU-M (evaluation minutes for several projects) has been removed.

## Evaluation form and report (EV-FORM, EV-RPT)

- EV-FORM: sheet "AB" lists every bidder (`{#bidders}`), sheet "Table 01" only bidders marked Responsive (`{#responsive_bidders}`). Each row takes `{bidder_name}`, `{bid_amount}`, `{duration_offered}`, `{experience}` from the Bidders tab; the points are Excel formulas (lowest price and shortest duration taken with MIN over the column), so they recalculate when the file opens.
- EV-RPT: the rejected bids are listed from `{#rejected_bidders}` — type the reason sentence in each rejected bidder's **Remarks** and set it to Not responsive. `{award_bidder}` and `{award_score}` (winner's total points) fill the conclusion; the signature table lists the Evaluation Committee members present.
- Bidder form: new **Experience (number of similar works)** box.

## Completion and progress documents (WCR, WCL, WPR)

- Project Edit form: new **Agreement number** (`{agreement_no}`). Contractor: `{contractor_name_dv}` (the Dhivehi name on the vendor, else the contractor name typed on the project) and `{contractor_reg_no}` (vendor registration number).
- WCR / WCL: `{handover_date_dv_dmy}`, `{due_date_dv_dmy}`, `{completion_date_dv_dmy}` / `{completion_date_dash}`, `{duration_days}`, `{contract_value}` with `{contract_value_words_dv}`, and `{last_invoice_no}` (latest invoice on the Payments tab). A template that uses `{letter_ref}` takes the next letter number automatically when it is generated.
- WPR: the progress report form has **Bill number**, **Invoice number**, **Inspected on** and **Work items done** (one per line) → `{report_bill_no}`, `{report_invoice_no}`, `{report_inspect_date_dash}`, and the table loop `{#report_items}{inspect_date_dash} | {status_dv} | {item_dv}{/report_items}`.
- Dhivehi amount words now use އެކާވީސް … ނަވާވީސް for 21–29 (128,000 → އެއްލައްކަ އަށާވީސްހާސް). Day-month-year dates use އޮގަސްޓް and އޮކްޓޯބަރ.

## Advanced report features

- **Progress summary**: `{days_used}`, `{days_total}`, `{time_percent}`, `{days_remaining}`, `{delay_status_dv}`; `{progress_bar}` draws work done vs time used as a picture.
- **Payment position**: `{contract_value}`, `{report_bill_amount}` (+ `_words_dv`), `{total_paid}`, `{paid_percent}`, `{balance}`, `{retention_held}`.
- **Extensions / delay**: `{#extensions}` table; `{days_late}`, `{penalty_per_day}` (Edit › Delay penalty per day), `{penalty_amount}`.
- **Completion tab**: Inspection team (`{#inspectors}`, `{inspector_name_dv}`) and Defects found at inspection (`{#snags}`, `{snag_open_count}`).
- **Retention**: `{retention_start_date_dv_dmy}`, `{retention_end_date_dv_dmy}`, `{retention_amount}`.
- **Pictures and Word features**: `{report_photos}` / `{project_photos}` (alone in a paragraph) make a 2×2 photo grid; `{qr_code}` links to the project in the portal; `{status_stamp}` is a coloured ނިމިފައި / ކުރިއަށް ދަނީ / ލަސްވެފައި badge; `{page_no}` / `{page_count}` are Word page fields.
- **Show-if switches**: put `{#has_extensions}` and `{/has_extensions}` in their own paragraphs around a section to show it only when there is something to list (also `has_inspectors`, `has_snags`, `has_project_photos`, `has_report_photos`).
- **Checks before generating**: warns when completion is before handover, the completion date is missing, a report has no work items, the work finished late without a penalty rate, no inspection team is set, defects are still open, or the contract value looks wrong. The pack window shows Dhivehi amount words under each amount as you type.

## Dhivehi interface

Press **ދިވެހި** in the top bar (next to the dark-mode button) to switch the portal to Dhivehi: right-to-left layout, Faruma for Thaana. Press **EN** to switch back. The choice is remembered on each device.

Only interface wording is translated — names, amounts, reference numbers and anything staff type stay exactly as entered. Administrators can correct wording or translate texts still in English: Projects › Templates › **Translations** (or right-click the language button). Texts seen in English on the pages you opened are listed first; corrections are shared with all staff.

## Monthly view (procurements by Iulaan month)

Projects › **Monthly** (next to Table / Cards / Timeline) groups every procurement by the month its Iulaan is announced, January to December, with ‹ › to change year and a bar chart of how many start each month (click a bar to jump to that month). The date is the project's **Iulaan date**, or — if that is not set yet — the planned IFB/REOI date of its PR-09 plan item (shown with a dashed border). PR-09 plan items not yet started as projects are included ("Not started"). The category tabs (Goods, Works…) and filters apply. Procurements with no date are listed under "No Iulaan date yet".

## Cancelled plan items and projects not in the plan

- **Cancel a plan item** (Procurement plan → row → *Cancel…*): decision date, decision reference, reason (Dhivehi), and optionally cancel the linked project too. The row stays in the plan history, greyed and struck through with its reason; it is left out of totals, the PR-09 export and the Monthly view. *Undo cancel* restores it.
- **Plan state of every project** (chip in the project banner, Monthly view, overview filter *Not in procurement plan*):
  - *In plan*: linked to a plan item that is not cancelled.
  - *Added to plan*: linked to an item added during the year (amendment).
  - *Plan item cancelled*: its plan item was cancelled.
  - *Not in plan*: no plan item linked.
- **Edit project → Project section**: *If not in the plan: reason* and *Replaces cancelled plan item*. The cancelled row then shows "Replaced by PC-…".
- **Plan page summary**: counts for In plan, Added during the year, Cancelled and Projects not in plan, with a list of the unplanned projects and an *Add to plan* button. That button adds the project as an amendment, marked "Added later".
- **Placeholders**: `{plan_status_dv}`, `{plan_status}`, `{in_plan}`, `{unplanned_reason_dv}`, `{replaces_plan_item}`, `{plan_cancel_reason_dv}`.

## Committee meetings register

Projects → **Committee meetings** (`#/projects/meetings/<year>/<bid|eval>`) lists every Bid Committee and Evaluation Committee meeting of the year in one table, sorted by date. It shows the meeting no., date and time, members present, the agenda counts, and each project with its decision type.

- **New Bid Committee meeting / New Evaluation meeting.** The number is given automatically in order from the reference patterns: Bid Committee `…/BM001, BM002…`, Evaluation `…/EM001…`. It counts per year of the meeting date and can be overridden for past meetings.
- **Agenda.** Tick the projects, then choose what each one is for:
  - Bid Committee: Award, Variation (amount, with − for an omission, and extra days), Time extension (days), Re-tender, Cancellation or Other.
  - Evaluation Committee: Bid evaluation, Re-evaluation or Other.
  - Each item also takes an optional decision note.
- **Members.** Taken from the Standing committee by default, or from one project's committee; leave status is marked per member.
- **Linked to the projects.** A project awarded or evaluated at a meeting gets that meeting's no., date and times in its own fields (unless different ones were typed), so single-project documents use the same number.
- **Evaluated, waiting for the Bid Committee.** Lists projects that have an evaluation meeting but no award yet, with a button that starts a Bid Committee meeting with them ticked.
- **Meetings typed on projects only.** Meetings typed in a project's Edit form are listed with an *Add to register* button.
- **Documents.** Generates the meeting templates (Yaumiyya, invitations) for the meeting.
- **Template fields:**
  - Meeting level: `{agenda_dv}`, `{agenda}`, `{award_count}`, `{variation_count}`, `{extension_count}`, `{evaluation_count}`.
  - Inside `{#projects}`: `{item_type_dv}`, `{item_type}`, `{item_note}`, `{variation_amount}`, `{variation_kind_dv}`, `{variation_amount_words_dv}`, `{variation_days}`, `{contract_after_variation}`, and the switches `{#is_award}`, `{#is_variation}`, `{#is_extension}`.
  - Loops of one kind only: `{#awards}`, `{#variations}`, `{#extensions}`, `{#evaluations}`.
- **Documents from a meeting use your own templates.** Every template in the committee's group is offered, and uploaded ones are ticked first; built-in samples are marked as such. A template with `{#projects}` (or `{#awards}`…) makes one document for the whole meeting. Any other template makes one document per project, filled with the meeting's no., date, time, members and that project's agenda fields. A variation amount may be typed with a minus sign for an omission.
- **No duplicate dates in Edit project.** The evaluation date and time come from the Evaluation Committee meeting, and the award date from the Bid Committee meeting. Procurement no longer asks for them, and the meeting "Time" field is merged into "Started at". Existing values are carried over when the form opens, and meetings in the register fill them too. The placeholders `{evaluation_date}`, `{evaluation_time}` and `{award_date}` keep working.
- **Edit project, simplified.**
  - The Committee meetings section is read-only. It shows the register's meetings for the project (no., decision type, date, start–end) with *Open meeting*, or *New … meeting* when none is recorded.
  - PR number is taken from the linked plan item's procurement no. and locked.
  - Removed from the form, with stored values kept: Unit / section, Project officer, Not-in-plan reason, Replaces cancelled plan item, Budget line, Funding source.
  - In the meeting form, clicking a project in the agenda opens its Edit box on top.
- **Required details at a Bid Committee meeting.** For each project marked Award, Variation or Time extension, the agenda row asks for Contract value, Contractor / supplier, Iulaan number, Iulaan date and Bid opening. These are marked with a red `**`, prefilled from the project, and empty ones are outlined in red. The meeting cannot be saved until they are filled; the values are saved to the project and noted in its activity. Re-tender, Cancellation and Other need none of them.

## Projects navigation

Every Projects page shows two grouped bars:
- **Projects**: Overview, Goods, Works, Non-consultancy and Consultancy. Each has its icon, colour and number of projects.
- **Workspace**: Procurement plan (items this year), Committee meetings (meetings this year), Work Logs, Documents and Templates.

The current page is filled with its colour. In Dhivehi the bars mirror right to left. On a phone each bar scrolls sideways.
- **Project tabs.** The Procurement plan, Bid Documents and Evaluation tabs were removed from the project page. Committee meetings, their members and their documents are handled in the Committee meetings register. The Bids received table (Add bid, Edit, Award), used by `{#bidders}` in the evaluation templates, is now at the bottom of the project's Summary. Generated documents stay in Files.
- **Summary layout (tiles).** The project's name in Dhivehi is shown large at the top. Four coloured money boxes follow: Estimated cost, Contract value, Paid and Balance. All other details are shown as labelled tiles, grouped as Details, Procurement and Contract period. Contractor, Payments and Committees use the same tiles, and committee members are listed in Dhivehi. Empty values say "Not set". Unit / section, Project officer and Budget line appear only when they have a value.
- **Committees card.** The Bid Committee (green) and Evaluation Committee (purple) are shown side by side. Each member is listed with a number, the Dhivehi name without the title, and the designation underneath; names are aligned to the right. A *Chair* or *On leave* tag sits to the left. Each committee ends with the project's meeting from the register: number, decision, date and time.
- **Add several bids.** Next to *Add bid* in Bids received, **Add several bids** opens a table with one row per bidder. Columns: bidder, bid amount, days, validity, experience, technical score, financial score, *Responsive*, *All documents*. Use *+ Add row* for more rows. Under *Paste from Excel*, rows copied from a spreadsheet are added in the same column order; "MVR" and thousands commas are accepted. Totals (technical + financial) and ranks are worked out on save, and new bidders are added to Vendors.
- **Bids from an Excel file.** In *Add several bids*, **Upload Excel file…** reads the bidders from a sheet, finding the columns by their headings in English or Dhivehi. One or two heading rows and merged headings are handled. It reads your Bid Evaluation Form: ނަން → bidder, ހުށައެޅި އަގު → bid amount, މުއްދަތު → days, ތަޖުރިބާ → experience, މުޅި ޖުމްލަ → total score. Points columns (ލިބުނު ޕޮއިންޓް) are skipped. Rows marked ޑިސްކޮލިފައި / disqualified are added as not responsive; total and signature rows are ignored. When several sheets match, you choose one. The rows appear in the table to check before *Save bids*.
- **Bids Excel template.** *Add several bids → Download Excel template* gives `Bids_<project>.xlsx`:
  - a title with the project number, name and Iulaan number;
  - green headings: Bidder name, Bid amount (MVR), Duration (days), Bid validity, Experience, Technical score, Financial score, Total score, Responsive (Yes/No), All documents (Yes/No), Remarks;
  - Yes/No drop-downs, the heading row frozen, and landscape A4 printing;
  - the project's existing bids already filled in, or 10 empty rows.

  Fill it in and use *Upload Excel file…*; the Responsive, All documents and Remarks columns are read too.

## Evaluation criteria

Summary → **Evaluation criteria** → *Set criteria*. Tick the criteria used for the project and give each a percentage; together they must make 100%.

**Quick sets:** Price 75 · Duration 15 · Experience 10 (2 marks per document), Price 80 · Duration 20, Technical 70 · Financial 30, Price 100. The last criteria used become the starting point for the next project.

**How points are worked out** (for responsive bids only):

| Criterion | Points |
|---|---|
| Price, Duration | The lowest gets full marks; others get lowest ÷ theirs × weight. |
| Experience | Marks per similar-work document (e.g. 2 each), up to its weight. |
| Technical, Financial, Other | Points typed for each bidder, up to the weight. Other criteria get their own box in *Edit bid*. |

**Where the points appear:**
- *Bids received* shows each criterion's points, with the price, days or document count underneath, and the total.
- Bids are ranked by total.
- **Evaluation sheet (Excel)** gives `Evaluation_<project>.xlsx`. It is a right-to-left sheet with Dhivehi headings: name, then for each criterion the value and the points, then total, rank and remarks. Not-responsive bids are marked ޑިސްކޮލިފައި. It ends with the date and the Evaluation Committee's signature block.

**Template fields:**
- Inside `{#bidders}`: `{price_points}`, `{duration_points}`, `{experience_points}`, `{technical_points}`, `{financial_points}`.
- Elsewhere: `{criteria_text_dv}`, `{criteria_text}`, and the list `{#criteria}{label_dv} {weight}%{/criteria}`.
- **Evaluation sheet designs.** The sheet now follows the council's Bid Evaluation Form:
  - columns read from right to left: #, name, then for each criterion the value and ލިބުނު ޕޮއިންޓް, then މުޅި ޖުމްލަ;
  - two heading rows and Faruma font;
  - live formulas: `MIN(range)/value*weight` for price and duration, `MIN(docs*marks,weight)` for experience, `SUM` for the total, and `RANK` in the new designs;
  - the date and the Evaluation Committee's signature block (ސޮއި / ނަން / މަޤާމް / ތާރީޚް), printing on landscape A4.

  Choose the layout next to the button:
  - **Original (council form)**: your form's layout. It now includes the State Emblem in the header, as on the form.
  - **Original — polished**: the form lightly refined:
    - the same layout, wording, Faruma font and black text, with the State Emblem centred and a thin rule under the header;
    - grey-blue heading rows, a firm frame around the table, and the total column in bold on light grey;
    - consistent number formats and row heights, and the disqualified row in red;
    - a small "how points are worked out" line, the date centred, and signature blocks with dotted signing lines.
  - **Original — restyled**: the same columns, order and formulas as the form, with:
    - a deep-teal title band (Bismillah, council name, committee) above a gold line;
    - the project name large, with the Iulaan number;
    - coloured criterion tags over each criterion's columns, and heading groups in each criterion's colour;
    - alternating rows, coloured points, and the top bidder marked ★ with a gold total;
    - the disqualified row in red;
    - a "how points are worked out" line, the date, and signature cards with a dashed signing line.
  - Three more looks of the same form:
    - **Original — royal (navy & gold)**:
      - a split header, with the council on the right and a navy "ބިޑް އިވެލުއޭޝަން ޝީޓް" box with the date on the left;
      - gold and navy lines, gold criterion captions, cream sub-headings and a framed table;
      - the winner marked ◆ with a navy and gold total;
      - centred signature lines with the name and designation below.
    - **Original — minimal**:
      - white, with fine rules and the council name large;
      - big light-grey weights (75%, 15%, 10%) over the criteria;
      - headings ruled underneath and the winner's total in black;
      - signature lines above each name.
    - **Original — ocean**:
      - layered blue and aqua bands, with the project name in a framed light-blue panel;
      - blue and aqua criterion colours and a framed table;
      - an aqua winner row and result bar;
      - framed signature boxes.
  - Bid-evaluation layouts:
    - **Evaluation report**:
      - a stage tracker: bid opening, compliance check, scoring and recommendation (✓), then the Bid Committee (⏳);
      - key figures: bids received, responsive bids, estimate and lowest bid;
      - 1 Compliance check: each bid with ✓ or ✗ and the reason;
      - 2 Scoring: with rank and a % against the estimate;
      - 3 The committee's recommendation: winner, amount and the amount in Dhivehi words;
      - 4 A signature table: name, designation, signature and date.
    - **Official evaluation form**: an EV-01 form-code box, double rules, grey headings and numbered sections:
      - 1 Bid details;
      - 2 Evaluation criteria (% and method);
      - 3 Points;
      - 4 Rejected bids;
      - 5 Decision;
      - 6 Signatures.
    - **Award recommendation**:
      - the scoring table, with the recommendation and signatures beneath it;
      - a summary panel showing the recommended bidder, total points, bid amount, the difference from the estimate (saving), and the runner-up;
      - a dashed box for the committee stamp.
  - **Formal report**: a header with a document box; an information panel (Iulaan no., dates, number of bids, estimate, criteria); a result banner naming the top bidder with the total; the points table with formulas; the disqualified bidders with reasons; signature boxes for the Evaluation Committee.
  - **Step-by-step calculation**: one section per criterion showing the working for each bidder (e.g. 924,000 ÷ 966,600 × 75 = 71.69; 3 × 2 = 6), then a summary table that adds the points and ranks the bidders.
  - **Comparison matrix**: bidders across the top and criteria down the side, with a value row and a points row for each criterion; the total, the rank, a points bar, remarks and a result line.

  The new layouts are right-to-left sheets; the formal report and the matrix print on one landscape page.
  The choice is remembered.
- **Criteria first.** Bids can only be added after the project's evaluation criteria are set. Until then, Bids received shows a notice with *Set criteria*, and *Add bid*, *Add several bids* and the Excel template open the criteria form first.
- **Bid columns follow the criteria.**
  - Always shown: bidder, bid amount and validity.
  - Shown only when a criterion uses them: duration, experience (documents), technical points, financial points, and each "Other" criterion's points.
  - Total score and rank are not asked; they are worked out from the criteria.
  - This applies to *Add bid*, the *Add several bids* table, the paste order and the Excel template.
  - Example: Price · Duration · Experience gives Bidder, Bid amount, Days, Validity and Experience (docs).
- **Bids table (add / update).** *Add several bids* (or *Bids table* once bids exist) opens a full-screen table listing the existing bids, which can be changed, plus empty rows for new ones.
  - **Document columns:** one tick-box column per document. Click a heading to rename it (e.g. in Dhivehi), ✕ removes the column and *+ Document* adds one. The list is kept per project and existing ticks follow a renamed heading.
  - **Tick / untick all:** a box under each heading (and under *Responsive*) ticks or unticks the whole column.
  - **Update, not duplicate:** importing an Excel file or pasting rows updates a bidder already in the table (matched by name) instead of adding them twice; the message says how many were added and updated. A row removed with ✕ is removed when saved.
  - **Excel template:** has one Yes/No column per document, using the project's names, and is read back the same way.
  - **Checklist PDF** (in the table and on Bids received): opens a printable landscape checklist with the council header, project and Iulaan number. It shows each bidder's amount, ✓ / ✗ for every document, the count (e.g. 7 / 9), responsive or not and remarks, with the Evaluation Committee's names to sign. Choose "Save as PDF" in the print window.
- **Compulsory documents.** Each document column in the bids table has a *Compulsory* tick (shown as ★ with a red heading), saved per project.
  - **Automatic Responsive:** a bid is ticked Responsive only when all compulsory documents are ticked. It updates as documents are ticked, as columns are made compulsory or not, and after an import. Rows that are not responsive are shaded.
  - **By hand:** Responsive can still be unticked for another reason (e.g. a late bid; type the reason in Remarks); that choice is kept. A bid imported as disqualified stays not responsive.
  - **Elsewhere:** the single *Add bid* form marks compulsory documents with ★ and switches Responsive as they are ticked. The checklist PDF marks compulsory headings with ★ in a darker colour and explains it in the legend.
- **Document columns come from the Excel template.**
  - The headings in the bids table are plain names: no rename, tick-all, ✕ or + Document. Only the *Compulsory* tick stays.
  - To change the documents, download the template, rename, add or remove document headings (any Yes/No column after *Responsive*), and upload it. Those headings become the project's document columns.
  - A heading ending in `*` is compulsory, and the downloaded template already marks compulsory documents with `*`.
  - A file without Yes/No document columns (e.g. the Bid Evaluation Form) keeps the current list.
- **Compulsory documents are set in the template only.** The bids table no longer has a *Compulsory* tick. A heading ending in `*` in the uploaded Excel template makes that document compulsory, shown with ★ and a red top line, and Responsive follows those documents.
- **Tick values in Excel.** Document and Responsive cells can be Yes / No, TRUE / FALSE (including Excel's tick-box cells), Y / N or ✓ / ✗. Empty, No, FALSE or ✗ means not submitted.
- **No bid validity column.** Validity was removed from the bids table, the Add bid form, the Excel template and the Bids received list, so only the scored duration (މުއްދަތު (ދުވަސް)) is asked. Validity already saved on older bids is kept.
- **Points for not-responsive bids.** *Show points for not-responsive bids* (on by default, per project) shows each not-responsive bidder's points and total in grey italics with "not ranked". The points are worked out as if that bid were responsive (compared with the lowest responsive value or its own, so never above the weight). These bids get no rank and no Award button.
- **Compulsory from the template, exactly.** A `*` (or ★) anywhere in a document heading makes it compulsory, even in headings on two lines. A heading without `*` is not compulsory, even if it was before. Line breaks in headings are joined into one name.
- **Bid evaluation tab.** Evaluation criteria and Bids received moved from Summary to their own tab, *Bid evaluation* (ބިޑް ވަޒަންކުރުން), second in the *Project work* row with the number of bids. Summary shows the project's details only.
- **Filled from the evaluation.** The project's Contractor / supplier, Contract value and Duration (days) are filled automatically from the awarded bid, or from the highest scorer (rank 1) when none is awarded yet, and the due date is worked out again. They update whenever bids are saved or the ranking changes. After the first fill, a value changed by hand in Edit project is kept. Bids received shows a green line saying where the values came from, and the project's activity records each change.
- **Evaluation sheet as an Excel template.** The council's evaluation sheet has placeholders for the EV-FORM template:
  - project name, Iulaan number and criteria weights (`{price_weight}`, `{duration_weight}`, `{experience_weight}`);
  - one row per responsive bidder (`{#responsive_bidders}` with `{bid_amount}`, `{price_points}`, `{duration_offered}`, `{duration_points}`, `{experience}`, `{experience_points}`, `{total_score}`);
  - one row per rejected bidder (ޑިސްކޮލިފައި ކުރެވިފައި), numbered on with `{row_no}`;
  - the evaluation date and the three Evaluation Committee members.

  Points come from the project's evaluation criteria. The sheet has no fixed print area, so it prints in full however many bidders there are.

## Over budget and re-advertising (re-Iulaan)

- **Over-budget warning.** On the Bid evaluation tab, a red card appears when every responsive bid is above the project's estimate. It shows the estimate, the lowest responsive bid and the % / amount over. When only some bids are over, an amber card says how many.
- **Bid Committee decision.** Marking the project *Re-tender* in a Bid Committee meeting (with the reason as the decision note) shows a banner on the Bid evaluation tab, giving the meeting no., date and reason, with *Start new round*. *Re-advertise (new round)* on the warning card does the same without a meeting.
- **New round.** The form asks for the reason (Dhivehi), the decision reference and date, the new Iulaan number and date, the new bid opening date, and the estimate (it can be revised). It also asks whether to keep the criteria and the document columns.
  - **Kept as history:** the finished round, with its Iulaan, bid opening, estimate, bids (with points and ranks), criteria, documents, meetings and decision.
  - **Emptied:** the bids table.
  - **Cleared:** the award and evaluation fields, and the auto-filled contractor, contract value and duration.
  - **Status:** the project goes back to *Iulaan*, and its header shows "Round 2".
- **Previous rounds.** A card on the Bid evaluation tab lists each earlier round (Iulaan no. and date, bid opening, bids / responsive, lowest bid, estimate, decision), with *View bids*.
- **Template fields:** `{round_no}`, `{#is_retender}…{/is_retender}`, `{previous_iulaan_no}`, `{previous_iulaan_date_dv}`, `{previous_lowest_bid}`, `{retender_reason_dv}`, `{retender_decision_ref}`.

### Viewing an earlier round (1st bids)

When a project has been re-advertised, the **Bid evaluation** tab shows round buttons at the top:
`Round 1 · (Iulaan no.)` … `Round N (current)`. Choosing an earlier round shows it **read-only**,
exactly as it stood when the round was closed:

- Iulaan number and date, bid opening, estimate, meetings, and the Bid Committee's decision;
- its evaluation criteria and the Bids received table (points, ranks, documents, responsive);
- the over-budget comparison against that round's estimate;
- **Evaluation sheet (Excel)** and **Checklist PDF** for that round.

Nothing can be edited there; click **Round N (current)** to go back.

### Re-advertised projects in the lists

A project advertised more than once carries a **2nd Iulaan** (3rd, 4th…) tag in the All projects
table, cards and Monthly view, on the project header, and on its line in the procurement plan.
The tag's tooltip lists every Iulaan number. The status filter has **Iulaan more than once (2nd, 3rd…)** to list only these.

### Reasons for re-advertising

Re-advertising is possible from the Iulaan until the award, not only when bids are over the estimate.
The Bid evaluation tab shows **Re-advertise (round N)…** and, when the bids point to it, the likely
reason: **No bids received** (bid opening passed, no bids entered), **All bidders disqualified**
(every bid not responsive), **All bids above the estimate**, or **Only one bid received**.

The form has a reason list (also *Specification or scope change* and *Other*); picking one fills the
Dhivehi wording, which can be edited. A Bid Committee decision is not required: the decision / memo
reference is optional. A Re-tender item
in a Bid Committee meeting has the same reason list, and its reason is carried into the form.
The reason is kept with the round (Previous rounds, the read-only round view, the 2nd Iulaan tag's
tooltip) and is available to templates as `{retender_reason}` / `{retender_reason_dv}`.

### Retention period

The retention period is always **6 months from the work completion date** (calendar months; 31 Aug →
28 Feb). It is set automatically when the work is marked completed, and the Edit box shows it read-only
(e.g. `181 days · 31.08.2026 → 28.02.2027`). Existing projects are recalculated on load. Templates:
`{retention_period_days}`, `{retention_period}` ("6 months"), `{retention_period_dv}` ("6 މަސް").

### Retention only above 500,000 MVR

Retention is held only when the contract (award) value is **above 500,000 MVR**. For 500,000 MVR or
below, the Retention % is ignored: no retention amount, no retention deducted in payments, and the
project goes straight to *Completed* (not *In retention*). The Retention tab says
"Not held — contract is 500,000 MVR or below". Templates: `{retention_applies}` (true/false);
`{retention_percent}` and `{retention_amount}` are empty when retention is not held.

### Fields filled from rounds and meetings

These PR-03 / PR-12 placeholders are no longer typed on the project (removed from Other template fields):

- `{iulaan_count}` — 01, 02, 03… (the current Iulaan round)
- `{prev_meeting_no}`, `{prev_meeting_date}`, `{prev_decision_dv}` — the previous round's decision
  reference, date and Dhivehi reason; `-` when it is the first Iulaan
- `{agenda_no}` — the project's number on its Bid Committee meeting agenda (in meeting documents, the
  item's number)

Criteria fields (`{price_weight}`, `{duration_weight}`, … and `*_points`) also come from the project's
evaluation criteria and are not listed there.

### Document sets (Type 01)

A template can belong to a **document set** (Templates › Edit › Document set). When a meeting matches a set,
its Documents box ticks exactly that set's templates, taking them from any group (e.g. the evaluation form).

- **Type 01 — one project, award:** a Bid Committee meeting with one agenda item, an award.
  Set: Bid Committee invitation, Bid Evaluation Form (both sheets), PR-05 award sheet, PR-07 Yaumiyya,
  PR-12 award data sheet.

Fields added for these forms: `{invite_date}` (+ `_dv_dmy`, `_hijri`: today, or the day before the meeting when
made later), `{#bidders_received}` (bids in the order received, with `dq`, `dq_text_dv`, `*_ok`,
`bid_amount_or_dq`). Hijri dates are written as on council forms (`06 ރަބީޢުލްއައްވަލް 1448`), and
`{budget_after_award}` is `-` when the award is above the budget.

### Office settings

Templates › **Office settings**: office name (full, short, very short, English), island, country, default meeting
place, default member office, head of office and title, phone / e-mail / website, footer line and an optional
letterhead image. The built-in evaluation sheets, page labels and defaults read from here instead of fixed
Milandhoo text, so another office only changes these settings. Template fields: `{office_name_dv}`, `{office_dv}`,
`{office_short_dv}`, `{office_name_en}`, `{office_island_dv}`, `{office_country_dv}`, `{office_place_dv}`,
`{office_head_name}`, `{office_head_title_dv}`, `{office_phone}`, `{office_email}`, `{office_web}`, `{office_footer_dv}`.

### Documents written in the portal

Templates › **New document (write in portal)** opens a full-screen editor: blocks on the left, a live preview filled
with a real project (and its meeting) on the right.

- Blocks: Paragraph (alignment, bold, underline, size, space after), Label – value rows, Table (fixed rows, or one row
  per committee member / bid / project / criterion; columns right to left; columns with the same group heading share a
  heading cell), Signatures (side by side), Space, Page break. Blocks can be moved, copied and deleted.
- **Insert field** picks fields from the list (with the sample value), including the row fields of a repeating table;
  unknown fields are listed in red. The Thaana keyboard works in every box.
- Letterhead (the uploaded image, or the State emblem with the office name) and optional page numbers.
- **Print / PDF** opens a print view (Save as PDF in the browser).
- Saving builds a real Word file with placeholders and stores it as the template's next version, so packs, document
  sets (Type 01…), meeting documents, leave marking, previews and versions work as for uploaded templates.
  **Edit document** on the Templates page reopens it.
- Starters: *Bid Committee invitation (one project, as Type 01)* and a *Simple letter*.

### One Yaumiyya for any agenda (award, extension, variation…)

- **Several agenda items per project** at one meeting (e.g. a time extension and two variations): in the meeting
  box, **+ Another item for this project**; **Remove item** removes one.
- **Agenda wording** (Committee meetings page): the four texts of each kind of item — agenda item, papers submitted,
  discussed, decision — for Award, Time extension, Variation, Re-tender, Cancellation, Other and Evaluation. The
  defaults are the council's wording from its Yaumiyyas (2026 award wording; variation agenda as
  "މި އިދާރާއިން އިތުރުކުރަން ބޭނުންވާ މަސައްކަތް … (ވޭރިއޭޝަން 01)").
- In the meeting box each item has **Wording in the Yaumiyya**: the standard texts already filled in; any text can be
  changed for that meeting (usually the decision of a variation). **Use the standard wording** undoes it.
- Automatic: variation number per project (01, 02…, counting earlier meetings), days with Dhivehi words
  ("8 (އަށެއް)"), meeting number padded ("02"), secretary (Office settings, changeable per meeting).
- Project-name forms for sentences, from the base name (… ކުރުން / … ދިނުން): `{project_work_dv}`,
  `{project_work_with_dv}`, `{project_work_to_dv}`, `{project_doer_dv}`, `{project_gen_dv}`.
- `{#projects}` now gives **one row per agenda item** with `agenda_text_dv`, `agenda_docs_dv`, `discussion_dv`,
  `decision_dv`, `item_days`, `item_days_words_dv`, `variation_no` (also `{#agenda_items}`, `{item_count}`).
- Template *PR-07 – Yaumiyya (any agenda)* made from the council's Yaumiyya: the agenda table and the
  discussion/decision block repeat per item. Recreating the council's Yaumiyya 02 (extension + 2 variations)
  gives the same text word for word.

### Live display (bid opening on a TV)

Sidebar › **Live display** lists projects at Iulaan or with bids. **Open live console** opens `live-bid.html` with the
project's bidders (price, days, documents), evaluation criteria, Iulaan number, bid opening date and the office name.
In the console: tick submitted parties and correct figures, choose what the TV shows (Home, Registered,
Evaluation, Award; optional auto-rotate), and **Announce award**. **TV window** opens the TV screen in its own window
to drag onto the TV (or **TV full screen**); the screen follows the console live in the same browser.
**Open with sample data** shows the original sample tender. The link is hidden in the phone bottom bar.

## Add to plan from the project page
A project that is not linked to a procurement plan item shows a **+ Add to plan** button next to its "Not in plan" chip. It opens the same form as the plan page's "Projects started that are not in the plan" list: enter a reason and the project becomes a plan item marked "Added later", counted under "Added during the year" for the year of its Iulaan date.

## Plan status tiles filter the plan table
On the procurement plan page, click **In plan**, **Added during the year** or **Cancelled** to show only those items in the table. Click **Projects not in plan** to open its list. Click the same tile again, or **✕ Show all**, to clear the filter.

## Registered businesses (Bid evaluation tab)
Each project keeps the list of businesses that registered for its Iulaan.
- **+ Add in bulk**: upload the registration list from Excel or paste the names one per line (no pick list). Set the registration date and time.
- **Upload Excel file…** (inside Add in bulk): reads the column headed Business name / Name / ނަން, and Registration date if present. The names go in the box to check before adding; repeats, already-registered names and Total rows are skipped. **Download Excel template** gives a blank sheet (#, Business name, Registration date, Phone, Remarks).
- **+ Add one**: add a single business by hand. ✕ on a chip removes it.
- The bids table opens with every registered business already listed. Type the bid details for those that submitted; rows left empty are saved as "not submitted". "+ Add row" still adds a bidder by hand, and a bidder typed by hand is added to the registered list.
- Chips turn green with ✓ once a bid is entered. The live display gets registered businesses that did not bid as not submitted.
- Template fields: `registered_count`, `not_submitted_count`, loop `{#registered}` ({no}, {name}, {name_dv}, {registered_date}, {submitted_text_dv}). `interest_count` takes the registered count when it is not typed.
- Card layout: before the bid opening (no bids entered) one list of everyone registered, with the bid opening date and time — bids are only opened at the meeting, so there is no "not submitted yet". Once bids are entered: a progress bar "N of M registered businesses submitted a bid at the opening" and two lists, **✓ Submitted a bid** and **Did not submit** — with number, name and registration date; ✕ (on hover) removes. **⤓ Excel** downloads the list with a Bid submitted column.
- Registration **time** is kept with the date (shown as "05.11.2026 · 10:15 AM"). Add one / Add in bulk have a time picker (default: now); the Excel template and export have one **Registration date & time** column (e.g. 11/4/2026, 5:45 AM). The upload reads that column whether it is text or an Excel date, month/day or day/month (worked out from the values; day/month when unclear), and still reads a separate time column if a sheet has one. Click a date/time in the lists to change it; template field `{registered_time}` in the `{#registered}` loop.

## Bids received: two steps (design B)
- **① Opening**: a short table — registered businesses listed, **Yes / No** for bid submitted (typing any value sets Yes), amount, days and the other criteria values. Rows marked No are dimmed and not saved as bids. + Add row for a bidder not on the list.
- **② Documents check**: documents down the side, only the bidders who submitted across. "All ✓" per bidder; a missing compulsory (★) document is shaded red; the **Result** row shows Responsive / Not responsive (follows the compulsory documents; untick by hand for other reasons).
- Excel upload, paste and the Excel template work as before.

## Live display: evaluation table and saving bids back
- Live display → **Bidders** tab → **⊞ Evaluation table — quick entry**: one wide table (party, Submitted, price, days, docs, points per criterion, total, rank). Typing a value ticks Submitted; Enter moves down the column; points and ranks update live and on the TV. Esc or Close returns to the console.
- **⇪ Save bids to portal** (in the Bidders tab and the table) hands the bids back to the project the display was opened from.
- In the portal, the project's **Bid evaluation** tab shows a gold "Bids from the live display" card → **Import from live display** opens Bids received with the submitted bids filled in (Yes) and the others marked No. Tick the documents in step ② and Save bids. The bids table also has a **⇩ Import from live display** button.
- **Disqualify** (live display evaluation table): tick **DQ** on a bid and pick or type the reason (Bid security not submitted, Required documents missing, Late submission …). A disqualified bid gets no points and no rank — the others re-rank at once. On the TV it shows greyed below the ranking, name struck through, with a red "ޑިސްކޮލިފައި" tag and the reason. Save bids to portal sends it as Not responsive with the reason in Remarks; a project's not-responsive bids open on the live display as DQ.

## Re-advertise with a scope change
Example: bids for "Supply & Installation of CCTV system" came in above the estimate; the office re-advertises as "Supply of CCTV system". It stays the **same project** (same number and plan line) with a new round:
- Bid evaluation → **Re-advertise (round 2)** → reason (e.g. All bids above the estimate) → tick **Scope changed for the new round** → new name (Dhivehi / English), type, and **What changed** (Dhivehi). Choosing the reason "Specification or scope change" ticks it automatically. Enter the new estimate, Iulaan number and dates as usual.
- The project takes the new name and type from round 2. Round 1 keeps its old name, estimate and bids under **Previous rounds**, which shows "Scope changed: old → new" with the note; viewing round 1 shows the old name.
- Template fields: `{scope_changed}` (true/false, for `{#scope_changed}…{/scope_changed}`), `{scope_change_dv}`, `{prev_project_name_dv}`, `{prev_project_name_en}`, `{prev_estimate}` — alongside `{iulaan_count}`, `{retender_reason_dv}` and `{previous_iulaan_no}`.
- Make a new project only when it becomes a different procurement (split into lots, different plan item or funding): cancel the original and link the new one with "Replaces".
- **Custom checklist (step ② Documents check)**: every item is editable — type in Dhivehi (Thaana keyboard button) or English, **★** makes it compulsory, **✕** removes it, and the dashed row at the bottom adds a new item (Enter). The list is saved with the project when you Save bids, and goes into the Excel template / upload and the Checklist PDF. **Checklist:** bar → **Save as checklist…** keeps a named list (e.g. "Works — Bid Committee"); **Load a checklist…** puts a saved list (or the Standard list) on any project — ticks for items with the same name are kept.
- **Standard checklist = Jadhuvalu 1** (the bidder's documents list, in Dhivehi, 15 items). Compulsory ★ (missing → not responsive / disqualified): bid form (Jadhuvalu 2), business registration copy, price form / quotation (Jadhuvalu 7), bidder profile (Jadhuvalu 3), power of attorney, specification, ID card copy of the signatory. Optional: GST certificate (if registered), the clause 6.1 document (if required), letter for someone submitting on the owner's behalf, experience letters + Jadhuvalu 4 (marks), and the presentation items (in list order, page numbers, pages signed, bound / sealed). The tax clearance report (before the agreement) is not part of the bid check. New projects start with this list; projects with their own list keep it; **Load a checklist…** offers "Standard — Jadhuvalu 1" and the old "Short English list".
- **Clearing bids**: ② Documents check → **Clear all ticks**; ① Opening → **Clear all bids** (bid details emptied, registered businesses set to No, hand-added rows removed — nothing is saved until Save bids, Cancel undoes it); Bid evaluation tab → **Clear bids** (removes the saved bids of the current round after confirmation; registered businesses, criteria and checklist stay; an award filled from those bids is cleared too). Earlier rounds are never touched.
- **Select compulsory ★** row (replaces "Tick all"): a **★ 7** button under each bidder ticks only the compulsory items (the red-highlighted ones); it turns green **✓ ★ 7** when they are all ticked, and a second click unticks them. Optional items are ticked one by one.
- Live display evaluation table: **right to left** (# and party on the right, Disqualify on the left), compact columns, and **automatic saving to the portal** — every change (submitted, price, days, docs, DQ) is saved half a second after typing; the header shows "✓ Saved to portal 12:34". The portal's Bid evaluation tab then shows the "Bids from the live display" card to import. (With the sample data nothing is saved.) The Save bids to portal button still works.
- **Four headings in the checklist** (as in Jadhuvalu 1), each with its own colour band and numbered badge: **1 red** — missing → disqualified (items 1–10); **2 amber** — missing → no marks (item 11); **3 blue** — not as instructed → bid may be cancelled (items 12–15); **4 purple** — before signing the agreement (tax clearance report). Each heading has its own "+ add an item" row (items added under heading 1 start as compulsory); the small selector beside an item (on hover) moves it to another heading. Headings are saved with the project and in saved checklists.
- **Documents check layout (design B for all bidders)**: every item has, for each bidder, two buttons **✓ ހުށަހަޅާފައި** (green) / **✗ ނެތް** (red) — one click answers it. Headings are white with a numbered colour badge and coloured Dhivehi title; item rows are lightly striped with a thin colour mark. Select compulsory ★, Clear all ticks, the Result row, custom items and saved checklists work as before.
- **Checklist is read-only in the bids table** — no typing or removing there. The Checklist bar shows "16 items · 7 compulsory ★" with **✎ Edit checklist…**, which opens the editor: **Saved checklists** on the right (Standard — Jadhuvalu 1, Short English list, and your own — **Use** loads one, **✕** deletes your own), and this project's checklist on the left under the four headings (rename, ★ compulsory, move to another heading, ↑ reorder, ✕ remove, add per heading). **Save as checklist** keeps it under a name; **Apply to this project** puts it on the project (kept with Save bids).
- Bids received dialog tidied: no help text, no outer scrollbar (only the table scrolls, so it gets the full height), and the buttons sit in the Cancel / Save bids row — **+ Add row** and **More ▾** (Import from live display, + Registered businesses, Clear all bids, Upload Excel file…, Download Excel template, Checklist PDF, Paste from Excel… — which opens a small paste box).
- **Bidder names are read-only in ① Opening** (like the documents check): they come from the registered businesses, the live display, a paste or an Excel upload. **+ Add bidder** (Save row) asks for the name of a business that is not on the list; its row is set to Yes and the cursor goes to the amount. It joins the registered businesses when you save. No empty rows are shown.
- **Bids received is now one box** (no ① / ② tabs): bidder names across the top; then the opening details as rows — **Submitted (Yes / No)**, **bid amount**, **days**, **experience** (and any other criteria values); then **Document / checklist item · ★ Select compulsory**; the checklist under the four headings; and **Result** at the bottom. A bidder marked No is greyed out and shows "No bid"; typing an amount sets Yes. Bidders added with + Add bidder get a column with ✕.
- **👁 View evaluation** (Evaluation criteria card, next to the Excel sheet): shows the evaluation on screen without downloading — council form layout, right to left: #, bidder, value and points for each criterion, total and rank; rank 1 highlighted, not-responsive bids last in red marked ޑިސްކޮލިފައި with the reason. **Print** opens it as an A4 landscape page.
- **Edit bid → Documents submitted** (design A): a summary bar ("8 of 16 ticked", "★ 7 / 7 compulsory ✓", Responsive / Not responsive, ★ Select compulsory), then the four coloured headings with a count each and ✓ ހުށަހަޅާފައި / ✗ ނެތް per item. Responsive follows the compulsory items as before.
- **👁 View evaluation** is also in the Bids received box (next to + Add bidder): it shows the evaluation of what is typed in the box right now — before saving — with points, totals, ranks and not-responsive bids, and can be printed. Nothing is saved by viewing.
- Live display → TV control: each screen button (Home · Registered · Evaluation · Award) has a small icon in its top-right corner — **↻** = in the auto-rotation, click it to make it **⏸** (left out; the button gets a dashed border), e.g. to keep the awarded bidder off the rotating TV. Award joins only once announced. Clicking a screen still shows it straight away.
- **Registered businesses belong to their Iulaan.** Re-advertising (round 2) keeps round 1's registered businesses with round 1 (shown when you view Round 1, read-only) and starts the new Iulaan with an empty list. Projects re-advertised before this change are sorted out automatically: businesses registered on or before the re-advertisement date move into the earlier round.
- **✎ Checklist (16 · 7 ★)** on the Bid evaluation tab (Bids received card) opens the checklist editor directly — saved checklists, the four headings, ★, move, reorder, add/remove — and saves to the project at once. A bid that now misses a compulsory item becomes Not responsive (ranks update); bids marked not responsive by hand stay so.
- **Correcting an earlier round**: Bid evaluation → round buttons → **Round 1** → **✎ Correct ticks (Round 1)** opens that round's bids in the Bids received box (title "Correct Round 1 (Iulaan …)"): tick or untick documents, Select compulsory, fix amounts, Edit checklist. Save bids writes the changes back into that round only — the current Iulaan is not touched; ranks and the round's evaluation sheet / view update.
- The duration and experience boxes show their unit inside the box: **ދުވަސް** and **ލިޔުން**; the amount box stays plain. (Also fixed: typing an amount for a bidder still marked No no longer adds an extra ".00".)
- Bids received box: Excel-like keyboard movement — Enter/↓ next box down (amount → days → experience → next bidder), ↑/Shift+Enter up, ←/→ between bidders; focused box selects its value.
- Bids received box: the table now scrolls left/right (and up/down) so the box you move to is never hidden under the fixed label column or headings.
- Committees: editing a standing committee member offers to apply the change to every project listing that member (projects keep their own copy). Project Summary › Committees card now has ✎ edit / ✕ remove per member, + Add member and Reset to standing committee.
- Committees card: per-member buttons removed; one ✎ Edit button per committee opens a box to edit / reorder / remove members, add, or reset to the standing committee.
- Project Summary: purchase case link option removed (the Purchase cases list shows only when cases are already linked).
- Sign-in: the "Data already in the cloud" question now appears only when this browser has edits a person made that never reached the cloud; otherwise the cloud data loads straight away.
- Information session: tick "Information session held" on the Registered businesses card, then mark each business Attended. The live TV home screen shows an "Attended info session" box under Registered (hidden when no session).
- Registered businesses: "✓ Tick all attended" / "Untick all" button when an information session is held.
- Information session: "Compulsory to bid" option. When ticked, businesses that did not attend are crossed out in the Registered list and left out of the Bids received box.
- Registered businesses: information session settings moved into one "Info session" button with a small menu (switches for Information session held / Compulsory to bid, and Tick all attended).
- Live TV Registered slide: when an information session is held, shows Registered ‹ Attended ‹ Submitted boxes and two lists (Attended / Not eligible, or Did not attend when not compulsory); English subtitle hidden.
- Live display stays in sync: saving bids / registered / criteria in the portal updates an open live console and TV window straight away (same browser).
- Live import card: hidden when the live display holds the same submitted bids as the portal; Dismiss button hides it until the live display saves new bids.
- Live console → portal: bids changed on the live console are written straight into the project (no import card / import button). The console opens on the Bidders tab when opened from a project.
- Checklist PDF redesigned (design 2): one navy accent, documents in the 4 groups down the side, bidders across with amount, totals / compulsory / result rows, signatures. Portrait up to 5 bidders, landscape above (10 bidders per page).
- Checklist PDF: council footer on every page (page N of M, teal rule, social / phone / e-mail / website from Office settings); laid out on fixed A4 pages with zero print margins so the browser's date/time and link are not printed. Office settings gained a Social media name field; phone / e-mail / website default to the council's.
- Completion report (PDF): Completion tab › "Completion report (PDF)" makes the work completion report in the checklist style — council letterhead on page 1, project details, timeline and time bar, inspection, payment summary, time & retention, items supplied, snag list, council statement, inspection team and contractor signatures, QR code, photos with captions and dates. Lists what is still needed first. "Photos for the report" picks photos and captions; "Items supplied" lists items. Shared PDF toolkit (05-pdfkit.js) now used by the checklist too.
- Completion tab: "↶ Undo completion" puts a project marked completed by mistake back to Ongoing (completion date and retention period cleared, logged in Activity).
- PDF view: the completion report (👁 View report) and the Checklist PDF open in a preview window first, pages scaled to fit, with "Print / Save as PDF". Completion tab: 📷 Add photos uploads photos of the finished work straight from the report box.
- Completion letter (PDF): Completion tab › Completion letter box — 👁 View letter / 📄 PDF in the same style (letterhead, letter number from the Letters series, details, how the work was completed, Hijri and Gregorian date, signature of the head of office). ✎ Number, date & signature sets them; the completion report shows the letter number.
- File names: generated Word/Excel documents use readable names ("PR-05 - Award sheet or decision - Agenda 1.docx", "Invitation to Bid Committee member - <name>.docx", "(v2)" for later versions) instead of MC-PRJ_..._v1; evaluation sheets download as "Bid Evaluation & Data Sheet", "Bid Evaluation Form", "BID EVALUATION REPORT", "PR-12 Award Data Sheet", etc.
- Bid Committee invitation (PDF): Committee meetings › ✉ Invitation — council layout (one letter to all members, attendance table), standard wording editable per meeting, preview and Save as PDF.
- Yaumiyya (PDF): Committee meetings › 📝 Yaumiyya — council PR-07 layout (title with year and meeting number, place/dates/times, members present and absent, chair and secretary, agenda, discussion and decision per item from the meeting box wording, signatures).
- PR-05 Award sheet (PDF): Committee meetings › 🏆 PR-05 — council PR-05 layout, one page per award item (details, budget, winner, price, duration, decision, declaration with pass/fail signatures, chair and secretary).
- PR-12 Award Data Sheet (PDF): Committee meetings › 📊 PR-12 — council layout (landscape, green title bar, one row per award item).
- Bid Evaluation Report (PDF): Bid evaluation tab › 📄 Evaluation report — council layout; introduction, findings (disqualified bids with reasons, highest points) and decision written from the bids, editable per project; Evaluation Committee signatures.
- Bid Evaluation Form (PDF): Bid evaluation tab › 📋 Evaluation form — council sheet layout (landscape, values and points per criterion, winner shaded, disqualified marked, committee signature blocks).
- PR-02 Declarations (PDF): Bid evaluation tab › ✍ PR-02 declarations — council form, one page per Evaluation Committee member present (project, number, Iulaan, standard declaration, name, ID card, office, post, date).
- PR-03 Project summary sheet (PDF): Committee meetings › 📑 PR-03 — council form, one per award item (meeting, agenda, project, budget by year, Iulaan and bids, earlier decision, recommendation of award, declaration, prepared/checked/approved).
- Committee meetings: Evaluation Committee meetings show ✍ PR-02, 📋 Evaluation form and 📄 Evaluation report for their projects (project ref added when the meeting has several).
- PR-03 moved to the evaluation side: Committee meetings › Evaluation Committee meeting › 📑 PR-03 (one per project; meeting and agenda numbers from the Bid Committee meeting the project is put on, blank until then).
- Removed old Word/Excel generation for documents now made as portal PDFs: Bid Committee pack and generated-documents list, meeting "Documents" button, Evaluation sheet (Excel); their templates (BC-INV, BC-YAU, EV-YAU-M, PR-02/03/05/12, EV-RPT, EV-FORM, WCL, WCR) hidden from the Templates page. Letters, memos, payment memos, progress / retention reports, project checklist and the PR-09 plan keep their templates.
- Papers in one place: project header "📄 Documents ▾" lists the papers of the stage the project is at (next one highlighted, ready / needs / made), Fill in for missing details, and all ready papers in one PDF; meeting rows have "📦 Prepare papers" (projects → fill missing details → choose papers → one PDF in signing order, each paper keeping its own layout and page numbers, portrait and landscape mixed).
- Meeting members: tick who is at each meeting (e.g. 3 of 4 evaluators); standing committee members marked Default are ticked first in every new meeting. Secretary picked from a dropdown: list of secretaries and a default for each committee in Office settings, "Other…" to type a name.
- Evaluation Committee meetings: 3 members at most (the other boxes grey out once 3 are ticked).
- Meeting rows: one "🔍 Review papers · n/N" button replaces the paper buttons. Review mode shows one paper at a time: the page as it prints, its own details beside it (the page follows each change), missing details filled in place, "Looks good — next" to mark it checked (a later change un-checks it), Print this, and Print all once every paper is checked.
- Fix: meeting row buttons stay inside their row (the buttons cell is a normal table cell again).
- Agenda wording moved from the Committee meetings page to the Templates page (next to Office settings).
- Removed the Documents page (Projects › Workspace); uploaded files stay on each project's Files tab, old links go to the Projects overview.
- Bid Committee meeting papers follow the meeting: award → PR-02, evaluation form, evaluation report, PR-03 per project + one invitation, one Yaumiyya, PR-05 and PR-12 per project; variation / time extension → PR-03, Yaumiyya, PR-05 (decision sheet). Tick boxes in Review papers choose what is in the set ("Use these ticks for all meetings" saves the choice); texts can be typed on the page itself (invitation, Yaumiyya items, PR-05 decision / extra details, PR-03 extra details, evaluation report).
- Review papers redesigned as a document studio: page thumbnails with page counts (left), the page large with zoom and typing on the dashed text (middle), the facts it uses, "In the set" switch, details, Print this and Checked (right); Print all in the header. Pop-ups now open above it. Fixed font rules that were ignored (menu headings, buttons).
- One "+ New meeting" button: a Bid Committee meeting with an award has an Evaluation section (evaluation date + 3 evaluators, defaults ticked) saved on each award project; no separate Evaluation meeting needed (old ones stay in the list).
- Studio: "In set" and "Checked" next to each paper in the left list; the right panel keeps only fields that are not on the page (dates, signers, secretary); texts are typed on the page only (PR-02 post / ID card and the invitation signer added); wider panels.
- Studio: left list shows only the In-set switch beside each paper; Checked is back on the right.
- Meeting box renamed "Meeting" / "New meeting", opens at the same size as the papers studio, with ✎ Meeting / 🔍 Papers tabs in both (Papers saves the meeting first).
- Evaluation report and PR-03 take their date from the evaluation date (no date box).
- Meeting box and papers studio behave as one window: same size, place and backdrop, Meeting / Papers tabs fixed at the top centre, the new box opens before the old one closes, page behind stays locked.
- Committee members have a separate Title (e.g. އަލްފާޟިލް): own column in Templates › Standing committees and a field in member edit; titles typed inside names were split out once (standing, projects, meetings). Only the invitation prints title + name; template fields {member_title_dv}, {member_full_dv}.
- PR-12: every cell centred.
- PR-03 signers (prepared / checked / approved) moved to the meeting box; the papers studio shows no boxes for PR-03.
- Templates › PR-03 signers: one name list and a default for Prepared / Checked / Approved; the meeting box picks them from dropdowns (Other… to type another).
- Meeting box redesigned (design C): date / time / number / place in one strip; agenda as compact rows (project · for · details or what is missing · ⋯ for subject, Yaumiyya wording, another item · ✕) with ＋ Add project; Bid Committee, Evaluation, secretary and PR-03 signers on the right.
- PR-03: 2026 under the budget and 2027 under the estimated cost box; "extra details" typing area fills the whole cell.
- PR-03: even year boxes (2026 / 2027 / 2028 amounts the same width), 2027 box and the estimated cost box above it moved right together; project number kept on one line.
- Templates page renamed "Setup": the Word / Excel template list, Add template, New document and the placeholder notes are removed; it keeps Standing committees, PR-03 signers, Reference numbers, Office settings, Agenda wording and Translations.
- Setup redesigned (design A): settings menu (Committees · Reference numbers · Office details · Agenda wording · Translations) and one panel; Committees has tabs Bid Committee · Evaluation Committee · PR-03 signers, member rows with title, name, designation, role, Default switch, Edit / ↑ / ✕.
- Meeting box: date / time / number / place moved under the Bid Committee heading; the Evaluation section has its own date, start–end and a unique number from the Evaluation Committee series (saved on the meeting and on each award project; shown in the meetings list).
- Bid Committee secretary kept apart from the members: a member with role Secretary is not listed or counted as a member (meeting box, papers, meetings list) and fills the Secretary line instead.
- Setup › Committees: the Secretary shown apart below the members (＋ Add secretary); PR-03 signers kept as people (title, name, designation) with Prepared / Checked / Approved default buttons, Edit, ↑, ✕ and ＋ Add signer.
- Papers studio edits like Word: toolbar (undo / redo, bold, italic, underline, smaller / bigger text, bullet and numbered lists, indent, alignment, clear formatting) on the dashed text; formatting is kept and printed; text can be dragged between dashed areas; text filled in automatically stays locked (clicking it says so).
- Setup › Bid document types (design A): one card per type (Award, Variation, Time extension, Termination, Re-tender, Cancellation, Other) with its papers (always / optional / no), PR-05 title and the details the meeting box asks (required or not); 👁 opens the latest meeting of that type. The papers follow these rules. New Termination type: reason, termination date, notice letter no., penalty; standard Yaumiyya wording (editable under Agenda wording); PR-05 Termination sheet.
- Fix: long evaluation reports no longer leave page 1 blank — each section and each finding is its own row, so the text carries on to the next page (box closed / reopened at the page break, signature heading repeated); empty lines at the start / end of typed text are removed.
- Paste from Word keeps the formatting (bullets / numbering as real lists, bold, underline, colour, size, spacing, alignment). Long text flows like Word: what does not fit stays in its box and continues on the next page line by line (also inside report rows), never running off the page.
- Live display: lists every open project (new ones without a bid opening date first), not only those at Iulaan or with bids.
- Live display: only projects with an Iulaan number are listed (new ones without a bid opening date first).
- Fix: Live display showed "Page not found" when the page was opened or refreshed on it.
- TV Registered screen: party list redesigned as a register sheet (design E) in the teal and gold theme.
- TV Registered list: submitted parties listed first; segment bar removed.
- TV Registered list: numbers run 1, 2, 3… down the list.
- TV Registered list: gold divider line between the columns.
- Fix: Live console — a paused screen (e.g. Home) kept showing when the console had been opened twice or the TV window was open; pausing the screen on show now moves on at once, and only one window drives the rotation.
