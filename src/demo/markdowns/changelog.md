### Table of Contents

### v0.36.0

This release lets a host show a document in Japanese, or in any locale, as its other pages show it. Three new
props, `formatMoney`, `formatNumber` and `formatDate`, hand the widget the host's own formatters. Without them, the
`Currency` renderer now prints the symbol and minor units of the meta's `currencyCode` as `Intl` writes them in
`locale`: a yen amount is `￥1,234,568` in `ja-JP`, where it was `JPY 1,234,567.60`. Three more built-in texts can be
translated, the required-field message `getValidationErrors` is handed among them. A host on 0.35.x has nothing to
change: the new props are optional, `$`, `€` and `£` print as before, and the peer range and the bundled packages
are as they were. Check pages that show amounts in other currencies, whose symbols and decimals change.

#### Renderer configuration

- **New `formatMoney`, `formatNumber` and `formatDate` props: the host formats values as its other pages do.**
  `formatMoney(amount, currency, {decimals})` formats the amounts the `Currency` renderer shows, with the ISO 4217
  code of the meta's `currencyCode`; `formatNumber(value, {decimals})` the numbers of the `Float`, `Double5` and
  `Percent` renderers, `Percent` handing the value times 100 and adding `%`; `formatDate(value)` a date shown as
  text, a `render*: "Date"` value and an ISO value in a `Text` node. A date field keeps `dateFormat`. Each is
  optional, and a value that is not a function is ignored: without one, the renderer formats as before. Keep each
  the same function between renders, since a new one renders every value it formats again.
- **The `Currency` renderer prints the symbol and minor units of the meta's `currencyCode` as `Intl` writes them in
  `locale`.** `JPY` printed its code and two decimals: it is `￥1,234,568` in `ja-JP` and `¥1,234,568` in `en-US`,
  and other codes follow, `CA$` for `CAD`, no decimals for `KRW`, three for `BHD`. Without `locale` the symbol is the
  English one. `USD`, `EUR` and `GBP` keep `$`, `€` and `£` in every locale, a `symbol` or `decimals` the meta gives
  still wins, and a code `Intl` does not know prints itself, as before.
- **A meta that names no `currencyCode` still prints `$`, and that default is deprecated.** Name the currency of the
  amounts in the meta.
- **In Japanese, Korean and Chinese a date field's calendar puts the year before the month in its heading**, as
  those languages write a date, where it read the month first.

#### Built-in phrases

- **Three more texts can be translated: `FIELD_IS_REQUIRED`, `PLEASE_COMPLETE` and `CLOSE`.** `getValidationErrors`
  is handed a required field left empty as `FIELD_IS_REQUIRED`, `{field} is Required` in English, so a host's
  translation reaches it: keep `{field}`. A host with no translation sees `<Field Name> is Required`, as before.
  `PLEASE_COMPLETE` is the heading of a form's summary of its errors, and `CLOSE` the hover text of an upload's
  close button.

### v0.35.1

This patch fixes the forms `useForm` gives to table rows and to blocks that hold the whole document. Such a row
starts with its values, a submit sends its edits, and an Add or a Remove keeps them. An edit in such a block is in
what the document reads. A `showIf` that reads the form also merges the document's forms once, not once per node. A
host on 0.35.0 has nothing to change: the public types, the peer range and the bundled packages are as they were.

#### Fixes

- **A table row that `useForm` gives a form of its own starts with its values, and a submit sends every row with
  its edits.** Such a row's form started from the row's values at the root of its own values, while its fields read
  them at the row's place, such as `dataKind.items[1].kind`: every field of the row started empty. A submit after an
  edit in one row sent the rows only up to that one, and that one without the edit. 0.34.x did both. A cross-row check
  (`notWithinRange`) in such a row read neither end of a period the user had not typed there, so it missed an overlap
  with another row. The form now starts from the row's values at its place, and what is read from the forms takes the
  value of each field such a row's form changed, at the field's name, a value cleared there included, over the
  document's copy of the row. A change is measured from what the document's form holds of the row, so an edit set
  back after a submit is one too. The rest of the row stays as the document has it, so an edit made in the row's
  expanded content, or in a table there, is kept, of a field the row's cells show as well. A submit sends the edits of
  such a row in a table in another table's expanded content too, which 0.35.0 sent as they were.
- **An Add or a Remove keeps what was typed in the cells of a table row that `useForm` gives a form of its own.** Both
  rebuild the document's data from its form, which held none of what such a row's cells hold, and a row whose data
  that changed started again from the document's copy: a row whose expanded table gained or lost a line, a row whose
  expanded content had an edit, and every row after a removed one, which moves up a row. An empty (`null`) row, and a
  row whose cells read the document (`relativeData: false`), whose forms start from the whole document, lost theirs on
  any Add or Remove. The values of the fields each such row's form changed are now written into the document's form
  before a row is added or removed, so the rebuilt data holds them, and such a row starts again from it with its
  edits, as the document's form does. A row the Add or the Remove leaves where it was, and as it was, keeps its form
  as it was: its edits, its touched fields, and the errors it shows and the host is told of. A row that shares the
  document's form kept its edits, and still does.
- **An edit in a `useForm` block that holds the whole document is in what the document reads.** A `Data` view with
  `useForm` whose `name` or `data` selects no values starts its form from the document's values, and the document's
  own form holds them too. An edit made in such a block of a value the document had was missing from `getFormData`, a
  `showIf` that read it did not follow it, and a submit sent the rows of a table in the block as they started. A Select
  in the block whose value is an option's index lost its pick. Such a block shown after an edit of the document's form
  took that edit back. 0.35.0 did all of it. What is read from the forms now takes, from the document's form and from
  each such block's, the value of each field it changed, over the others' copies, as it takes a `useForm` table row's.
  A block that selects values of its own, or that sits in a `Data` view that selects a section or a row, is read as
  before. A submit of the document still sends its own form's values and the tables' rows, and no other field of such a
  block. Three cases stay as they were: an Add or a Remove in a table in such a block does not reach a submit, nor a
  Remove `getFormData`; such a block shown after a submit takes back the edit of a `useForm` table row that the submit
  sent; and where a table in one such form edits the options of such a Select in another, the table's edit is lost,
  or, with the Select in the block and three keys or more at the document's root, the pick.
- **A `showIf` that reads the form merges the document's forms once, not once per node.** A node whose `showIf` reads
  a field decides by every form of its document merged, and each node merged them as it decided, so a table whose
  rows each hold such a node copied its forms once per row on every render of the rows. Measured on React 18.3 before
  this change, a mount of 20 rows that `useForm` gives forms merged them 80 times, and a keystroke in a table of 20
  rows that share the document's form merged them 20 times, each a copy of the whole table. The nodes of a document
  now share one merge while its forms hold the same: a mount merges twice, and a keystroke once.

### v0.35.0

React 17, 18 and 19 join 16.14 in the peer range, and Semantic UI is gone: the select, the table and
the tooltip are the widget's own components. The stylesheet styles only the widget's wrapper, nothing
is installed beside the package, and its TypeScript declarations describe the component it ships.
Every text the widget writes itself can be translated, and a host switches language without a
remount. Start with *Upgrading from 0.34*: it lists what a host may need to check or change, most
likely first.

#### Upgrading from 0.34

What a host on 0.34.3 may need to check or change, most likely first. The section named after each
item has the details.

- **Declare what your page took from our stylesheet.** Among other rules, 0.34.x set
  `body { margin: 0 }`, a full-height flex chain on `html` and `body`, `box-sizing: border-box` on
  every element, and our font, text colour and white background on `body`. The stylesheet now
  styles only `.ui-render` and the date picker's calendar. (Styling)
- **Copy the root `static/` folder, not `dist/static/`.** `dist/static/all.css` and `font.css` are
  one-line `@import` re-exports now, with no fonts beside them. They work through a bundler, but
  copied on their own to a web root they style nothing. (Packaging)
- **Theme the widget through `.ui-render`, in a rule after our stylesheet.** The wrapper sets its
  own font, size, line height and colour now, so rules on `body` or on the mount node no longer reach
  it. (Styling)
- **Check a root font size your page sets before our stylesheet.** 0.34.x reset it with
  `html { font-size: 100% }`. The widget is sized in `rem` and now follows it: with
  `html { font-size: 62.5% }` its text is 8.75px, not 14px. (Styling)
- **Declare the packages you import that came with us.** With 0.34.x, npm installed `final-form`,
  `final-form-arrays`, `react-final-form`, `react-final-form-arrays`, `rc-picker`, `prop-types` and
  `semantic-ui-react` beside it, and what they depend on, such as `lodash`, `classnames` and
  `@babel/runtime`. `dependencies` is empty now, so an import of one that your `package.json` does
  not declare can fail the build. (Dependencies)
- **TypeScript: check your imports and props.** The declarations are `export =`. A default import
  needs `esModuleInterop` or `allowSyntheticDefaultImports`, which TypeScript 6 turns on by default.
  Without them, write `import UIRender = require('eis-ui-render')`. `import { UIRender }` no longer
  compiles. `data` and `meta` are required, `id` is gone, a `methods` object typed
  `Record<string, Function>` no longer fits, and `dist/UIRender.d.ts` is gone. (Compatibility)
- **Update tests that find elements by their markup.** Tabs, an Expand's title, a sortable header,
  the upload drop zone and the popup have roles now. A select is a `[role="combobox"]`, named by its
  `label`, and `[role="listbox"]` is its option list. `name` is on form controls only, so a select,
  the upload drop zone, a table and a layout element no longer carry it. An option's label is still
  a `span.text`. (Accessibility, Fixes)
- **Check flows that drive a select from the keyboard.** The arrows move a highlight and no longer
  change the value or call `onChange`. Enter, Space or Tab chooses the highlighted option. Escape and
  a click elsewhere choose nothing, and focus no longer opens the list. (Select and Dropdown)
- **Find the removed props your metas still carry with `validateMeta`.** On a select: `search`,
  `multiple`, `allowAdditions`, `clearable` and their companions. On a tooltip: `on`, `hoverable`,
  `mouseEnterDelay` and 16 more. On a table: `as`, `celled`, `textAlign`, `verticalAlign` and
  `fixedHeader`. The published bundle drops them without a warning; turn on the `validateMeta` prop
  and it warns about each one (`DROPPED_PROP`), with its JSON path. `docs/SUPPORTED-PROPS.md`, in the
  package, records each of them. (Meta contract; Props removed from Select, Tooltip and Table)
- **Do not rely on a click to open a tooltip.** It opens on hover, after 500 ms by default, and on
  keyboard focus. `on` is ignored, and a tap opens nothing. A node with a `tooltip` is now wrapped in
  a `span.tooltip-host` as wide as its content, so in a column it no longer stretches. (Props removed
  from Select, Tooltip and Table)
- **Give a table header a `label` where it should show text.** A header in `headers` or
  `extraHeaders` without one shows no text now, and keeps its `id` as hidden text, which names the
  column for a screen reader. 0.34.x showed the `id`, a technical name, where a meta meant a blank.
  This is meta contract version 2. `label: ""` is still blank, and a table without `headers` still
  shows the keys of its first row. (Meta contract, Accessibility, Fixes)
- **Expect some rendered values to change.** Dates follow the `dateFormat` you pass, where 0.34.x
  ignored it and showed `MM-DD-YYYY`. `Float` and `Percent` without `decimals` now round where they
  used to truncate: 18.75 % shows `19%`, not `18%`. The `"Currency"` string form prints the symbol of
  the meta's `currencyCode` where it printed `$`. (Renderer configuration and error reporting, Fixes)
- **Resolve `apiCalls.uploadFile` with the full data, or with nothing.** A non-empty answer now
  replaces the document's data and restarts the form, so a receipt wipes unsaved edits. Every 0.34.x
  release threw the answer away. (Fixes)
- **Read `getFormData` when a document with `autoSubmit` leaves.** A change to an `autoSubmit` field
  that is still waiting when the document unmounts (the delay is 200 ms by default) is dropped.
  0.34.x submitted it after the delay. The `AutoSubmit` view saves such a change as it unmounts.
  (Renderer configuration and error reporting)
- **Expect a table's draft row in the data only once it is added.** What a user types in the row a
  `renderExtraItem` declaration renders is no longer in `getFormData`, in what `onApplyPeriods`
  sends or in an upload. 0.34.x put it there as one more row, malformed: the typed values nested in
  a `dataKind` of their own. Nor is it in a submit, which in 0.34.x sent it as a row of a table that
  had none. A host that dropped that row can stop. Add puts the values in the rows, as before. (Fixes)
- **Expect `apiCalls.updateData` to wait for the user's errors.** `onApplyPeriods` does not call it
  while a field the user can change shows its validation error, and shows nothing new: the field's
  own message is what the user sees. 0.34.x sent the table anyway, with an emptied required field as
  `""`. A disabled or readonly field does not hold it back. (Fixes)
- **Check `{state.…}` templates fed by a select.** A `Select`'s `setState` action now writes the
  path the meta names. 0.34.x wrote the field's name unless `mapOptions.value` named a key. So in
  list rows or under a named container, the key moves from under their path to `state.<name>`, and
  every row shares that one key. (Select and Dropdown)
- **Check pages that mount more than one `UIRender`.** Each document now reads only its own forms,
  reports its errors to its own `getValidationErrors` and opens its popups in its own wrapper, where
  its own `translate` translates them. In 0.34.x each read every form on the page, all their errors
  went to one callback, every popup opened in the first wrapper, and every document translated with
  the `translate` of the last one constructed. An id a field takes from its `name` is unique on the
  page now: where a name repeats, the first field keeps it and the others take `<name>-2`,
  `<name>-3`. Give a field an `id` in meta where the page needs a fixed one. (Renderer configuration
  and error reporting, Accessibility, Fixes)
- **Translate the widget's own texts under `ui-render:<ID>`.** `translate` is asked for these keys
  now, not for the English words it was asked for: the pie chart's `Total`, a select's `Select`, a
  toggle's `ON` and `OFF`, the popup's `Ok` and `Error`, the `AutoSubmit` loader's `Syncing...`, an
  upload's hover text and the titles and texts of its popups, and the validation messages, such as
  `Required`, `Invalid email address` and `Must be minimum 1`. A translation a host keyed on one of
  these words no longer reaches the widget. `docs/BUILT-IN-PHRASES.md`, in the package, lists the ids.
  A host with no translation for a key sees the English, as before. (Renderer configuration and error
  reporting)
- **Expect date fields in the language your `locale` or `language` names.** Where moment has that
  locale loaded, a date field's calendar names its months and days in it and starts its weeks as it
  does, and a date whose `dateFormat` names the month is shown and read in it: a German field takes
  `15 März 2024`, no longer `15 Mar 2024`. The calendar's own texts are built-in phrases, such as
  `ui-render:TODAY`. A host that loads no moment locale sees no change. (Renderer configuration and
  error reporting)
- **Expect `getValidationErrors` in your language, and a required field known by the rule.** A message
  the widget writes itself reaches the callback as the field shows it, translated where the host has
  its key. A required field is still reported as `<Field Name> is Required` when the `required` rule
  failed. A message a meta's own validator function returns is reported as it is, so one that reads
  `Required` is no longer reworded. (Renderer configuration and error reporting)
- **Pass your language as `language` to switch it, and keep `translate` the same function.** A
  document now renders every text it translated again, without a remount, when `language` changes or
  when `translate` is a new function. 0.34.x ignored a new `translate`, and a switch reached only some
  texts. A `translate` written inline, new on each render of your page, now renders every text of the
  document each time: wrap it in `useCallback`. After a switch, `getValidationErrors` is called again
  when the errors read differently in the new language. (Renderer configuration and error reporting)
- **Check uploads that take several files under a `label`.** The drop zone shows the label as the meta
  gives it, `document`, where it showed the English plural, `documents`, which made nonsense of a
  translated label. An upload with no label still says `Files`. (Fixes)
- **Check table headers whose `classNameHeader` names a background class.** The class now colours the
  header cell, where 0.34.x ignored it and kept the cell grey. (Fixes)
- **Ship your own copies of the images you link.** The package ships no images now. 0.34.x carried
  `static/images/`, flags included. (Packaging)
- **Style the Semantic class names a meta sets.** A node a meta gives `ui label`, `ui menu` or
  `ui popup`, or a `data-tooltip` attribute, is no longer styled. (Styling)
- **Alias `react/jsx-runtime` wherever you alias `react`.** The bundle now imports it from your
  React. (Compatibility)
- **Check your browser support.** The bundle targets the last two versions of Chrome, Edge and
  Firefox and the last two major versions of Safari, on macOS and iOS. A browser older than
  Chrome 93, Firefox 92 or Safari 15.4 cannot load it. 0.34.x targeted `>0.2%, not dead`.
  (Compatibility)

Nothing to do for these:

- React 16.14 and Moment 2.29 stay supported. The peer ranges only widened: `react` and `react-dom`
  to `^16.14.0 || ^17.0.0 || ^18.0.0 || ^19.0.0` from `^16.14.0`, and `moment` to `^2.29.4` from
  `~2.29.4`. (Compatibility)
- `engines.node` is `>=22`, as in 0.34.x. (Compatibility)
- `dist/index.js` still exports the component itself, with no `.default`, so a bundler's default
  import works as before. (Compatibility)
- No Semantic UI package is installed with this one or used to build it. The two Semantic CSS
  modules still in use are vendored into the stylesheet. The components keep Semantic's class names,
  such as `ui selection dropdown` and `ui table`, and the stylesheet still selects on them.
  (Dependencies, Table rendering)
- The package is 26 files and 3.7 MB unpacked, down from 576 files and 12.5 MB, and `dist/index.js`
  is 332 KB, down from 420 KB. (Packaging)

#### Meta contract

- The `meta.json` contract now ships as a JSON Schema (draft 2020-12) at
  `eis-ui-render/meta.schema.json`, so meta authors get editor autocomplete and validation.
  Point a file at it with `"$schema": "./node_modules/eis-ui-render/meta.schema.json"`, or map it
  once for `**/*_meta.json` in the workspace settings. The schema stays as permissive as the
  renderer — component attributes it does not list are still accepted, and an unlisted `view`,
  render-method, action or normalizer name is suggested-but-not-required — and constrains only the
  shapes the renderer genuinely needs: `items`, `headers`, `extraHeaders` and `extraItems` must be
  arrays and `name` must be a string. The suggested vocabularies are checked against the
  renderer's own definitions, so they cannot drift from it.
- **`validateMeta` points a host upgrading from 0.34 at the props it lost.** A prop
  `semantic-ui-react` read and the in-house select, table or tooltip does not is a `DROPPED_PROP`
  warning, at its path (`items[2].search`, `items[0].tooltip.on`). The published bundle strips these
  without a word, so this is the one place they show; the lists are the components' own.
- **The schema, `validateMeta` and the types agree with the renderer on more shapes.** Measured on
  the published bundle:
  - `items`, `headers`, `extraHeaders` and `extraItems` given as a value transform, `{ name }` with
    an optional `relativeData`, render the array at that path. All three rejected it, and
    `validateMeta` called it an error. An object with any other key is still an error: the renderer
    throws mapping it.
  - `null` on a handler, `type`, `format`, `normalize`, `parse`, `verify`, `filterItems`, a
    `render*` renderer or `mapOptions` is deleted before rendering; the schema rejected it.
  - `className` and `styles` take a number, or an object whose truthy keys are the class names, as
    `classNames()` does; the schema and the types rejected both.
  - **An array handler is an error now**, `HANDLER_ARRAY`: `onClick: ['submit']` never became a
    function, React reported the array as the listener, and a click threw. The published types
    allowed one; they no longer do.
- New opt-in `validateMeta` prop runs the same rules at runtime and reports the **JSON path** of
  the offending node — `items[3].items[0].name` — instead of leaving a stack trace inside a
  minified bundle. `error` findings are shapes the renderer fails on; `warning` findings are nodes
  that render but degrade silently, such as an unknown `view` (a "field does not exist"
  placeholder) or an unknown `render*` method (plain text). It is off by default and walks nothing
  until enabled, reports to `console.warn`, accepts a function instead of `true` to collect the
  findings, and never throws into the host application.
- New optional root-level `metaVersion` field (`"MAJOR"` or `"MAJOR.MINOR"`; current contract
  version `2`) records which contract a file was authored against, so future contract changes can
  be additive and announced. **Absence means "current"**, so no existing `meta.json` has to
  declare it. The renderer ignores the value and strips the field before rendering, exactly as it now
  strips `$schema`, so declaring either changes no output; only dev-mode validation reads it.
  This is unrelated to the legacy `version` attribute, which the renderer still discards.
- **Contract version 2: a table header without a `label` shows no text.** Version 1 showed its `id`.
  The `id` stays as hidden text, which names the column for screen readers. A meta that declares
  `metaVersion: "1"` renders such a header blank too, and `validateMeta` accepts it without a
  warning: a version at or below the one implemented is always compatible. (Fixes)
- **Nine `view` names that never rendered are no longer offered:** `Date`, `Dates`, `Fields`,
  `FieldsWithLevel`, `Group`, `Link`, `Place`, `UploadGrid` and `UploadGrids`. The engine has no
  component for any of them, so a node with one rendered the "field does not exist" placeholder, and
  still does. The schema and the published types listed them, so an editor suggested them. They no
  longer do, and `validateMeta` warns about each as an unknown `view`. A meta that names one stays
  valid, since both accept any string. `Date` as a `render*` value is another name, and works as
  before.

#### Renderer configuration and error reporting

- **A host translates the texts the widget writes itself, through `translate`.** A host translates
  the labels of its meta, but the pie chart's `Total` and the `Yes` and `No` a `Text` shows for a
  boolean were always English, so a translated page showed them in English. `translate` is now
  asked for each under a key of its own, `ui-render:TOTAL`, `ui-render:YES` and `ui-render:NO`,
  which a host registers as a `ui-render` namespace in its i18n. Where the answer is the key itself,
  the key without `ui-render:`, or empty, the widget shows its English text, as before. Each key is
  asked for once, and the answer is not translated again. `docs/BUILT-IN-PHRASES.md`, in the
  package, lists the ids with their English texts, and the types publish them as
  `UIRenderPhraseId`. The pie chart asked `translate` for the English word `Total` until now, and no
  longer does.
- **Every other text the widget writes itself is a built-in phrase too.** These were English whatever
  the host's language:
  - a select's `Select` placeholder, and the `Select <name>` a screen reader names one with no label by;
  - a toggle's `ON` and `OFF`, and the names of a range slider's two handles;
  - `Table has no data!`, and the names of a table's page navigation and of its buttons;
  - the `AutoSubmit` loader's `Syncing...`;
  - a popup's `Ok`, the `Popup` a screen reader names one with no title by, and the `Error`,
    `Download Failed!` and `Popup content is empty` the engine shows in one;
  - an upload's header, drop zone, hover text and popups;
  - the validation messages, such as `Required`, `Invalid URL` and `Must be maximum 10`.

  Each is asked for as `ui-render:<ID>`, 40 ids with `TOTAL`, `YES` and `NO`, and a host with no
  translation for one sees the English, as before. A text that takes a value has a placeholder for it,
  as in `Must be minimum {min}`. An upload's two popups put the file name, the size limit and the
  formats, in bold, where the host's translation puts their placeholders. `getValidationErrors` is
  handed the messages as the fields show them, but a required field's, which still reads
  `<Field Name> is Required`.
- **A date field's calendar speaks the host's language.** It was rc-picker's English whatever the
  host set: its `Today`, the names a screen reader gives its buttons, such as
  `Previous month (PageUp)` and `Choose a year`, and its month and day names, while a `Text`
  showed a date in moment's global locale. Its texts are 11 more built-in phrases: `TODAY`,
  `PREVIOUS_MONTH`, `NEXT_MONTH`, `LAST_YEAR`, `NEXT_YEAR`, `CHOOSE_A_MONTH`, `CHOOSE_A_YEAR` and
  `CHOOSE_A_DECADE`, with `NOW`, `CALENDAR_OK` and `WEEK` for what rc-picker shows where a meta gives
  the field `showTime`, `needConfirm` or `showWeek`. rc-picker's other English texts, such as `Clear`
  and `Last decade`, it shows nowhere. The month and day names, and those of a date whose
  `dateFormat` names the month, are moment's, in the locale the host's `locale` names, `de` for
  `de-DE`, or else its `language`, and the weeks start as that locale starts them. What a user types
  is read in that locale too. moment's locale data is the host's to load: where it has not loaded the
  locale, the names stay English, and moment's global locale plays no part.
- **A host switches language without a remount: it passes `language`.** When the `language` prop
  changes, the document renders again every text it translated, in the language `translate` answers
  in now: the labels, titles, placeholders and options of the meta, the table headers, the values it
  shows as text, a popup's title and content, and the built-in texts, the validation messages under
  the fields and a date field's calendar included. The form keeps what the user typed, the fields
  they left and the errors they see, and `getValidationErrors` is handed the errors again when they
  read differently in the new language. A host whose `translate` stays one function, as i18next's
  own `t` does, passes its current language. A new `translate` does the same, so a host that hands a
  new function for each language need not pass `language`. Until now a document made its translator
  once: a new `translate` was ignored, and a switch reached only the texts a `Text` shows, which
  rendered again whenever the host did. A field's label, its placeholder and a select's options kept
  the old language until a remount, which lost what the user had typed.
- **New `locale` prop: the language tag the widget shows numbers in.** A host passes its user's
  number format, `de-DE`, and the `Currency`, `Float`, `Double5` and `Percent` renderers, a
  `Counter`, a pie chart's values and a slider's labels write their decimal and grouping separators:
  `1.234,5`. A number shown as it is, by a `Text` node or in short form (a pie chart's total, an
  upload's size limit), takes its decimal separator. Until now the renderers used the browser's
  locale and nothing could change it, so a host whose users read a decimal comma could not show
  one. A Java-style `de_DE` is read as `de-DE`, and a value that is no language tag as none.
  Without the prop nothing changes. Number inputs take and show a point either way.
- **The `dateFormat`, `currency` and `language` props now work.** They were accepted and then
  silently dropped: the renderer discarded `dateFormat` on its way down the tree, nothing fed
  the configuration context, and every component fell back to the built-in `MM-DD-YYYY`
  regardless of what the host passed. All three are now published to every rendered component
  — a nested table cell or popup field formats a date exactly like a top-level field — and each
  key is merged independently, so passing one does not reset the others. `currency` and
  `language` also reach the shell's CSS classes (`.app.EUR`, `.app.lang--fr`). **This changes
  rendered output** for any host that passes `dateFormat`: dates start honouring it. It is
  unrelated to `meta.currencyCode`, which still selects the currency symbol used by the value
  renderers.
- `TextDateValue` honours the `dateFormat` prop it declares, instead of always reading the
  configured format. An explicitly given format wins over the configured one.
- **New `onError` prop**: a report for every node whose subtree fails to render — `{error,
  errorInfo, path, props, message}`, where `path` is the JSON path of the failing node in
  `meta` (`items[3].items[0]`), the same notation dev-mode meta validation uses. Reporting a
  render failure was previously impossible for a host to observe at all: the library's own sink
  read the wrong field names off the report and printed `undefined undefined` to
  `console.log`, so a mis-configured node failed silently. The sink is fixed, reports on the
  error channel, and now names the failing node; the diagnostic rendered in place of the
  failed subtree names it too, instead of showing a bare `Error: …`. A host reporter that
  throws cannot replace the failure it was called to report.
- **`getValidationErrors` reports a string as each message's `text`, as its type always said.**
  An array field could be reported with the array of its items' errors as its `text`. That entry
  is left out now; each item's error is still reported, under the item's own field name. Every
  other report is unchanged: every validator a meta can name returns a message the report hands on as
  a string.
- **`getValidationErrors` hears every form of the document again, nested ones included.** A
  `useForm` block and a table's draft row (`renderExtraItem`) have forms of their own. 0.34.x
  reported their errors with the rest, and so does this release. An earlier step of it reported the
  document's own form alone, so a required field left empty in either showed its error on screen
  and never reached the host. Another `UIRender` on the page reports only to its own callback,
  which 0.34.x did not do: there every document's errors went to the callback of the last one
  constructed with one.
- **The `AutoSubmit` view saves a change still waiting when it unmounts.** In 0.34.x the save
  ran once the delay ran out, after the view had gone. An earlier step of this release cancelled it
  at unmount, which lost the last edit of a user who left within the delay (200 ms by default). Now
  it saves as the view goes, with the values the user left, and updates nothing afterwards.
- **`autoSubmit` on a field drops a change still waiting when the document unmounts.** In 0.34.x it
  was submitted after the delay, when the document had already gone, and with every `dataKind`
  table in the submitted values emptied, because the nested rows had left with the document.
  Submitting it at unmount sends the same emptied tables, so it is not submitted at all. If your
  page must keep that edit, read `getFormData` when it leaves.
- **`AutoSubmit` carries on after a save that fails, and saves one change at a time.** Both
  defects were in 0.34.x too.
  - Its `onChange` returning a promise that rejects used to stop it for good. Every later change
    waited for the failed save and failed with it, nothing was saved again, and the loader stayed
    on. Now the next change saves again, and with `partial` it resends what failed. The failure is
    the host's to report, from its own save: it no longer escapes as an unhandled promise rejection.
  - Two changes made while a slow save was running woke together when it finished and saved at
    once, so the older one could reach the server last. They now save in turn.
- **A field with `onRemoveChange` keeps its value when React mounts it again.** React can unmount
  a field and mount it again without removing it. StrictMode does this in development on React 18
  and 19, and React 19's `<Activity>` does it to what it hides and shows again, in production too.
  The field's deferred clear then set it to `null` and reported that to `onChange`. It clears only
  a field that is really gone now, as on 0.34.3.
- **`apiCalls.updateData` is the call an `onApplyPeriods` action makes.** It had a name taken from one
  host's domain; that name keeps working, is marked deprecated in the published types, and loses to
  `updateData` when a host passes both. No host has to change anything.

#### Table rendering

- **Tables are now rendered by our own components instead of `semantic-ui-react`.** The
  `semantic-ui-react` table code path is gone from the bundle (~4 KB). The elements are the same
  (`table`/`thead`/`tbody`/`tfoot`/`tr`/`th`/`td`), in the same nesting, and the class names on
  `<table>`, `<thead>` and `<th>` are byte-for-byte what they were — including the `ui table`
  prefix on the root, which every table style in the package hangs off. Across the 38 bundled
  examples the rendered markup differs in exactly two ways, both listed below (a third change,
  `fixedHeader`, is listed too but no bundled example passed it, so it moves nothing); visible text,
  `id`, `style`, `colspan` and `name` attributes, and the element count of every tag, are
  unchanged.
- **Empty `class=""` attributes are gone from `<tbody>`, `<tr>` and `<td>`** — 317 of them across
  the bundled examples (24 on `tbody`, 94 on `tr`, 199 on `td`). Semantic UI composed the
  attribute itself and emitted it whether or not there was a class to put in it, which is why the
  previous release could only trade the junk `-last` classes for empty ones. Cells that carry a
  real class — the pinned-column classes, for instance — are untouched. No CSS selector can match
  an empty class attribute, so nothing can look different; a host script that keys off the
  attribute's *presence* rather than its value can, so check for `td[class]`,
  `hasAttribute('class')`, `getAttribute('class') !== null` or `element.attributes.length` over
  table cells if you walk the rendered DOM.
- **`verticalAlign` is no longer a prop on the table components.** Semantic UI turned it into the
  class pair `top aligned`, and no stylesheet this package ships selects on `aligned` — nor can
  any of its `.top` rules match a cell, since each one needs a second class on the same element.
  The 15 cells in the bundled examples that asked for it were therefore already rendering at the
  default vertical alignment, and the two internal call sites were removed along with the prop.
  If your own CSS reached those cells through `.top` or `.aligned`, that hook is gone. To align a
  cell for real, set `style` on the `TableCells` node — `"style": {"verticalAlign": "top"}` — which
  is what every bundled example that actually aligns already does, and which keeps working exactly
  as before. Note `styleCell` is *not* the key for this: it is applied to the wrapper inside the
  cell, where `vertical-align` has no effect.
- **`fixedHeader` is gone.** It wrapped the table in `app__table__container--fixed-header` and
  `app__table__container__inner--fixed-header`, two class names no stylesheet in this package
  defines, so it produced two unstyled `<div>`s and never actually pinned a header. Nothing in the
  library or in any audited meta passed it. If a host styled those two wrapper classes itself,
  the wrapper elements no longer render.
- **Also dropped, none of them used or styled:** `as` (element override), `celled` and `textAlign`
  (Semantic class modifiers whose classes this package's CSS does not select on). The wider
  Semantic UI table surface that was reachable only by passing a prop straight through — `color`,
  `compact`, `padded`, `sortable`, `selectable`, `width`, `sorted`, the row and cell state
  modifiers, the `content`/`icon` shorthands and the `headerRow`/`renderBodyRow` shorthand engine
  — is gone with it; none of it appeared in any meta we audited.
- **Unchanged and still supported:** `className` on every component, `inverted` and `striped` on
  the table, and `style`, `colSpan`, `scope`, `id`, `data-*` and every event handler on any of
  them. The full list, with a reason for each dropped prop, is in `docs/SUPPORTED-PROPS.md` in the
  repository.
- Table cells now also strip the renderer's internal props before they can become HTML
  attributes, the same way every other component has since the previous release. No bundled
  example put one on a table cell, so no rendered output changes; a meta that names an internal
  prop on a `TableCells` node no longer leaks it onto the `<td>`.

#### Accessibility

- **A field in a table cell is named by its column's header.** A field in a cell rarely has a `label`,
  since the header above it says what it is, and a screen reader does not take a name from the header:
  such a field had no name at all, 46 of the 60 nameless controls in the demo examples. It takes the
  header's label as its `aria-label` now, when the header shows that label as plain text, through a
  header's `renderCell`, a `TableCells` row or the draft row of a `localDraft` `Data`. In the last two, only
  when the row has a cell per header. A field with its own `label`, `aria-label` or `aria-labelledby`
  keeps it, and a cell that is not a field takes nothing.
- **A table header without a label is still named by its `id`, which it no longer shows.** The `id`
  is hidden text in the header cell, so a screen reader hears the column's name as it did while the
  `id` showed, and a sortable column's button is named by it too, which an `aria-label` on the cell
  would not do. A field in that column takes no name from it, as before. `label: ""` names nothing:
  a column of action buttons declares it. **This changes the markup**: such a header cell holds a
  `span.sr-only` before its empty `span.text`.
- **A slider's handles have a name.** A handle is named by the field's `label`, or else its `name`, and
  a range's two handles add ", minimum" and ", maximum". A meta's own `aria-label` or
  `aria-labelledby` goes to the handles now, where it used to land on the element around them.
- **A label names its own field when the field's name repeats on the page.** `Input`, `InputNumber`
  and `InputDate` took their id from their `name`, or from their `label`, the same for every field
  with that name, and a `<label for>` finds the first element with its id. With two documents of
  the same fields on a page, the second document's labels named the first document's fields:
  clicking one changed the other document's data, and the second document's fields had no
  accessible name. The nested rows of a `dataKind` repeated their ids the same way. Such an id is
  unique on the page now, as a `Checkbox`'s already was: the field that has it first keeps it, and
  another takes `<id>-2`, `<id>-3`. An `id` given in meta is kept as it is. Each document's popup
  root follows the same rule, `render-popup-root-2` for the second.
- **A select with no `label` has an accessible name.** It is named "Select <name>", from its field's
  `name`, as the native `Select` names its control. Without a label it had no name at all, which a
  screen reader announced as an unnamed combobox: 15 in the demo examples. A meta's own
  `aria-label` or `aria-labelledby` still wins.
- **Tabs, an Expand's title and a sortable column's header work from the keyboard.** They had
  no role and no tab stop, so a keyboard could not reach them and a screen reader did not say
  what they were.
  - Tabs follow WAI-ARIA's Tabs pattern: the bar is a `tablist`, each title a `tab` that says
    whether it is selected, and the content a `tabpanel`. The arrow keys, Home and End move
    between tabs and select them.
  - An Expand's title is a button that says whether it is expanded; Enter and Space toggle it.
  - A sortable column's header is a button that Enter and Space press, and the header cell says
    its order in `aria-sort`.
  - **This changes the markup**: these elements gain `role`, `tabindex` and `aria-*` attributes.
    A click focuses them now, and the focus ring shows for the keyboard only.
- **The upload drop zone is a button.** It took keyboard focus with no role, and only Enter opened
  the file dialog. Now it is a `button`, named by the text it shows: Enter and Space open the dialog,
  a disabled or read-only zone says so with `aria-disabled`, and the hint naming the accepted
  formats appears on keyboard focus as it does on hover. **This changes the markup**: the zone
  gains `role="button"`.
- **The popup is a dialog.** It had no role, opening it left focus on the control behind the
  backdrop, Tab walked the page under it, and only the pointer could close it. Now the box is a
  modal `dialog` (`aria-modal`), named by its title, or without one by its message when that is text
  and by "Popup" otherwise. Opening it moves focus to its first control, which is the Ok button when
  the content has none; Tab and Shift+Tab stay inside it; Escape closes it, as the backdrop and Ok
  still do; and closing it gives focus back to the control that opened it. An Escape that a control
  inside uses is left to it: an open list or an open calendar closes first. **This changes the
  markup**: the box gains `role`, `aria-modal` and `aria-labelledby` or `aria-label`, its title and a
  text message an `id`, and the popup two focus guards around the box.
- The text, number and date inputs no longer emit an `aria-describedby` pointing at an element
  that does not exist. The attribute was unconditional while the element carrying the target id
  renders only when there is an error or info message, so every reference in a form without
  validation messages was dangling — an axe `aria-valid-attr-value` violation, and nothing for
  a screen reader to announce. The reference now appears exactly when the message it points at
  does. In the demo example set this removes 57 dangling references; no other rendered output
  changes.
- **The dropdown follows WAI-ARIA's select-only combobox pattern.** The part that shows the
  selection is now the `combobox`, and takes focus. The option list beside it is the `listbox`.
  The combobox says it has a list (`aria-haspopup`), points at it while it is open
  (`aria-controls`), and carries the field's `label` as its name (`aria-label`). **This changes the
  markup:** a host that finds the dropdown by `[role="listbox"]` now finds its option list, so
  find the control by `[role="combobox"]`. `aria-*` attributes from a meta move with focus to the
  combobox. Everything else, including `id`, `style`, `data-*` and event handlers, still lands on
  the dropdown element, as does the class string. The dropdown looks the same in every state.

#### Documentation

- **New page: the supported props of `Table`, `Tooltip` and `Select` / `Dropdown`** —
  `docs/SUPPORTED-PROPS.md`, linked from the README. These are the three views whose
  implementation came in-house, and this is the first time their prop surface has been written
  down. Each prop is listed with what happens to it — consumed by our own component, stripped
  before it reaches the DOM, or deliberately dropped — and whether any real meta uses it. Nothing
  changes at runtime; the page is generated from the component source and checked in CI, so the
  derived half — which prop reaches where — cannot drift away from the code. The explanatory prose
  beside it is curated, not machine-checked, and the page says so itself.
- **The prop reference now ships with the package.** `docs/SUPPORTED-PROPS.md` and
  `docs/SUPPORTED-VIEWS.md` are in the npm tarball, not just on the site. This release removes
  published props, and the list of what went and why should be reachable from an installed copy
  rather than only from a URL. The manifest also gained `repository` and `bugs`, so npm links to
  the source and to somewhere you can tell us the removals hurt.
- **The `Data` view's reference says where its fields' values live.** Outside a table row a `Data`
  node's fields keep their own names, from the root of the form's values, whatever its `name` selects:
  a field shows and writes the root's value at its name, and `getFormData` returns it there, also from a
  `useForm` form. The reference said `name` selects the block's values, which holds for what its views
  display. Nothing changes at runtime, since those names are the keys a host receives.
- **The configuration reference says which Selects `getFormData` reorders.** Only one whose `name` and
  options array are both at the top level of the data, found through `items` or `renderItem.items` from
  the root; a Select in a `Tabs` entry, or with a dotted `name`, is left as it is, and so is its options
  array. Nothing changes at runtime, for the same reason: a reorder would move keys a host receives.
- The demo renders its documentation pages with react-markdown 10 and remark-gfm 4. Each page's text and
  structure are the same as before. Its headings no longer carry a stray `level` attribute, a prop
  react-markdown 8 handed the demo's heading component, which passed it on to the DOM.

#### Build

- **The LESS toolchain is on 4.x.** It had been pinned to 3.x for years because of the Semantic UI
  build; with Semantic gone the pin was re-examined and lifted. The compiled stylesheet is
  byte-for-byte identical — same SHA-256 before and after — so nothing about how the library looks
  changes. This only matters if you build the demo or the stylesheet from source.
- The webpack loaders are on their current majors: css-loader 7, style-loader 4 and less-loader 13, and
  dotenv-webpack 9 for the demo. Every file of the package and of the demo build is byte-for-byte the
  same. less-loader 13 would turn what Less warns about into webpack warnings; the build keeps those in
  its log, as before. There are 12, eight of them deprecations Less 5 will enforce, and fixing them is a
  change of its own.
- **The stylesheet's source is ready for Less 5.** What Less warned about is fixed: six mixin calls have
  their parentheses, two inline JavaScript expressions are gone, and so are four `:extend`s that matched
  nothing. Inline JavaScript is now off, so a new one fails the build, and anything Less warns about shows
  as a webpack warning. Every compiled stylesheet is byte-for-byte the same: the package's
  `static/all.css` and `font.css`, the demo's, and the standalone `ui-render.built.css` the demo site
  carries. That last one is also rebuilt: its committed copy had missed the date picker's `z-index`.
- `package.json` pins npm 11.9.0, the npm that comes with Node 24.14.0, in `packageManager`. npm
  ignores the field. Corepack, once enabled for npm, runs that version.
- **The compiler is Babel 8.** The library, the demo and the tests all compile with it. `dist/index.js`
  is 6,556 bytes smaller, 970 bytes gzipped: Babel 8 leaves default, rest and destructured parameters
  as written, where Babel 7 rewrote them for every browser in the targets, and fixes only a browser that
  needs it. The bundle's newest syntax is still ES2022's class fields. The type declarations, the
  licences and the stylesheet are byte-for-byte the same. Building from source needs Node 24.11 or
  later, which Babel 8 requires.
- **TypeScript 6 checks the source and writes the published declarations.** `dist/index.d.ts` and
  `dist/contract.d.ts` are byte-for-byte what TypeScript 5.9 wrote. TypeScript 7, the native compiler,
  is held back: it no longer offers the compiler API the declaration build uses.

#### Dependencies

- **`dependencies` is empty, so nothing is installed beside this package any more.** 0.34.x
  declared seven: `final-form`, `final-form-arrays`, `react-final-form`,
  `react-final-form-arrays`, `rc-picker`, `prop-types` and `semantic-ui-react`. npm installed them
  into your `node_modules`, with what they depend on, `lodash`, `classnames` and `@babel/runtime`
  among them, and the 0.34.3 README said you did not need to install the form packages. The bundle
  carries what it uses of them, so the widget is unaffected, but your own code may import one
  without declaring it. Such an import fails the build with a missing module after the upgrade,
  unless another package still installs it: declare it in your `package.json`.
  `npm explain <package>` shows whether one reaches you only through `eis-ui-render`.
- **Semantic UI is gone entirely — and nothing about how anything looks has changed.** The last
  piece was the stylesheet: two Semantic CSS modules were still being compiled from
  `semantic-ui-less` at build time. Their output now lives in this repository, and the package is
  removed.

  The evidence that this is invisible to you is the strongest kind available: the published
  `static/all.css` is **byte-for-byte identical** — same SHA-256 — before and after. Not "looks the
  same"; the same file.

  What this means in practice: installing this library no longer pulls Semantic UI in any form,
  and the LESS toolchain no longer writes into your `node_modules` during a build or a test run.
  Attribution for the vendored CSS is in `THIRD-PARTY-NOTICES.md`, which ships with the package.



- **`semantic-ui-react` is no longer a dependency.** Installing this package used to install
  Semantic UI React with it — a full copy that the bundle stopped using once `Table`, `Tooltip`
  and `Select`/`Dropdown` were reimplemented in-house. It is gone from `dependencies`, so it is
  gone from your `node_modules` too.

  **This is the part that mattered for your React version.** Semantic UI React declares
  `react ^16.8 || ^17 || ^18` as its own peer, and npm enforces that on *your* install — so while
  the package was in our dependency list it capped the React you could use, regardless of whether
  our code called it. That cap is gone.

  Removing someone else's cap and claiming React 19 support were two different things, and the
  second needed our own React 19 test job to stop being advisory. It now gates, and the peer range
  includes React 19 (see *Compatibility*).

  Nothing about the rendered output or the meta contract changes here. The Semantic **styles** were
  still loaded when this entry was first written — that was a separate package, `semantic-ui-less`,
  and a separate step. It has since been done too (see *Dependencies* above): the two stylesheets
  still in use were moved into this repository and that package is gone as well. Components keep
  emitting class names like `ui selection dropdown` because our own CSS now selects on them.

#### Styling

- **The stylesheet is 67 KB smaller, and nothing the components render by themselves looks
  different.** Three
  Semantic UI CSS modules were being compiled into every build for components this library no
  longer renders: the popup (our tooltip is in-house as of this same release), the label (it styled
  multi-select chips, and multi-select is gone), and the menu (it was kept "for the Pagination
  component", which turned out to be untrue — pagination has always been styled by our own CSS).

  Removing them took 67 KB off `static/all.css`, whose 0.34.3 copy is 407,313 bytes. Checked from
  both directions before removing anything: no component of the library emits the class names those
  modules style, and none of the 566 removed rules can match the markup the components emit. The
  paginated table, the dropdowns and the tooltip were all verified in a browser afterwards. A meta
  can still put those names on a node through `className`, and Semantic's CSS-only tooltip was a
  `data-tooltip` attribute: a node a meta gives `ui label`, `ui menu` or `ui popup`, or
  `data-tooltip`, is no longer styled (measured in Chromium against 0.34.3).


- **The stylesheet no longer touches your page — only its own wrapper.** Loading
  `static/all.css` used to restyle the host document: 11 rules escaped the `.ui-render` scope, and
  the two that mattered most set `display: flex; flex-direction: column; position: relative` and
  `flex: 1; align-self: stretch` on **your** `<body>`. It also set `margin: 0` and our background
  colour and base font there, and `box-sizing: border-box` plus our line-height on your `<html>`.
  An application with its own layout could be visibly rearranged just by importing our CSS.

  The typography those rules gave your page now applies to the `.ui-render` element instead: our
  font, `line-height: 1`, our text colour and `box-sizing: border-box`. So does the date picker's
  calendar, which renders outside the wrapper, in `<body>`. The page layout they imposed applies
  nowhere: the wrapper is a transparent block as tall as its content, as it was in 0.34.x, in a
  container of any height. A document inside another document inherits its type, as it did then.
  Measured in Chromium against 0.34.3, on a page with no styles of its own:
  - the font, line height, colour and box model are the same, inside the wrapper and in the
    calendar;
  - a container with a fixed height scrolls to the last field.

  No rule matches an element of your page outside the wrapper, apart from the calendar's own. The
  32 `@keyframes` names are page-wide, as they always were.

  **The widget no longer takes its type from your page.** In 0.34.x it inherited from the nearest
  styled ancestor. A font, size or colour your page set on `body` after our stylesheet, or on the
  mount node's ancestors, reached it. The wrapper now sets ours itself, so to theme the widget,
  style `.ui-render`.

  **If your page relied on what our stylesheet set on it**, declare it yourself. In 0.34.x, loading
  `static/all.css` gave your page:
  - `body { margin: 0 }`;
  - the full-height chain: `html` at `height: 100%` and `body` at `min-height: 100%`, both flex
    columns with `position: relative`;
  - `html { font-size: 100% }`, which reset a root font size your page had set before our
    stylesheet loaded. The widget is sized in `rem`, so it now follows your page's root font size:
    with the common `html { font-size: 62.5% }`, its text is 8.75px rather than 14px;
  - `box-sizing: border-box` on `html`, inherited by every element (not pseudo-elements) through
    `* { box-sizing: inherit }`, so your own elements were sized by their border box;
  - on `body`: `overflow-x: hidden`, a white background, our font (14px Roboto, `line-height: 1`),
    our text colour and font smoothing;
  - on `html`: `line-height: 1.15` and `-webkit-text-size-adjust: 100%`, with its `-ms-` twin;
  - `-webkit-tap-highlight-color: transparent` on every element.

  The first four are the likely ones. Our own demo page declares `body { margin: 0 }` and a
  full-height chain of its own in `public/index.html`: `html, body { height: 100% }` and a
  flex-column mount node.
- **Three deprecated CSS features are replaced** by their standard equivalents. Scrolling containers
  lose `overflow-y: overlay`, so the `overflow: auto` before it applies. `.break-word` sets
  `overflow-wrap: anywhere` with `word-break: normal`, which is what the CSS Text spec says the
  deprecated `word-break: break-word` means. `.sr-only` hides with `clip-path: inset(50%)` instead of
  `clip`. Measured in Chromium 152, the computed scroll behaviour, the wrapping and the hidden label's
  1×1 box are what they were. `static/all.css` is 69 bytes smaller.

  **Only desktop Chrome 109 renders differently.** It is the last version for Windows 7 and 8.1, and
  no longer among the target browsers (see *Compatibility*). It drew an overflowing container's
  scrollbar over the content. Now the scrollbar takes its width from the content, as it already did
  in Chrome 114 and later, Firefox and Safari, which treat `overlay` as `auto`.

#### Select and Dropdown

- **A `setState` action on a `Select` writes the state path the meta names.** In 0.34.x it wrote the
  field's own name instead, unless the Select's `mapOptions.value` named a key of the option, and in
  a list row or under a named container that name includes their path. So
  `onChange: 'setState,chosen'` on a Select named `pick` wrote `state.pick` and writes `state.chosen`
  now, and a Select named `cat` in the rows of a list, with the default `setState,cat`, wrote
  `state.rows[1].cat` and writes `state.cat` now, one key every row shares. A Select whose
  `mapOptions.value` names a key, and the `Dropdown` view, wrote the named path already. If a
  `{state.…}` template in your meta reads the old key, read the named one.
- **A dropdown near the bottom of the window opens upward.** Without an `upward` prop, the list is
  measured as it opens, and goes up when it does not fit below and there is more room above. A
  given `upward` still decides.
- **The select is ours now, and its keyboard behaviour changed on purpose.** `Select` and
  `Dropdown` no longer use `semantic-ui-react` — no file in the library does. What you see and the
  props you write are the same, apart from the option keys and props listed under *Props removed
  from Select, Tooltip and Table*; the keyboard is not, and the change is a fix rather than a
  side effect:

  **Arrow keys no longer change your data.** They used to. Moving down a list committed each option
  as you passed it, fired your `onChange`, and cascaded any dependent select — so arrowing past an
  option changed the form, and `Escape` only closed the list without putting the old value back.
  There was no keyboard way back to where you started. Now the arrows move a highlight, **Enter**
  or **Tab** chooses it (Tab then moves on, as before), and **Escape** closes having changed
  nothing, as does a click elsewhere.

  If your meta relies on the old behaviour — an `onChange` firing while a user scrolls a list, or a
  dependent select refreshing before anything is chosen — that is the one thing here that needs
  looking at.

  **New keys, none of which worked before:** `Home` and `End` jump to the first and last option,
  `PageUp`/`PageDown` move a page, and typing letters jumps to the first option starting with them
  (within 700 ms; pressing the same letter repeatedly cycles through the options starting with it).

  **Focus no longer opens the list.** In 0.34.3, tabbing to a select opened it. Now Enter, Space,
  ArrowDown or ArrowUp opens it, or a click (measured in Chromium).

  **Kept as it was:**
  - the list opens scrolled to the selected option, and keeps the highlighted option in view as the
    keys move it, in a zoomed or scaled container too;
  - it closes when focus leaves it;
  - an option's label is still a `span.text`, which is what the theme colours, in an `inverted`
    container too.

  `Tab` from an open list now moves to the next field. In 0.34.3, from a list long enough to scroll,
  it closed the list and left focus on no element (measured in Chromium).

  **Two accessibility fixes.** The select used to announce its current value through a
  `role="alert"` live region — an alert is for interruptions, and a screen-reader user heard one
  every time the value changed. It now reports the highlighted option the way a listbox is supposed
  to (`aria-activedescendant`), and a read-only select finally says it is unavailable
  (`aria-disabled`) instead of only looking it.

  **One thing to know if you pass unusual props.** Props `semantic-ui-react` implemented and we do
  not — `search`, `multiple`, `allowAdditions` and their companions, plus `clearable` — worked in
  0.34.x. They are now stripped, so they cannot land on the element as invalid HTML attributes, and
  nothing reports them: the warning that names one is compiled out of the published bundle, which is
  built for production, and prints only when this repository runs its source in development.
  Everything the select documents keeps working, `compact` and `upward` included.

#### Props removed from Select, Tooltip and Table

- **The select is narrowing, and this is the breaking part.** An earlier entry listed
  `search`, `multiple`, `allowAdditions` and `clearable` as the props you could actually write on a
  select, said the decision to rebuild or drop them was open, and asked you to speak up if your
  meta used one. **Nobody did, so `search`, `multiple` and `allowAdditions` are now removed**,
  along with the callbacks that only served them (`onSearch`, `onAddItem`) and `autofocus`, which
  did nothing without `search` — it only ever set the search input's focus.

  **If your meta declares any of them, it will silently lose that behaviour**: the prop is simply
  not read any more. Nothing in our own examples declares them, and our record of props that only
  consumer metas use lists `disabled`, `upward` and `validate` for a select and nothing for a
  dropdown — which is the evidence the decision rests on. If that record is wrong for you, tell us.

  What is NOT affected, because it shares code with none of this: options as strings, numbers or
  objects; a colour option whose value is an array like `[r, g, b]`; `optionsLabel`; the cascading
  reset when a parent select changes the option list; `compact`, `upward`, `disabled`, `readonly`
  and `placeholder`. Two of these did change, for other reasons. An object option is read for its
  `text`, `value`, `key`, `content` and `disabled` only: the `description`, `icon`, `image`, `label`
  and `flag` that `semantic-ui-react` rendered show nothing now, and an option's `className`,
  `title`, `style` and `data-*` no longer reach its element. And the cascading reset hands
  `onChange` the option's own value and the field's name, so a numeric value stays a number where
  0.34.x passed it as a string.

  **Correction to the sentence that stood here:** it said `clearable` "was never read by the wrapper
  at all, so it is unaffected by this change and remains as it was". The first half is true and the
  conclusion was wrong. It was never read here because `semantic-ui-react` implemented it, and the
  select no longer uses `semantic-ui-react` — so `clearable` is gone too. Passing it now does
  nothing, like the six above, and the published bundle does not say so.
- **34 more names a select used to accept are stripped now.** `semantic-ui-react` declared them, and
  the in-house select reads none, so each reached the dropdown element as an attribute, a boolean one with
  React's warning. They are its open, close and select machinery (`closeOnBlur`, `closeOnChange`,
  `closeOnEscape`, `defaultOpen`, `open`, `openOnFocus`, `selectOnBlur`, `selectOnNavigation`,
  `wrapSelection`, `defaultUpward`, `direction`, `tabIndex`), its style variants (`basic`, `button`,
  `floating`, `fluid`, `inline`, `item`, `labeled`, `loading`, `pointing`, `scrolling`, `simple`), what
  served `search` and `multiple` (`defaultSearchQuery`, `minCharacters`, `defaultSelectedLabel`,
  `selectedLabel`, `renderLabel`, `onLabelClick`) and its element overrides (`as`, `header`, `trigger`,
  `text`, `defaultValue`). Neither our examples nor our record of consumer metas uses one. `validateMeta`
  reports each, and `docs/SUPPORTED-PROPS.md` says what each did. A form field's `defaultValue` still
  works: the form reads it before the select does.
- **The tooltip is settled, and one thing you could write in a meta is gone.** `position` is kept.
  `on` is **dropped**: a tooltip no longer opens on click or on tap, only on hover and on keyboard
  focus. Every tooltipped node in the examples already has its own click action, so one gesture was
  firing both and the tooltip arrived after the action had run. Two consequences worth knowing: a
  touch-only device now has no way to see a tooltip, and focus-open reaches a focusable trigger
  only — a tooltip on a `<span>` is hover-only. `hoverable` and `basic` are dropped too, and did
  nothing observable before (`basic` emitted a class no loaded rule selects; the bubble was never
  hoverable in practice). The tooltip also gained `role="tooltip"` and `aria-describedby`, and it
  is now positioned next to its trigger — it was rendering at the document origin and throwing on
  every open. To position it, a node with a `tooltip` is now wrapped in a `span.tooltip-host` as wide
  as its content. In a column, such as `Col`, a tooltipped button no longer stretches to the
  column's width, and a centred text no longer sits in the middle (measured in Chromium against
  0.34.3). A host that needs the old layout styles the wrapper itself; `classWrap` puts a class of
  its choosing on it. See `docs/SUPPORTED-PROPS.md` for the per-prop record.

  **If you pass an object `tooltip` attribute, its accepted surface narrowed from 45 names to 13.**
  Those 45 were never a designed API — they were whatever `semantic-ui-react`'s `Popup` and `Portal`
  happened to accept, reachable because the attribute was spread straight through. The 13 that
  remain are the ones with a defined meaning here; of the rest, the 19 that were both reachable and
  plausible are stripped by name, and the remainder had no observable effect to lose. The published
  bundle reports neither: the warning the 19 carry is compiled out of it, so compare your `tooltip`
  objects with `docs/SUPPORTED-PROPS.md`.

  **One accessibility trade, stated rather than buried:** the bubble is not hoverable, which is a
  known non-conformance with WCAG SC 1.4.13 ("Content on Hover or Focus"). The other two parts of
  that criterion are met — Escape dismisses it, and it stays while the pointer rests on the trigger.
  It cannot be made hoverable without `pointer-events` on the bubble, and that was measured to make
  the trigger itself unusable. The trade is recorded here, in `docs/SUPPORTED-PROPS.md` and in the
  plan rather than left for you to discover.
- **The equivalent list for `Table` is settled**: `celled`, `textAlign` and `as` were dropped
  (see "Table rendering" above), while `striped` and `inverted` were kept.

#### Compatibility

- **React 17, 18 and 19 are supported.** The `react` and `react-dom` peer ranges now read
  `^16.14.0 || ^17.0.0 || ^18.0.0 || ^19.0.0`, where 0.34.x read `^16.14.0`. The range was added
  to, not replaced, so a host on 16.14 has nothing to change. The whole test suite runs on React 19.3
  in its own gating check beside 16.14, 17 and 18, the packed package is server-rendered against each
  of them, and the TypeScript declarations are compiled against `@types/react` 16, 17, 18 and 19.
- **The bundle is built for current browsers only**: the last two versions of Chrome, Edge and
  Firefox, and the last two major versions of Safari, on macOS and on iOS. That is what the host
  applications support. The targets were `>0.2%, not dead`, a share of global use that took in
  Chrome 109, the last version for Windows 7 and 8.1, and Safari back to iOS 15.6. Only
  `dist/index.js` and its map changed, and the bundle is 44 bytes smaller: two static class fields
  lost a wrapper Babel added for an old Safari bug, and webpack's runtime calls `Object.hasOwn`. So a
  browser older than Chrome 93, Firefox 92 or Safari 15.4 cannot load it. The stylesheet is
  byte-identical.
- **The package requires Node 22 or later, as 0.34.x did**: `engines.node` is `>=22`, the value
  0.34.0 to 0.34.3 published, so nothing changes for a host. An earlier step of this release had
  lowered it to `>=18`; that is undone. Node 18 and 20 are out of support upstream, and 22 is the
  oldest line still maintained. On an older Node, npm warns when it installs the package, and refuses
  where `engine-strict` is set. The bundle is unchanged, and CI now server-renders the packed package
  on Node 22.
- The bundle's JSX now compiles to React's automatic runtime, so the bundle imports
  `react/jsx-runtime` from your React next to `react` itself. Every React in the peer range ships
  it. If your build aliases `react` to one particular copy, alias `react/jsx-runtime` the same way.
- Development and the primary test suite now run on React 18.3.1, and the demo mounts through the
  React 18 root API, so it renders with automatic batching exactly as a host on 18 does.
- The tooltip and `Image` no longer use `defaultProps`, which React 18.3 warns about for function
  components and React 19 removes. Their defaults are unchanged.
- The Moment peer range now accepts all compatible 2.x releases from 2.29.4 onward.
- Public TypeScript declarations now describe the shipped callable component: `data` and `meta`
  are required, runtime-supported props are optional, and the package supports an interop default
  import or a direct TypeScript `import = require` without promising nonexistent instance or named
  value APIs. **Code typed against 0.34.x can stop compiling.** Measured with TypeScript 6.0 and
  `@types/react` 16:
  - `dist/index.d.ts` is `export =` now, `dist/UIRender.d.ts` is gone and `dist/contract.d.ts` is
    new. A default import, `import UIRender from 'eis-ui-render'`, needs `esModuleInterop` or
    `allowSyntheticDefaultImports`, which TypeScript 6 turns on by default. With both off it fails
    with TS1259, and `import UIRender = require('eis-ui-render')` compiles instead. The named
    import `{ UIRender }` no longer compiles; at run time it was `undefined` in 0.34.x too.
  - A `<UIRender>` without `data` or `meta` fails, and so does one given `id`, which 0.34.x
    declared and never read.
  - `methods` values are typed `(...args: any[]) => unknown`, so a `Record<string, Function>` no
    longer fits. `initialValues` takes the type of `data`, so one that does not fit `data` fails.
    `UIRender` is a function, no longer a class type: its props are `UIRender.UIRenderProps`.
- The public `translate` callback retains its string-to-string contract; optional and non-string
  renderer values now bypass it unchanged.

#### Packaging

- Stylesheets and fonts are no longer duplicated in the published package. The real files ship
  once in the root `static/` folder — the payload to copy into a host's web root — and
  `dist/static/all.css` and `font.css` became one-line `@import '../../static/…'` re-exports of it,
  with no fonts beside them. Both import paths keep working through a bundler; `semantic.css` remains
  an empty stub in both places. Copied, `dist/static/` no longer works: served from a web root as
  `/static/all.css`, the re-export imports itself and the widget is unstyled (measured in Chromium),
  and read as text it holds a comment and the `@import`. 0.34.x's `dist/static/` was a full copy,
  fonts and images included. Copy the root `static/` folder instead.
- The tarball dropped from 576 files / 12.5 MB unpacked (4.2 MB packed) in 0.34.3 to **26 files / 3.7 MB
  (1.0 MB packed)**. Source maps continue to ship for host debugging.
- **The package ships no images any more.** 0.34.3 carried 266 country-flag SVGs in
  `static/images/flags/` and ten more files in `static/images/`: `flags.png`, `diamonds.png`,
  `diamonds-dimmed.png`, `diamonds-dimmed-flipped.png`, `home.jpg`, `logo.svg`, `showIf.png`,
  `ui-architecture.png`, `ui-render-inspect.png` and `ui-render-version.png`, each again under
  `dist/static/images/`. The two copies of the flag SVGs were 38% of the unpacked package. Nothing in
  the library used any of them: the flag SVGs' one reader was a dropdown renderer that never reached
  the bundle and is deleted now, and neither the 0.34.3 bundle nor its stylesheet names any of the
  ten files. A host that links one of them, from its own markup or from a meta `Image`, ships its own
  copy now. The demo site stops serving the flag SVGs as well, so a link to the demo's copy of one
  stops resolving.
- **The package records the third-party code it bundles.** `dist/index.js` carries 16 packages,
  all MIT, that `package.json` cannot declare, because they are bundled rather than installed:
  `npm sbom` reports none of them. Only two of their licence notices survived minification. The
  build now writes the licence file of each one into `dist/THIRD-PARTY-LICENSES.txt`, and lists
  them, with the vendored CSS, in a CycloneDX SBOM, `dist/sbom.cdx.json`, for scanners that read
  one.
- **The notices and the SBOM credit float-label-css.** The float-label rules of `input.less` adapt
  its technique, under its MIT licence, and neither file recorded it. `THIRD-PARTY-NOTICES.md` carries
  its licence now, and says why the icon font is not listed: its IcoMoon export records no icon library
  and no licence for any glyph.

#### Tests and CI

- **The published package is driven in a browser on every React of the peer range.** The packed tarball's
  browser smoke ran on React 18 only; it now runs on 16.14, 17 and 19 as well, in Chromium, mounting through
  `ReactDOM.render` on 16 and 17 as a 0.34.x host does. It also opens a popup, picks a date in the calendar
  inside it, closes it with Escape and opens a tooltip on hover: the parts that leave the document's DOM or
  run on a timer, where React 16 and 17 handle events differently from 18 and 19.
- Added behavior contracts for submit, validation, dynamic `showIf`, data updates,
  upload/download, popup actions, API error handling, and nested `dataKind` add/remove flows.
- Added focused contracts for form lifecycle synchronization, meta/action transformation,
  mapper field orchestration, grouped tables, TableView behavior, Dropdown normalization,
  date-field lifecycle, Tabs interactions, dynamic row popups, InputNumber and Slider
  interactions, upload validation, AutoSave sequencing, renderer error isolation, and the
  public provider/library wrapper. Additional contracts cover InputNative lifecycle, lazy
  Expand content, native Dropzone events, malformed PieChart data, and defensive nested
  `dataKind` synchronization. The latest contracts cover local draft preservation, recursive
  object sanitization, lodash-compatible collection/equality behavior, mapper relative context,
  immutable table extras, and asynchronous plain-text API failures. Follow-up contracts cover
  the InputDate/rc-picker boundary, controlled ProgressSteps updates, ScrollView behavior,
  debounce timing windows, and browser/backend storage routing. The current contracts
  cover Counter lifecycle and timing, hidden and sticky Input variants, ToggleField mappings,
  cyclic/repeated JsonView values, and Render setup/error defaults. The latest batch covers
  Pagination normalization/accessibility, Checkbox mappings and readonly behavior, ProgressBar
  timers and edge values, and definition/localisation integrity. Formatting follow-ups cover
  dropdown language fallbacks, currency/fraction modes, and null Select labels. The next batch
  covers timeout/interval cleanup, duration and Moment-format parity, numeric boundary behavior,
  invalid Select indices, and raw/structured form-data isolation. The migration-safety pass now
  also covers browser/backend environment bootstrapping, string edge contracts, lazy ExpandList
  content, page-level Tabs transitions, recursive Render failures,
  mapper defensive factories, Final Form subscription lifecycles, and popup action arguments.
- Added a smoke contract covering every registered demo example and enforceable coverage
  thresholds for the renderer's critical files.
- Two contracts for what a host does around a document. A document updated or replaced inside
  `startTransition`, as React Router 7 renders a navigation, ends with the same markup and the same
  forms registered as without the transition, an urgent update arriving meanwhile and StrictMode
  included (React 18 and 19). And a 50-row table of fields renders each field once at mount and only
  the edited one on a keystroke, with the document's commits and `onDataChanged` calls pinned on
  React 16.14, 17, 18 and 19.
- CI now checks the stylesheet it ships. The checks that `static/all.css` lets nothing escape
  `.ui-render` ran only when a build happened to be present, and CI runs the suite before it builds,
  so they never ran there. A step after the library build runs them on the built file, and fails if
  it is missing.
- Every registered `view` is now rendered by a test, through the published entry and under
  StrictMode, with no console output. The demo examples render 27 of the 37 when they first
  paint. Each of the other ten gets a small declaration of its own, and the check fails when a
  registered view is covered by neither. A browser pass found the `Upload` failure listed under
  Fixes.
- Added GitHub Actions checks for JavaScript/CSS lint, coverage, library build, and demo build.
- The packages the bundle carries are audited every week, `npm run audit:bundled` in a scheduled workflow.
  `dependencies` is empty, so `npm audit --omit=dev` audits nothing, and a full `npm audit` reports the
  development tree: 36 findings on 2026-10-09, none of them in the 19 packages `dist/sbom.cdx.json` lists.
- CI cancels a run only when a newer push to the same pull request supersedes it, and each master
  commit gets a run of its own. A push to master used to cancel the run of an earlier master commit,
  running or waiting, so merges in quick succession left commits without a finished run. Every action
  is pinned to a commit, with its release in a comment that Dependabot updates.
- Added a public-declaration gate against locked React 16/17/18/19 types in interop and direct
  CommonJS modes, including a check of the built package's callable runtime export.
- Added packaging gates: budgets over the published manifest (file count, sizes, required paths,
  duplicate assets) and a packed-tarball smoke that extracts the artifact, resolves every
  stylesheet `@import` and `url()` target, and server-renders the bundle in a throwaway consumer
  holding only React, React DOM and Moment.
- JavaScript lint now runs with `--max-warnings 0`. All 22 pre-existing warnings were triaged:
  eighteen were genuine cleanups, four are suppressions carrying a comment that states why the rule
  does not apply, and three turned out to be the defects listed under Fixes.
- JavaScript lint covers the tooling as well: `scripts/`, the browser tests in `e2e/` and the config
  files at the root, 63 files, under the library's rules without the React ones. Its first run found
  16 problems. Eleven were fixed, seven of them unused names in the browser tests; four came from
  rules and globals that did not fit that code; and one, a string of prose that quotes a template, is
  suppressed with its reason. A focused test (`.only`, `fit`, `fdescribe`) fails lint now: it ran
  alone, the rest of its file was skipped, and the run still passed.
- The coverage thresholds are what the suite measures, rounded down to a whole percent: 98/95/97/99
  globally (statements, branches, functions, lines) where they were 89/79/85/90, and 96/87/100/98 for
  the engine's `rules.tsx` where they were 89/76/98/91. Six more files have thresholds of their own:
  the document host, the modules that read the forms and map errors and data, the popup scope and
  `lodash-lite`.
- Removed 14 devDependencies with no references in code, configs, scripts or CI, cutting the
  installed development tree by 14 packages. One more went later, `react-router`, which
  `react-router-dom` installs anyway. This does not affect the published package.
- Build configuration: the demo build no longer duplicates the shared Babel presets. Every
  pipeline — library, demo and tests — now reads them from one `babel.config.js`, with only the
  development-time refresh transform declared by the demo. Emitted bundles are unchanged.
- The declared peer range is now tested, not just asserted. The full suite runs on React 16.14, 17
  and 19 in gating checks of their own alongside the React 18 one, and the packed artifact is
  server-rendered against each of them, from the same installs those checks use, with no registry
  access. The React 19 check began as a non-gating one, so that
  upstream drift showed up early. Assertions that had been pinned to React version internals — a
  function component's second argument, and component names appended to development warnings — now
  assert behaviour instead, so the same suite passes on React 16.14, 17, 18.3 and 19.
- A test that prints to `console.error` or `console.warn` fails, on every React the suite runs on.
  That is where React reports a list without keys or an update outside `act`, and before this 12
  test files printed such lines on React 18 and 16 on React 16.14 and 17, unread. A test that
  expects a warning now says so and asserts it.
- The DOM matchers are on `@testing-library/jest-dom` 7. It needs Node 22 and `@testing-library/dom` as
  a peer, which the project already had, and no test changed.
- TypeScript checks JSX the way Babel compiles it, through `react/jsx-runtime`, so a file no longer
  needs `React` in scope for its JSX. The published declarations are unchanged.
- Linting is on ESLint 9, configured in `eslint.config.js`. `eslint-config-react-app` never supported
  it, so its rules are carried over as they were, and `react-hooks/exhaustive-deps` also checks the
  effects of the code's own layout-effect hooks now. 81 `eslint-disable` comments that suppressed
  nothing are gone. The development tree lost 158 packages to the move and gained 142, and
  `npm audit` reports 35 findings in it, from 43.
- The stylesheet lint is on stylelint 17, with `stylelint-config-standard` 40. Five rules the new
  config adds are off: four misread Less, and one would rewrite colours Less computes. The two that
  report deprecated CSS are on, since the stylesheet replaced what they found (see Styling). The lint
  change itself left the compiled CSS unchanged.
- eslint-plugin-react-hooks is on 7, and the React Compiler's rules it adds are on. What they found
  is fixed. `Dropdown` and `InputNumber` no longer copy a prop into state through an effect, so a new
  list of options, or a new value from the form, no longer renders the old one once more first. A pie
  chart's tooltip looks up its slice as it renders. Nine components no longer read or write a ref
  during a render: what a handler needs from the latest props is stored after the commit, and a value
  fixed at mount is state. Three findings are suppressed, each with the reason the rule is wrong
  there. `react-hooks/refs` is off only in `TableView`, `Tabs` and `StandaloneTabs`, which hand their
  renderers one object kept current during the render, as the class instance they replaced did.
- Dependabot proposes updates every week, of the development dependencies and of the GitHub Actions
  CI runs: a week's minor and patch updates in one pull request, each major in its own. Major
  versions of React and ESLint are held back, with the reason beside each in `.github/dependabot.yml`.
  The majors of packages that can only move together arrive as one pull request per family: the form
  stack (`final-form` 5 is what `react-final-form` 7 and `final-form-arrays` 4 need) and Babel.
- jsdom's selector engine, nwsapi, is on 2.2.28, which matches `:focus-within` as browsers do; 2.2.23
  answered it false even with focus inside. The dropdown's CSS contract now counts the four
  `:focus-within` rules Chromium applies to the open, focused dropdown. Nothing it renders changed.
- The suites no longer install a stand-in `fetch` before they render a document. 41 did, because the
  engine read the global while it built its actions; it reads it when the `fetch` action runs now. Four
  still install one, for what they do with it: three run that action, and one renders the demo's tabs,
  which load their pages with it.
- The code that neither the library nor the demo uses is gone: 212 exports, 202 of them in the
  internal utilities, and three files, two unused and one empty. What the two builds use was
  measured with webpack, and each module walked from there, until a pass found nothing more. The
  tests of the deleted helpers went with them, and six demo example files that no page showed. The
  bundle is 1.6 KB smaller, from module-level statements that kept dead helpers' data in it; what
  it renders is unchanged. What that sweep left for the owners went later: eight environment flags
  nothing read, the `webstudio` example pair, the engine's re-export of the form registry, and 26
  exports nothing outside their module imports.
- The browser checks drive the views a user acts on that only jsdom covered: the date input's
  calendar, the popup, the slider, a toggle, a checkbox, the dropdown by pointer, table sorting and
  pages, and progress steps, 16 tests against the production demo build. `e2e/view-coverage.js`
  names, for each of the 37 views, the tests that drive it or why none needs to, and a check keeps
  it complete.
- Four tests guard what the form stack's next major would break. A value the user entered survives a
  tab switch away and back, shows in a field bound to the same name that mounts later, and survives
  its table's remount; and `AutoSave` saves the first change under StrictMode. They pass on the
  installed `react-final-form` 6.5.9 and fail on 7.0.1, which sets a field that mounts with no state
  in final-form back to its initial value (final-form/react-final-form#1095, whose fix is not
  released). The upgrade waits for that fix.
- CI checks that the standalone stylesheet the demo site carries, `public/static/ui-render.built.css`,
  is what `npm run build-css` writes. It is committed, and nothing rebuilt it when the styles changed.
  Its first run found the copy a change behind: the three deprecated CSS features replaced under
  Styling had not reached it, and they do now. `npm run build-css:check` names a failure and the
  command that fixes it.
- The browser tests run in Firefox and WebKit too, the engines of the other browsers the hosts
  support, in a CI job that does not gate yet. Every test passed in both, with one exception: WebKit
  on macOS gives a button focus neither by a click nor by Tab, as Safari does, so the two tests that
  rely on it skip that check there.
- The browser tests run on React 19 as well as 18: the demo is built on the React 19.3.0 the jest leg
  uses, and CI runs the Chromium suite against it. A test checks which React each run renders with, so
  a run that quietly fell back to 18 would fail rather than pass.
- CI loads the published package in a browser: the packed tarball, bundled by a throwaway application
  with its own React, beside the published stylesheet. A test checks that it renders and responds, and
  that the stylesheet styles the widget and nothing of the page around it.

#### Fixes

- **A `showIf` that reads a field of a `useForm` block follows it.** A `Data` block with `useForm` has a form of its
  own, and a document renders on changes of its own form only: a node beside such a block, or in another one, whose
  `showIf` read one of the block's fields did not render as it changed. 0.34.x showed and hid such a node only where
  the host rendered again on `onDataChanged`, and never for a host that renders once. Every host sees it follow the
  field now, and a node that read a field of a block that goes decides again without it. A keystroke in the block
  costs a node that reads another field a lookup, not a decision. Such a node shows or hides at most eight times on
  what one task of the page changes, which stops a block under it that decides it the other way from flipping it for
  ever. A host's test that shows and hides one more often between two runs of its timers sees it stop at the eighth:
  let the timers run between steps, as a browser does between a user's changes.
- **A `showIf` in a list's items or in a popup follows the field it reads.** A node in a `List`, an
  `ExpandList`, a `TabList` or a popup decided its `showIf` when it rendered, and they render their
  content only when their own props change: typing in the field the `showIf` reads left the node as it
  was. A host that renders again on `onDataChanged` saw such a node show, and not hide again when the
  field went back to what it started as. Such a node now follows the form its fields are in, and
  renders again when the answer changes. A change of another field costs it a lookup, not a decision:
  in a 50-item list, a keystroke elsewhere decides nothing and renders none of the items, as before.
- **An upload that refuses a file says why, in a popup.** It refuses a file larger than its `maxSize`, and a
  drop with no file of a type its `formats` take. The popup that says so, `Maximum File Size Exceeded!` or
  `File Upload Failed!`, never opened: the upload gave it its title and message and left it closed, and the
  user was refused without a word. 0.34.x did the same. Now the popup opens, and a drop that holds one file
  too large is still refused whole. An upload inside a popup showed the message before, in place of that
  popup, and still does.
- **A date field keeps text that is no date, and says `Invalid date`.** rc-picker reads what a user types strictly,
  in the display format, and hands on only a date. A field left with `11-31-2021` or `02-29-2021` showed the date it
  had again, or nothing: an empty required field was wiped and said `Required`, and a field with a date went back to
  it and said nothing. Now the field keeps the text and shows `Invalid date`, required or not, a built-in phrase a
  host translates as `ui-render:INVALID_DATE`. Its value stays the date it had, or none: that is what `getFormData`
  returns, and a submit, an `onApplyPeriods` and a table's Add send nothing while the error shows. The host's
  `getValidationErrors` hears the message as the field shows it. The error goes once the text is a date, typed or
  picked in the calendar, and the `reset` action shows the value again in place of the text.
- **A date typed and left by a click is kept.** Only Tab and Enter kept a typed date: leaving the field by a click
  anywhere else put the date it had back. The field handed rc-picker a new moment of the same date whenever it
  rendered, as it does when it is left, and rc-picker dropped the date it had not confirmed yet.
- **Emptying a date field's text empties its date.** The date came back once the field was left. A required field
  now says `Required`.
- **A date picked in the calendar is handed on in English digits.** Where moment's global locale writes other digits,
  such as `ar`, a date picked in a date field's calendar was handed on as it wrote itself, `٢٠٢٤-٠٣-٢٠`, and that is
  what the data held. It is `2024-03-20` now, whatever the locale, the field's own included.
- **A background class in a header's `classNameHeader` colours the header cell.** `classNameHeader`
  puts its classes on the `th`, and the stylesheet gave every `th` the header colour with a rule that
  outweighed any background class, so the cell stayed grey. Only a class in the header's `className`
  took effect, and it goes on the label inside the cell: beside a label on two lines, its colour was a
  band with grey above and below it. The header colour is now as specific as `th` alone, so a
  background class in `classNameHeader` paints the whole cell, however many lines a label takes, and a
  header without one keeps the header colour. **A header whose `classNameHeader` already names a
  background class changes colour,** since 0.34.x ignored it. A header your own stylesheet colours can
  change too: a rule after ours now applies from the specificity of `.ui-render th`.
- **A `showIf` in a table's add row reads that row's fields.** The row a `renderExtraItem` declaration
  renders has a form of its own, whose fields are named by the row's place, such as
  `dataKind.items[1].kind`. A `showIf` reads the document's forms merged, and the merge put that form's
  values at the row a second time, so a field the row gated on another of its fields never showed. The
  row is read where its fields put it now, and two other cases of that merge are fixed with it:
  - A table row that a `useForm` declaration gives a form. An edit in it put a copy of the table inside
    the row in `getFormData`, and a `showIf` in the row read the row as it was.
  - The rows of a table whose rows hold another table, with an add row that has a form. In a document
    with more than one top-level key, what a `showIf` reads held none of the outer rows, so a field
    gated on one of them never showed.
- **The scrollbars inside the widget are 8 px thick, and a host's rule can change them.** In Chrome, Edge and
  Safari, whatever scrolls inside the widget, such as a table wider than its container, had bars 3 px thick, too
  thin to grab. They are 8 px now, with the same rounded thumb, measured in Chromium 153 and WebKit 26.6. Their
  rules were `!important`, so a host could restyle the bars only with an `!important` rule of its own; now a rule
  after our stylesheet does it without one: `.ui-render ::-webkit-scrollbar { width: 12px; height: 12px; }`. A
  styled bar is no overlay, on macOS either, and takes its room from the content it scrolls: 5 px more than it
  did. Firefox does not read these rules and draws the system's bars, as before.
- **A table with `highlight-1-last`, `highlight-2-last` or `highlight-3-last` highlights its own last rows.** An
  expanded row shows its content in a row of its own below it, and the rule counted that row as one of the last:
  expanding one of them highlighted its content, all of it drawn bold, in place of a row of the table. The rule also
  reached the rows of every table nested in a highlighted one, and highlighted the last of them. Now a table counts
  only its own rows, and not the content rows, which carry the class `app__table__expansion`.
- **A table's add row no longer takes the `highlight-N-last` highlight.** The add row a `renderExtraItem` renders
  comes after the table's rows, and the rule counted it as one of the last: with `highlight-1-last` the add row was
  drawn bold and the last row of data was not, and with `highlight-2-last` it took one of the two. Now the add row
  carries the class `app__table__add-row`, and the rule leaves it out, as it does an expanded row's content row.
- **A table header without a `label` no longer shows its `id`.** A meta that leaves the label out to
  mean a blank header showed the column's technical name there instead, such as `Description`. Now
  it shows no text, and the `id` stays as hidden text for screen readers (Accessibility). This is
  meta contract version 2. A header with a label, `children` or `renderHeader` shows what it did, and
  so do a table without `headers`, which shows the keys of its first row, and a matrix table's group
  row. A matrix table's other columns are copies of its `headers` and follow them. A header row whose
  headers are all blank keeps its height. The demo's `ratingDetails` example showed `""` in such a
  header, a label of two quote characters, and declares none now.
- **A table header is translated once, by its own document.** Its label was translated twice: by
  the document's `translate`, then by the `translate` of the last document constructed on the page.
  Its `children`, and the `id` it showed without a label, were translated once, by that last
  document's. A translator that does not leave its own output as it is, such as one that marks a
  missing key, showed the wrong text, and so did a page with two documents and two translators.
- **A pie chart translates with its own document's `translate`.** Its centre, its legend and its
  tooltip took the `translate` of the document constructed last: on a page with two documents, a
  slice added to the first one's chart after the second one mounted had its name translated by the
  second one's function.
- **An upload with no `label` reads `Upload File` on hover.** It read `Upload File File`.
- **An upload shows the `label` a meta gives it as it is given.** Where it took several files, its drop
  zone put the label in the English plural, `documents` for `document`, and a translated label took the
  English ending too.
- **A field's validation message, an `AutoSubmit` loader and an upload's hover text translate with their
  own document's `translate`.** The loader and the hover text took the `translate` of the document
  constructed last, and a validation message was translated a second time with it. On a page with two
  documents, the first one's showed the second one's translation.
- **A value a renderer shows, a tab's title and a table cell translate with their own document's
  `translate`.** Their `Text` is handed no translator, and took the `translate` of the document
  constructed last: on a page with two documents, the first one's `Yes` read in the second one's
  language once the page rendered again.
- **A host's render that hands a document the same props renders none of it.** The widget's provider
  made new context values on every render, so every `Text` and every node of the document rendered
  again whenever the host did: the 52 texts of a 50-row table with a column of text, on every render
  of the host. They render when what they show changes now.
- **`onApplyPeriods` sends nothing while a field shows its validation error.** It sent the table as it
  was: a user emptied a required number field, the field showed `Required`, the host's
  `getValidationErrors` heard it, and `apiCalls.updateData` received the row with `""` in it, where a
  submit in the same state reached no `onSubmit`. Now nothing is sent while a field the user can
  change shows its error, once it is touched or changed, and nothing new is shown: the field's own
  message is what the user sees. An error the field does not show yet holds nothing back, and the
  field is not marked touched. The action does not validate as a submit does. A column the host
  computes in its answer, declared disabled and required, is empty in a row the user has just added,
  and no submit gets past it; it does not hold this action back, before or after a failed submit has
  shown its error. A readonly field does not either, nor does a table's draft row, which the action
  does not send.
- **What a user types in a table's draft row is not data until the row is added.** The draft row, the
  one a `renderExtraItem` declaration renders, has a form of its own, and its values were merged into
  the document's wrapped in their path a second time. Typing in it without pressing Add put one more
  row into `getFormData`, `{ dataKind: { period: [null, null, { startDate }] } }` in the demo's
  `tableForm`, and `onApplyPeriods` and an upload sent it. In a table with no rows, a submit sent what
  was typed as a row. None of them sees it now, and Add puts it in the rows, as before. The host still
  hears the draft row's validation errors, and its own checks still read the rows: a period that
  overlaps one shows `Periods cannot overlap` there.
- **A field's message in a tab bar no longer moves the tabs.** A field in `childrenBeforeTabs` or
  `childrenAfterTabs` showed its validation message in the bar's row, so the row grew while the message showed:
  the tabs, which the row stretches to its height, grew with it, and a label centred beside the field moved down
  by half the message. The message now takes no room in the row, and the row makes room for it below while it
  shows, so the tabs keep their size and the label its place. The bar still grows by the message, as it did.
- **A date field mounts its calendar picker when it is needed.** A closed rc-picker cost about as much as the rest
  of a 200-row period table. A date field now renders what rc-picker renders for a closed field, the same element
  with the same attributes, until it comes within 200 px of the viewport, a pointer comes over it, or it takes the
  focus. Then rc-picker takes its place, and a click or a key reaches it as before. In Chromium, the 200-row period
  table mounts in 150 ms instead of 251. The pickers of the rows a user scrolls to mount as they come near, so a
  scroll through the whole table does the work its mount no longer does, a few milliseconds a frame. Where there is
  no IntersectionObserver, as in jsdom, the picker mounts before the first paint, so a host's tests see rc-picker as
  before.
- **Fields that go on their own cost the form one pass.** An Expand's content goes when its collapse's animation
  ends, and a table's rows go when they collapse or when a host's data has fewer of them. Nothing mounts then whose
  node would bracket the fields that go, so each one validated every field left, as a closed popup's did. `Expand`
  and the table bracket them now. In Chromium, collapsing an Expand that holds a 200-row table beside 200 required
  fields takes 124 ms instead of 535: 8 to 11 ms of it is script, and the rest is the frames of the animation. On
  React 16 these fields still go one by one.
- **Fields that mount or go later cost the form one pass in two more cases.** react-final-form's probe of a
  field's first render validated every field in the form while validation ran, once for each new field: in
  Chromium, showing a 200-row table beside 200 required fields took 153 ms, and takes 98. A popup's fields
  went one by one when it closed, each validating every field left, since nothing mounts then whose node
  brackets them: the dialog brackets them now, and closing a popup that holds such a table takes 27 ms
  instead of 447. On React 16 a popup's fields still go one by one.
- **A number shown with decimals is formatted by a formatter made once.** `renderFloat`, which the
  `Currency`, `Float`, `Double5` and `Percent` renderers and `Counter` show numbers through, formatted
  each fraction with `toLocaleString` and its options: a new `Intl.NumberFormat` for every value, 9.65 µs
  a value in Node 24's V8. It keeps one formatter for each count of decimals now, at 0.24 µs a value, and
  shows exactly what it showed.
- **Fields that mount after the first render no longer tell each other of themselves one by one.** A tab
  switch, a `showIf` that flips, a popup that opens or a row that expands registered its fields one at a
  time, and each one published the state of every field before it and, with a validator, validated them
  all. Each field that went did the same. In Chromium, a switch to a tab holding a 200-row table of two
  fields per row took 241 ms, and a switch away from it 232 ms. An engine node now brackets the fields
  that mount with it, and those that go in the same commit, as a tab's old content does, or with its own
  `showIf`, and the form tells every field once: 78 ms and 39 ms. Fields that go on their own, as a closed
  popup's do, still go one by one, and so do all that go on React 16.
- **A document's fields no longer tell each other of themselves one by one as it mounts.** While a
  document's first render registered its fields, each one published the state of every field registered
  before it, so the mount's cost grew with the square of its fields: about half of the mount of a 200-row
  table of two fields per row, in Chromium. The fields register quietly now, and every field and the form
  hear once, when the form starts validating. Such a table mounts in 88 ms instead of 179, and a 200-row
  period table in 239 instead of 336. A field that goes later still tells the form's listeners, as it did.
- **A pick in a Select, or a document's first edit, no longer renders every field again.** A document
  built its whole meta anew for every new state, and two writes made that common: a named Select with no
  `onChange` of its own writes its pick into the state, and the first edit writes `canSave` there. Every
  Select, and every field that takes an object or a function, rendered again for each such pick and for the
  first edit: all 101 Selects of a form, for one pick. The meta is kept now while the state holds what it
  read: the `{state.x}` its names read, the data, the currency. A pick that a template reads still builds
  it anew, and the fields that depend on it follow.
- **A field in a table cell no longer renders again on every render of its table.** The table built each
  row's cell anew on every render, so whatever a cell's field took as an object or a function was new each
  time, such as a Select's options or a handler with arguments. In a 200-row table, each edit and each blur
  of a text cell rendered all 200 Selects of another column. A row's cell is kept now while the row is
  called with the same value, index and props.
- **The objects and arrays in a handler's `mapArgs` are filled in afresh on every call.** They were filled
  in place, so from its second call on, a handler received its first call's values instead of its own.
- **A Select outside a table no longer renders again on each change of its document.** Its options were
  mapped through its `mapOptions` on every render, and many Selects have one, so it was handed a new list
  each time: in a form of 100 Selects, every edit and every blur of another field rendered all 100. The
  mapped list is kept now until the options or the mapping change, and so is the handler a stable-value
  Select's `onChange` is wrapped in. A Select in a table cell still renders with its table, whose cells
  are built anew on each render.
- **A field with `autoSubmit` or `removable` no longer renders again whenever another field changes.**
  Each wrapped the field's own handler in a new function on every render, so such a field rendered
  again on every change in its document, a blur included, and three times at mount: 200 fields for one
  edit of another column in a 200-row table. The same handlers give the same function now. The field
  still submits on a change, and clears, as it did.
- **A number field with `min` or `max` no longer renders again on each change of its document.** Its
  bounds wrapped the field's `validate` in a new function on every render, and a field takes it as a
  prop: every such field rendered again on each change, a blur included, which was 400 fields for one
  blur of a 200-row table of two bounded columns. The same bounds over the same rule give the same
  function now. They check what they checked, in the same order, with the same messages.
- **A table that checks its periods with `notWithinRange` no longer slows down with its rows.** Two
  things made each change cost in proportion to the rows. The validator a field's `verify` composes was a
  new function on each render, so every date field rendered again on each change, a blur included: 402
  fields for one blur of a 200-row table. And final-form validates every field on a change, and the rule
  computed every form's whole state for each field it checked: 400 times for one edit of that table. The
  same rules give the same validator now, so an edit or a blur renders the field it touched; the rule
  reads the form being edited from the values final-form hands it, and keeps the rows it merged until a
  form's rows change. In jsdom, an edit of that table took about 960 ms and takes about 115, and a blur
  took about 510 ms and takes 80 to 145, where the table without the rule takes 70 to 85 for either.
  The same rows overlap as before.
- **A popup's title, message and Ok are translated by the document that opened it.** They took the
  `translate` of the document constructed last: on a page with two documents, the first one's popup
  showed the second one's translation around its own content.
- **A field named through `__proto__`, `constructor` or `prototype` can no longer delete a member of
  `Object.prototype`.** Removing a field's value walks its name as a path, and the walk refused those
  keys when writing but not when deleting: an upload field named `__proto__.toString` deleted
  `Object.prototype.toString` for the whole page. Deleting refuses them now too.
- **A `Checkbox` with no `onChange` can be clicked.** The view is presentational and reads no form value, and
  a meta may leave its `onChange` out; a click then threw a `TypeError`. It now reports nothing: an
  uncontrolled box toggles, and one given a `value` keeps it. The packed package's browser test found it.
- **An empty field with `format: 'uppercase'` renders.** final-form formats an empty field's
  `undefined`, and the `uppercase` normalizer called `toUpperCase` on it: the field's render threw, and
  the renderer showed its failure in the field's place. A value that is not a string is left as it is.
- **`onError` hears from the documents a `Data` node nests.** The engine creates such a document and
  gave it no `onError`, so a node that failed to render inside one was reported on the console only,
  against what the prop promises. A nested document now reports to the closest `onError` up its parents.
- **The `form` prop is described as what it does.** Its type said the document renders inside
  `<form onSubmit {...form}>`. The document a host mounts has had no `<form>` around it since 2025-03, so
  Enter in a field submits nothing, and that stays. Only a document with no content still had an empty
  `<form>`, and it has none now either. A document a `Data` node nests renders inside its own, as before.
- **A calendar opened inside the popup is above it by its own `z-index`.** rc-picker mounts the
  calendar in `<body>`, outside the popup, and gave it none: it was above the popup's 1000 only while the
  shell's `fade-in` animation, which runs `forwards`, made the shell a stacking context. Without that
  (measured in Chromium, with the animation removed) a click on a day landed on the dialog. The calendar
  has `z-index: 1050` now, and the `popupContent` example's popup holds a date field.
- **A meta `onFocus` or `onBlur` is an action, and no longer breaks the field it is on.** Neither was
  resolved: the string form reached the input as a string, and a focus threw `onFocus is not a
  function`; the object form replaced the field's own handler, so a blur no longer marked the field
  touched and its validation error never showed. Both resolve as `onClick` does now, by name or as
  `{name, args}`, and a field calls them after its own handling, with what the input passed it. The
  schema and the published types declare them.
- **Every form of the `Currency` renderer prints the document's currency.** Only `{"name": "Currency"}`
  at the top of a `render*` attribute read the meta's `currencyCode`: the string form `"Currency"`, and
  both forms inside a `values` map, printed `$` whatever it was. A code other than `USD`, `EUR` and
  `GBP` printed no symbol at all, and prints itself now (`JPY` before the amount). A `symbol` the object
  form gives is printed rather than replaced. **This changes rendered output** for a document whose
  `currencyCode` is not `USD` and that uses those forms: `$` becomes its currency's symbol.
- **`Float` and `Percent` without `decimals` round to an integer.** They trimmed the value to its
  integer part, which only `truncated` is meant to do: 18.75 % printed `18%`, where `decimals: 0` printed
  `19%`. **This changes rendered output** wherever such a value's fraction is a half or more; in the
  bundled examples, two cells of `ratingDetails` (18 → 19) and two of `rowListRelativeData` (2 → 3).
- **`defaultValue` shows in a field with no `format` as well.** final-form formats an unset value as
  `''` unless the field has a `format`, and only `undefined` counted as unset, so the default showed
  only in a field with a `format`. It shows in any unedited field the data leaves unset now, and is
  still never stored. A `''` the data gives is a value: the default stays out of that field.
- **`'hh:mm'` is no longer suggested as a normalizer name.** Its normalizer was deleted in 2022 and the
  name resolved to nothing since: a field with `format`, `normalize` or `parse` set to `'hh:mm'` was
  left as typed, and still is. The schema, the published types and the engine's own list no longer
  name it; the schema and the types still accept any string, so a meta that uses it stays valid.
- **A handler at the root of a `render*` view definition gets its row.** In
  `renderCell: {view: 'Button', onClick: {name: 'popupOpen', args: ['edit.{index}', …]}}` the `{index}`
  stayed as written: the root's handlers were bound once, outside any row, while those of the nodes
  nested in it got the row's index and value. They get the row too now, when the caller passes one (a
  table cell does). A root-level popup template opened this way with no `relativePath` now prints the
  engine's warning that its fields bind at the root, as it always did when the button was nested.
- **`colGroup`'s pinned columns pin columns in the default layout.** A body cell looked its pinned
  style up by its row there: every cell of the first row took the second column's style, and no cell of
  the first column was pinned. Cells are looked up by column now, and the header of a pinned column is
  pinned with it. The vertical layout, where the lookup was right, renders as before.
- **An input's `info` text is classed `info`.** The text, input, number, date and dropdown fields
  classed it `into`, which no rule selects, while its `error` sibling is classed `error`. **This changes
  how it looks**: it was the body text colour (`#444`), and is the info colour now (`#1570b4`), as an
  error is the error colour.
- **`readonly` on a layout node stays off its element.** A field reads `readonly` as a prop; a container
  spread it onto its `<div>` as it was, and React warned of an invalid DOM property in development. The
  DOM boundary strips it from containers now, with `name` and `label`; a field still gets it.
- **A document renders where there is no global `fetch`.** The `fetch` action read the global while a
  document built its actions, so where there is none, in jsdom or an older server, the render threw a
  `ReferenceError` before anything showed. The global is read when the action runs now, which also lets
  it call a polyfill installed after the document was built.
- **The "Upload: variants" example shows its read-only case.** A read-only upload renders only while
  it holds a file, and the example's data gave it none, so the case showed a title and nothing under it.
  Its data gives it one now, and a line under the title says why it is there.
- **A checkbox's label checks its own box when another box has the same label.** A `Checkbox`
  with no `id` takes one from its label, so two with one label in a document had the same id, and a
  `<label for>` finds the first element with it: in the `popupContent` example, Expand All in the
  popup checked the box behind the popup. The first box in the document keeps the id it always had;
  another takes the next free one, `checkbox-Expand-All-2`, once it is in the document. An `id` the
  meta gives is used as given.
- **An `Image` given only a `name` loads from the host's `/static/images/`.** Every release from
  0.32.4 resolved it to `undefined/static/images/<name>`, a page-relative URL that 404s in every host:
  the library build fixes its environment when it is built, so no homepage reaches it, and the
  homepage prefix was applied anyway. The prefix applies only when a homepage is set, which in the
  published build it never is. A host that serves the images elsewhere sets `path` or `src`.
- **A date the field reads leniently no longer prints Moment's deprecation warning.** A stored date
  in a shape the configured format does not cover, such as `2026-1-2`, still renders, read the way
  Moment read it; the first one printed Moment's deprecation warning to the host's console. The
  same steps run one by one now, without it.
- **A template popup, a table with a section divider, and a `Text` around a DOM element no longer
  log React warnings in development.** The popup's items and the divider's cells had no `key`, and
  `Text` handed its translator to an element such as a `<span>`, where `translate` is an HTML
  attribute. Found when the test suite started failing on console output.

- **Two `UIRender`s on one page keep their form data apart.** Every document read the forms of
  every document on the page: what `getFormData` hands the host, what `showIf` tests, what an
  upload sends, and the rows a submit and a cross-row validation read. With two independent
  documents on a page, each found the other's fields in its own data. A document now reads its
  own form and those of the documents nested in it. Its validation errors go to its own
  `getValidationErrors`, where 0.34.x sent every document's to the callback of the last one
  constructed with one. And its popups open in its own wrapper: 0.34.x looked the popup root up by
  id, so every document's popups opened in the first wrapper on the page.
- **An edit in one document no longer swallows an edit in another.** What a document does once its
  user stops typing, telling the host through `onDataChanged` and updating `canSave`, ran on one
  timer for every document on the page. Edits in two documents within its 300 ms ran it once, for
  the second: the first document neither told its host nor updated its `canSave`.
- **A field with `autoSubmit` submits once for the changes made within its delay.** Each render
  built the field a timer of its own, and a change renders, so two changes within the delay
  submitted twice.
- **A form whose host passes no `onSubmit` no longer prints its values.** The fallback was
  `console.warn`, so a submit wrote every value of the form to the browser console of a
  production page. It does nothing now.
- **The `localDraft` row of a `Data` block is translated, and renders the fields of every column
  layout.** It used the translator from before any document set its own, so its labels,
  placeholders, errors and Add button were never translated; it uses its document's now. It looked
  for fields inside `VerticalLayout` and `Col3`, which is not a view name, so the fields of a `Col`
  or a `Column` were left out of the row.
- **A malformed `metaVersion` is reported as a warning.** `validateMeta` reported it as an
  `error`, the severity it keeps for shapes the renderer fails on, although the renderer ignores
  the value.
- **`padding-top-largest`, `padding-bottom-larger`, `padding-left-larger` and `no-margin-h`
  exist.** The styles guide lists them with their families, and the stylesheet lacked them, so a
  meta that used them got no spacing.
- **A `Select` or `Dropdown` with its options written in the meta renders.** Declared as the
  configuration docs show, `options: [{ text, value }]` with a `name` and no `onChange`, it failed
  to render: each option was mapped to itself as its text. Such a list is now used as declared, as
  `Input` with `type: 'select'` uses it, so each option keeps its own `value`.
- **A click on a controlled `ProgressSteps` is no longer lost.** With `activeIndex` bound to
  state, any render of the document within 50 ms of the click, new `data` from the host for
  example, dropped it. Only a change of `activeIndex` itself supersedes a click now.
- **A paginated table follows its rows when they shrink.** When fewer rows arrived than the chosen
  page needed, for example 12 rows with page 3 of 25 open, the table showed no rows while its
  pagination marked the last page as current. It now shows that last page.
- **An upload that names no file formats renders.** A `view: "Upload"`, or an `Input` with
  `type: "file"`, declared with neither `formats` nor a `fileType` that names a known preset threw
  while rendering, so the node showed the render-error diagnostic instead of a drop zone. It now
  renders and accepts any file, and its hover hint names no formats.
- **A `float` Dropdown keeps its label above the selected value.** The wrapper never marked a
  dropdown with a value as completed, so the stylesheet's completed state did not apply: the
  label of a `float` dropdown fell back over the selection it named. An empty selection and a field with an error are still not completed.
- **`validate: 'password'` no longer throws on a server without a strength checker.** In a
  browser, the check is skipped until zxcvbn loads. On the server it threw
  `TypeError: Active.passwordCheck is not a function` unless the host had assigned one; it is now
  skipped there too, and a checker the host assigns is used as before.
- **The validation-errors summary is headed "Please complete:".** `validationErrorsTooltip`
  rendered "Untranslated" above the list, because the phrase was defined in a file nothing loaded.
- **A Table with `colGroup` no longer logs React's missing-`key` warning** for each column.
- **`validate: 'maxLength'` validates.** The name was registered as the length *factory* rather
  than a validator, so every value failed: a form field declaring it could never be submitted, and
  a table draft row could never be added. It now means at most 100 characters, the factory's
  default.
- **A popup field bound by `name` shows the row the popup was opened from**, as the Popup
  documentation says. A `Text` named after a row field rendered nothing in a popup declared inside
  the row, and the whole row object — which React rejects — in one opened with a row scope.
- **A touched field keeps its error when its tab is switched away and back.** final-form forgets
  a field's touched state when the field unmounts, and the renderer's own memory of it lasted a
  single render, so on a form nobody had edited yet an error the user had already seen vanished.
- **Two more internal keys stay off the DOM:** `meta`, which every popup item carried as
  `meta="[object Object]"`, and the `@class` tag OpenL's serializer puts on every meta node, which
  React reported as an invalid attribute name on each one.
- **Three development warnings are gone:** `InputNumber` no longer rejects the `error={false}`
  every field is handed before the user interacts with it, and a nested `Data` document no longer
  reports its `formProps` and `instance` as missing — it shares its parent's form, by design.
- Rendered markup no longer carries three junk artefacts. An `Expand` view without an `id` in its
  meta emitted the literal attribute `id="undefined"`, repeated on every such view in the
  document, so a `<label for>` pointing at one could only ever resolve to the first. Table cells
  were given a `-last` class suffix whether or not they were part of a pinned (sticky) column run
  — the suffix only means anything on `sticky` — which produced the classes `undefined-last` and
  a bare `-last` on 210 cells. Pinned-column styling is unchanged; only the junk is gone.
- Rendered markup no longer carries the internal `currencyCode` value as an HTML attribute.
  The engine hands it to every node so value renderers can choose a currency symbol, but most
  views never read it, and it was reaching the page as `currencycode="..."` on `div`, `span`,
  table cells and inputs — 331 occurrences across 33 of the 38 bundled examples — which React
  also reported as an unrecognised DOM prop on every render. It is now stripped where views are
  resolved, and passed explicitly to the two that consume it. Currency formatting is unchanged.
- **Rendered markup no longer carries the renderer's internal props as HTML attributes.** The
  same defect as the `currencyCode` entry above, but on the other path — the one taken by value
  renderers a `render*` attribute selects (`Float`, `Percent`, `Double5`, `Currency`) and by any
  meta attribute no view consumes. Across the 38 bundled examples the page was emitting `data="[object Object]"`
  (40), `_data="…"` (40), `symbol="$"` (23), `view="…"` (15), `index="…"` (8), `label="…"` (6) and
  `_comment="…"` (2 — the meta author's own note, rendered into the page). All are now zero.
  None of them produced a console warning, because React does not report an unknown *lowercase*
  attribute; they were only visible in the markup.
- **`name` is now emitted only on form controls.** It is the field-binding path a form control
  must carry, but it was also reaching `<table>`, the dropdown's wrapper `<div>`, the upload drop
  zone and any layout `div`/`span` that happened to carry a data binding — 108 of the 165
  occurrences in the bundled examples. The 57 that bind a real field are unchanged, and every
  form value still round-trips into the submit payload exactly as before. **If your application
  or your tests select these elements with a `[name="…"]` CSS selector, use a class, an id or a
  role instead:** a form control such as an `input` keeps its `name`, but a table, a layout
  element, the upload drop zone and a `Select` or `Dropdown` field have lost it: the select's
  wrapper carried the field's only `name`. Find a select by `[role="combobox"]` and its label, and
  give one with no `label` an `id` or a `className` in its meta.
- Both of the above are enforced at one place — a named list of engine-internal props applied
  where a component hands props to a DOM element — so adding an internal prop to the engine no
  longer means auditing a dozen components, which is how this leak returned four times before.
  Every component that can be reached from a `meta.json` and hands props to an element is
  covered; components nothing in a meta resolves to are not, and become covered the day they
  are wired up. Nothing else about the rendered markup changed:
  measured attribute-for-attribute against the previous DOM baseline of all 38 examples, every
  element, every `class`, every `id` and every piece of visible text is identical — the diff is
  the removal of those attributes and nothing else.
- A `_comment` attribute anywhere in a `meta.json` is now dropped before rendering, the same way
  `$schema` and `metaVersion` already were, so annotating meta for the next author costs nothing.
  Unlike those two it is not declared in `meta.schema.json`, so an editor will not suggest it —
  it is accepted rather than advertised.
- Upload no longer hands the host a blanked-out drag event on React 16. Its drag focus/blur callbacks
  run after the component re-renders, and React 16 recycles event objects once the original handler
  returns, so an application reading `type` or `target` from the forwarded event saw `null`. The event
  is now retained explicitly before being forwarded. React 17 and later were never affected.
- A popup can no longer be bound to the wrong table. When a popup opened from a table row could not
  determine which table it belonged to, the renderer guessed by looking for two specific field names
  in the data and adopting whichever it found — so an application that happened to use one of those
  names could get a popup wired to an unrelated table, and the user's edit was written into that
  table's row. The guess is gone. A popup declared inside the row is still scoped automatically; a
  popup declared outside the table states its scope with `{relativePath: '<table name>'}` in the
  `popupOpen` arguments, and an unresolved scope is now reported in the console instead of guessed.
  See the Popup section of the configuration docs.
- Popups declared from an interpolated template no longer fail silently when the template's local
  data is the row array. The row-extraction step read a variable declared further down the same
  block, which threw before the popup could open.
- Demo API errors now surface the server's message. When an error string carried no recognizable
  message payload, the demo's response interceptor threw while parsing it and reported that
  failure instead of the original error.
- An `Image` given a `src` but no `name` no longer crashes the render. The alt text was derived from
  the file name unconditionally; it now falls back to an empty alt, which is the correct value for
  an image with nothing to describe.
- `Dropdown` no longer writes `currencyCode` and `onDataChanged` onto the rendered element. The
  renderer hands those to every view; Semantic forwards anything it does not recognise to the DOM,
  so React reported an invalid attribute and an unknown event handler on every page with a dropdown.
- A `Dropdown` option declared without a value can now actually be selected. Its value was being
  rewritten to the string `"null"`, while the cascading reset used the option's text — so the two
  never agreed and the control showed nothing selected. Such an option now carries its text as its
  value, which is what the reset already assumed.
- **An upload's answer becomes the document's data.** Every 0.34.x release threw it away: the
  `upload` action cleared the file input through the drop zone's `fileInputEl`, which the in-house
  drop zone of 0.34.x did not expose, so it failed with a `TypeError` in the console after
  `apiCalls.uploadFile` resolved. Now a non-empty answer replaces the data and restarts the form
  with it, so an answer that is not the full data, such as a receipt, wipes unsaved edits and every
  key it lacks. Resolve `uploadFile` with the full data, or with nothing (`undefined`, `null`, `''`
  or `0`) to leave the data as it was.
- **An upload that takes several files hands the host every one.** `apiCalls.uploadFile` was handed
  the first file picked, and no other. It is handed all of them now, as a third argument, and still
  the first as its second, so a host written for two arguments sees no difference. The published
  types declare the third.
- **An upload leaves a nested file field out of the data it sends.** `uploadFile` is handed the
  form's values without the file field, but only a top-level field was left out: one named
  `attachment.file` was sent as well, as `[{}]`, which is what a `File` turns into as JSON.
- **A download that fails says why, and the widget stays.** The popup it opens took what the
  download failed with as its title, as it was. `fetch` fails with an `Error`, a host's call can fail
  with a `Response`, and React renders neither, so the widget was replaced by the error `Objects are
  not valid as a React child`. The title is the error's message now, or the answer's status, such as
  `404 Not Found`, and the popup still reads `Download Failed!`.
- **A `download` action saves the file under its second argument.** With
  `{name: 'download', args: ['<file>', '<save as>']}`, the host's `downloadFile` is asked for the
  first, and what it answers is saved under the second, when that is a non-empty string. The second
  had been ignored since 2022, and the file was saved under the first.
- **A download with no file name is named by the browser.** It was saved as `undefined`. The host's
  `downloadFile` is still asked for `undefined`, as before.
- **The error popup of `onApplyPeriods` shows the message of an answer that holds a `word:`.** Some
  APIs answer with bare keys, `{message: "Row is locked"}`, so every `word:` was quoted before the
  answer was read as JSON. That broke an answer that was JSON already wherever a value held one, such
  as a URL, and the popup showed the raw answer instead of its message. The answer is read as it is
  first now, and its keys are quoted only when that fails.
- **A popup template's key matches the ids it names, and no others.** `popupOpen` found the template
  of an id such as `edit.3` by reading each key as a regular expression, with `{index}` for a row's
  index and nothing else escaped. A `.` matched any character, so `a.b.{index}` also took `aXb.3`,
  and a key that is no valid expression, such as `list[.{index}`, threw, which broke the lookup of
  every id in the document. The rest of the key matches as written now.
- **The meta's `popup` action opens its popup.** It threw a `TypeError` on every call since 2025-04,
  so a button with `onClick: 'popup,…'` opened nothing, and nor did a `fetch` chain that ends in one,
  as the configuration docs show it. A first argument that is text is the title and the second the
  content, so `'popup,Saved,All changes are stored'` reads as written. In a chain, what the step
  before hands on is the content, and text after it the title. A button's click event is neither.
- Corrected the nested `dataKind` demo table metadata so it renders valid table markup.
- `popupOpen` actions receive the row index as context. `relativePath` is deliberately not
  forwarded: it outranks every other source when a popup resolves its field names, so a popup
  template declared outside the table was rebound onto the table's path and discarded its edit.
- Stopped both Tabs implementations from passing `onClick={false}` to the DOM.
- Date fields now forward blur events to Final Form and correctly leave focused state.
- Dropdown now preserves controlled numeric zeroes, normalizes color values from its live state, and retains the selected value for
  `onSelect` after rerendering.
- InputNumber now applies percentage/thousands formatting and parsing, honors uncontrolled
  defaults, preserves uncontrolled edits, tolerates an omitted `onChange`, and safely renders
  sticky placeholders and incomplete numeric input.
- Slider no longer reacts while disabled/readonly, navigates off-mark discrete values correctly,
  mutates neither frozen nor regular label options, and removes drag listeners on unmount.
- Readonly uploads are removed from keyboard tab order consistently with their disabled picker.
- Compact InputNative fields resize correctly for zero/empty controlled values and can enable
  compact mode after mounting; lazy Expand children now receive their documented component ID.
- Dropzone applies `accept` filtering to file-dialog selections, keeps disabled drag/input
  events inert, and balances nested drag enter/leave state after drops.
- PieChart sanitizes malformed/non-finite/negative data and keeps an open tooltip synchronized
  with controlled updates or slice removal.
- Nested `dataKind` append and range validation now tolerate malformed external state, normalize
  reversed peer ranges, validate the parent form API, and isolate mutable form snapshots.
- Failed local-draft appends now retain the user's draft instead of clearing unsaved values.
- Object path extraction now preserves and removes present falsey values; custom response tags
  are also sanitized recursively without mutating a cloned source.
- The local lodash-compatible helpers now honor shorthand iteratees, sparse-array semantics,
  unordered deep Map/Set equality, safe merge behavior, and prototype-pollution guards.
- Table-cell mapping now retains inherited relative context, table `extraItems` are resolved
  immutably on every render, and removable inputs tolerate a missing Form API.
- Plain-text API failures now reach the error popup instead of failing during JSON parsing.
- Dropzone accept patterns written as extensions also match on MIME type, so a `.jpeg` filter still
  accepts `photo.jpg` — or a file with no extension — that the browser typed as `image/jpeg`.
- InputDate now forwards focus and blur to Final Form, uses rc-picker's readonly contract,
  respects custom date formats, and safely normalizes empty, invalid, and default values. The
  configured format is tried strictly first, then a lenient reading, so a stored value in an
  unlisted shape (`2021-1-2`, `2021/01/02`, `Jan 2, 2021`) still renders rather than showing
  blank — which reads as "unset" and invites overwriting a good date.
- Controlled ProgressSteps updates no longer call a missing method, explicit index zero wins over
  defaults, and controlled rerenders or item removal cancel stale delayed clicks.
- Storage helpers now route through the configured backend adapter outside the browser, preserve
  `null`, and switch reliably between asynchronous and synchronous adapters.
- Leading debounce calls correctly start a new window after the previous window expires while
  retaining the latest trailing call for bursts.
- Counter animations now retain every frame when timers coincide, finish on the exact target,
  restart after timing/easing changes, clear stale work, and safely bound invalid timing inputs.
- Hidden inputs preserve their name, ID, disabled state, and form submission behavior; sticky
  placeholders now tolerate default, numeric, and zero values.
- ToggleField now falls back to the active field translator when no explicit translator is passed.
- Pagination rejects unusable totals, normalizes out-of-range pages and layout counts, keeps the
  normalized current page inert, and exposes a named navigation landmark.
- Readonly checkboxes now prevent native checked-state changes while preserving click callbacks.
- ProgressBar clears stale mount timers on value updates, normalizes missing/invalid progress,
  preserves numeric-zero labels/tooltips, and no longer leaks component-only props to the DOM.
- Definition/localisation helpers reject duplicate null-valued keys, ignore inherited entries,
  preserve object prototypes for reserved keys, and retain initial translations during updates.
- The timer decorator now implements its documented interval API, clears both timer types, and
  resets its registries after manual cleanup or unmount.
- Duration formatting returns a stable zero for non-finite input and, with rounding disabled,
  chooses the first meaningful unit when the output is limited.
- Number helpers now tolerate empty ranges, format custom-delimiter negative zero and grouped
  ordinals correctly, keep non-finite SI values suffix-free, and handle numeric-string zeroes in
  divisor and percentage calculations.
- Index-based Select reordering now rejects empty, fractional, negative, out-of-range, and sparse
  selections without deleting the selection or inserting `undefined`. The options array is still
  identified by a truthy label on its first element: matching on mere key presence also reordered
  unrelated arrays that happened to carry the key with a falsey value.
- Select controls derive their accessible name from the visible label, then the field name, with a
  generic fallback when neither is available; null labels still do not create visible placeholders.
- Equal-length string merging now uses both inputs, and merging with an empty string no longer
  emits `undefined` fragments.
- Page-level Tabs now prioritize controlled index zero, normalize indices after item removal,
  apply opt-in prop transitions consistently, and render text-only object labels safely. A pending
  transition is no longer cancelled when the items array is rebuilt — the mapper rebuilds it on
  every render, so that cancelled the click of any host re-rendering inside the 50 ms window. The
  target index is revalidated when the timer fires instead.
- Render setup failures now report the missing component or method resolver before React attempts
  to render an invalid element, while recursive child failures remain isolated to their subtree.
- Mapper Data nodes fall back to root data for every falsey local value. A nested render needs an
  object to bind against, so passing `null`/`0`/`''`/`false` through made the whole block vanish:
  its inputs never mounted and their keys never reached the submitted payload.
- Nested Text metadata no longer leaks `renderLabel` or `currencyCode` into DOM elements.
- Final Form wrappers keep one subscription per active form, release it when the form changes,
  and unsubscribe during unmount.
- Popup actions filter React component classes before normalizing declarative IDs, avoiding an
  empty popup when a class is included alongside the click event.

### v0.34.3

#### Fixes

- A layout with `relativeData: false` no longer forces that flag onto a child that
  declares `relativeData` itself. A node such as
  `{view: 'RowList', name: 'Groups[0].Items', relativeData: true}` nested under such a
  layout skipped data resolution and rendered empty, while a sibling `Table` bound to
  the same path kept working, because only `view: 'Table'` was exempt from the
  inherited flag.
- Path resolution no longer hands out the whole data object for a path that resolves
  to nothing. `get(data, '')` returned `data` itself, and an empty path segment was
  dropped, so `get(data, 'a..b')` returned `data.a.b` and `get(data, 'a.')` returned
  `data.a`. A value definition such as a blank Table header label (`{name: ''}`) then
  resolved to the data object, and rendering it threw
  `Objects are not valid as a React child`.

#### Demo

- New example: **RowList: relativeData false ancestors** — a `RowList` and a `PieChart`
  nested under layouts that declare `relativeData: false`, alongside a `Table` bound to
  the same path.
- Added the missing `Input: Integer ≥ 0` example files, which the registry has imported
  since v0.34.1 without them being present.

### v0.34.2

#### Fixes

- Fixed `merge` helper in `lodash-lite` to overlay arrays by index instead of
  concatenating them, restoring lodash semantics.
- `getAllFormsData()` now strips the empty `renderExtraItem` draft row from
  `dataKind.*` arrays before returning.

### v0.34.1

#### Fixes

- **InputNumber** now enforces `min` and `outputFormat.decimals: 0` on entry, not
  only on blur formatting. With `min: 0`, the minus sign cannot be typed or pasted;
  with `outputFormat.decimals: 0`, the decimal separator (`.` or `,`) is rejected.
  The value is also clamped to `[min, max]` on blur, so legacy data outside the
  range is corrected when the field loses focus.
- **InputNumber** restored the visible gap between the input value and `unit`
  text (`234 USD` instead of `234USD`). The plain whitespace text node was
  collapsing as a whitespace-only anonymous flex item inside the unit container.

#### Demo

- New example: **Input: Integer ≥ 0** — demonstrates the `min: 0` +
  `outputFormat.decimals: 0` combination alongside an unconstrained input for
  contrast.

#### Tests

- New `InputNumber` test suite covering `min` enforcement, `decimals: 0`
  enforcement, the combined constraint, and `[min, max]` clamping on blur.

### v0.34.0

A focused cleanup release: the published bundle is now roughly **half the size**, the library
ships with far fewer third-party packages, and several built-in components got polish and tests.

#### What's smaller

- The published JavaScript bundle dropped from ~890 KB to ~410 KB. Apps using this library will
  download less code and start faster.
- Removed third-party dependencies that previously came bundled or as peers. Their features are
  preserved — they were rewritten in-house.

#### Installation note

Three packages remain as **peer dependencies**: `react`, `react-dom`, and `moment`. Host
applications must declare these themselves — see the README "Installation" section for the
install commands.

#### What's new

- **Pagination** for tables — set `usePagination: true` and `rowsPerPage` to paginate large
  tables. New demo example: "Table with Pagination".
- **Slider** improvements — smoother handle motion when clicking the track, tooltip stays a
  neutral colour during interaction, disabled sliders look grey instead of black, and marks at
  the start of a slider no longer pile up on each other (when using `step: null` with marks,
  the marks now spread evenly along the track). New demo example with several variants.
- **Upload** examples expanded — single CSV, multiple documents, image button, and read-only
  upload, plus a full attribute reference in the docs.
- **JsonView** is now a built-in component — collapsible nested object viewer with light/dark
  themes and proper handling of repeated references.
- **PieChart** redrawn with native SVG — same visual output, no chart-library dependency.

#### Fixes

- Tables no longer crash when a cell value is a plain object — they fall back to a JSON string.
- Period validation fix on the form layer (carried over from the previous branch work).

#### Tests

- New test suite for the Slider component.
- PieChart tests rewritten against the new SVG implementation.

#### Documentation

- New README "Installation (consumer)" section.
- Configuration docs expanded for Pagination, Upload, Slider and PieChart attributes (with
  notes on validation, keyboard, discrete-mark mode and runnable examples).

### v0.33.0

#### New
- **2-level nested dataKind tables** — Data components (`dataKind`) can now be nested inside other Data components (e.g. phases → line items). Add, remove, validation, and `showIf` work correctly across nesting levels. Each nested UIRender instance is isolated with its own form and dataKind registry scoped by parent path.
- `localDraft` prop on `Data` component — draft row values stay in local React state until Add, preventing empty `{}` from appearing in parent form values

#### Fixes
- Fix `integer` normalizer — handles empty strings and `NaN` gracefully

#### Tests
- Added unit and component tests for nested dataKind helpers, `LocalDraftTableRow`, `Data`, `mergeReplaceArrays`, `metaToProps` renderExtraItem

#### Demo
- Added example: Nested dataKind table (add/remove inner rows)

### v0.32.4
#### Fixes
- Fix `showIf` evaluating against reordered array data — `showIf` now uses raw form values (`getRawFormsData`) without Select array reordering, so array indices from `{state.xxx}` match the original data order

### v0.32.3
#### Fixes
- Fix `showIf` with `{state.xxx}` templates not updating after Select/Dropdown change — cached meta is now cleared on state change so templates re-resolve
- Fix `showIf.name` interpolation in mapper for edge cases where template is not yet resolved

### v0.32.2
#### Fixes
- Fix `showIf` with `{state.xxx}` templates not resolving in mapper — added interpolation before path lookup

### v0.32.1
#### Fixes
- Fix Select/Dropdown default: only auto-select first option for index-based selects, not for stable-value selects
- Fix Dropdown not clearing when parent resets value to `undefined` after initial mount
- Fix form field `onChange` fallback using raw value instead of parsed value when UIRender instance is absent
- Add `remark-gfm` plugin for GFM table rendering in documentation
- Documentation: added `mapOptions` configuration guide explaining index-based vs stable-value modes

### v0.32.0

#### New
- Cascading Select/Dropdown support — child options update automatically when parent selection changes
- Pre-initialize Select/Dropdown state from initial data (`initSelectStatesFromData`) so `{state.xxx}` interpolation resolves on first render
- Stable-value Select support — `mapOptions.value` can reference a data field (e.g. `id`) instead of `{index}`, with automatic value-to-index conversion for cascading
- `showIf` conditional display for Select/Dropdown fields
- Demo app: new Changelog component with syntax highlighting
- Demo app: new examples for cascading selects, stable-value selects, select reordering, and dropdown experience

#### Updated
- **recharts** upgraded from v1.8 to v2.15 — PieChart rewritten as a functional component with hooks, `Cell` rendered as JSX children (v2 API), fixed `dataNormalized` argument bug, eliminated module-level mutable state
- Updated PieChart demo example with neutral domain-agnostic data

#### Build & Infrastructure
- Migrated from `craco` to standalone Webpack configuration (`webpack.demo.config.mjs`)
- Webpack configs converted from `.js` to `.mjs` (ES modules)
- Library build now compiles LESS/CSS and outputs `dist/static/all.css` with CSS minification
- Added standalone CSS build script (`scripts/build-css.js`)
- Added `stylelint` for LESS linting
- Added Jest testing infrastructure with `jest.config.js`, `@testing-library/react`, `@testing-library/jest-dom`
- CSS contract tests to verify LESS compilation and baseline class inventory
- Replaced `ProvidePlugin(process)` with `DefinePlugin` in webpack configs
- Node.js engine requirement: `>=22`, `.nvmrc` updated to v24
- Updated dependencies: `recharts` v2.15, `react-syntax-highlighter` v16, `copy-webpack-plugin` v14, `css-minimizer-webpack-plugin` v8, `remark-gfm` v3

#### Fixes
- Fix cascading Select data corruption caused by stale closure in `react-final-form` — use `form.change()` instead of `input.onChange()` for field updates
- Fix Select `onChange` now applies to both Select and Dropdown (previously only Dropdown got auto-generated `setState` handler)
- Fix `mapOptions.value` default to `{index}` for Select fields (consistent with Dropdown)
- Dropdown resets value when options change and current value is no longer valid
- Pass `instance` to form fields for direct form state access

#### Tests
- Added unit tests for `toOpenLConfig`, `initSelectStatesFromData`, `changeOptionOrderForSelectFields`
- Added unit tests for `replaceDeep`, `mapErrorObjectToUIFormat`, `convertFieldNameToTitleCaseText`, `getDateStringFromDateObject`, `normalizeIncomingData`
- Added unit tests for `mapProps`, `getCurrencySymbol`, `interpolateString`
- Added component tests for Select (rendering, controlled/uncontrolled, onChange, accessibility)
- Added component tests for Dropdown (rendering, options handling, cascading reset, done state, search mode)
- Added CSS contract tests (LESS compilation, baseline class inventory, icon fonts, Semantic UI)

### v0.31.7
#### Fixes
- Fix table data display issue caused by relativeData propagation - tables now always extract data by name attribute regardless of parent relativeData setting

### v0.31.6
#### Fixes
- Fix popup input field names to correctly include relativePath and relativeIndex for proper form field identification
- Fix popup positioning to display centered on screen instead of at the top
- Ensure relativePath and relativeIndex are properly passed through Render component to nested popup fields

### v0.31.5
#### Fixes
- Improve InputNumber UX

### v0.31.4
#### Fixes
- Remove default sorting for PieChart component

### v0.31.3
#### Fixes
- Do not call onDataChange handler on new form data

### v0.31.2
#### Fixes
- Fix a text component to display fields with negative values

### v0.31.1
#### Fixes
- Fix a notification about changes in the form

### v0.31.0
- Reviewed and updated libraries
- Deleted redux
- Deleted global instance
- Simplified code / structure

### v0.30.22
- Refactoring

### v0.30.21
#### Fixes
- Fix DatePicker

### v0.30.20
#### Fixes
- Fix pagination styles

### v0.30.19
#### New
- Added `usePagination` and `rowsPerPage` attribute to Table component

### v0.30.18
#### Fixes
- Do not call external API on init

### v0.30.17
#### Fixes
- Fixed DatePicker styles

### v0.30.16
#### New
- Added label attribute to DatePicker component
#### Fixes
- Fixed DatePicker styles

### v0.30.15
#### New
- Added DatePicker component
- Added dateFormat attribute to show date in different formats

### v0.30.14
#### Fixes
- Fix build styles

### v0.30.13
#### Fixes
- Update currency on new meta is loaded

### v0.30.12
#### New
- Added root attribute `currencyCode`

### v0.30.11
#### Fixes
- Remove dependency

### v0.30.10
#### Fixes
- Entered date changes automatically when time zone is changed

### v0.30.9
#### Fixes
- Fix Input Number field to display number with 0 decimals

### v0.30.8
#### Fixes
- Fix form initial values

### v0.30.7
#### Fixes
- Fix validation message
- Validate date ranges using current form state
- Clear fields state on subform reset

### v0.30.6
#### Fixes
- Display errors on tabs switch
- Fix definition of input format function
- Normalize incoming data
- Fix table validation rules

### v0.30.2
#### Fixes
- Align behavior of InputNumber component with other inputs

### v0.30.1
#### Fixes
- Fixed error message displaying

### v0.30.0
#### New
- New Popup component with own context
#### Fixes
- Add parser for thousands separator in InputNumber component
- Use popup in parent UI-Render instance only
- Parse ReadableSteam to get Error message
- Fixed behavior for selects with reordered options

### v0.29.5
#### New
- Added final-form-arrays library to support nested arrays in forms
- Added ability to see the current data state on demo page
- Added percent formatting to InputNumber component
#### Fixes
- Fixed InputNumber component
- Truncate integer part of number to avoid rounding
- Fixed Input margins
- Added Popup component in UI-Render
- Use single instance of UI-Render with form wrapper 
- Added unique names for all fields 
- Format initial values in InputNumber component
- Fix date range validation and change validation message

### v0.29.4
#### Fixes
- Clear code base

### v0.29.3
#### New 
- Added Name attribute for checkboxes
- Added parsing data to define dataKind attribute on nested levels
- Ability to use not relative data in renderExtraItem attribute of tables
- New Input Number Component with ability to format output

#### Fixes
- Fixed behavior of Dropdowns in RowList view

### v0.29.2
#### Fixes
- Call onDataChanged listener every time on form was changed once

### v0.29.1
#### Fixes
- Rerender instance on file is uploaded

### v0.29.0
#### New
- Added `colGroup` attribute to define table column styles
- Added `isFixed` attribute to set sticky style for columns

### v0.28.7
#### Fixes
- Normalize date values to prevent errors

### v0.28.6
#### Fixes
- Fixed adding and deleting rows in tables
- Fixed styles of modals
- Change file processing flow to support integration with other apps

### v0.28.5
#### Fixes
- Avoid render field name on value is not provided
- Added Date type in renderLabel method

### v0.28.4
#### Fixes
- Normalize incoming data
- Restart forms with correct data on response

### v0.28.3
#### New
- Added `no-header` style for tables. Ability to not display table header
- Added `highlight-1-last`, `highlight-2-last`, `highlight-3-last` styles to highlight up to 3 last table rows
- Added `width-25p`, `width-50p`, `width-75p` styles. Content takes 25%, 50%, 75% of width
- Added type String for renderLabel method
#### Fixes
- Fixed runtime error then data.json provided without meta.json 

### v0.28.2
####  Fixes
- Add missed icons
- Return actual errors list through `getValidationErrors` listener
- Do not include to error list untouched fields

### v0.28.1
####  Fixes
- Format Date values in tables
- Add localization support for button title, checkbox, toggle, label
- Reinitialize form values on file was uploaded

### v0.28.0
#### New
- Select reorders options in Data object and invokes onDataChanged callback
- Added `translate` property which accept localization function
- Added `methods` property. Provided ability to add callback functions. This functions will be called on buttons with related `onClick` function names. For example:

**`meta.json`**
```json
{
  "view": "Button",
  "items": [
    {
      "view": "Text",
      "label": "Apply Periods"
    }
  ],
  "onClick": {
    "name": "onApplyPeriods"
  }
}
```
```jsx
<UIRender
  methods={{
    onApplyPeriods: this.onApplyPeriods,
  }}
/>
```
- Added `apiCalls` property for UI-Render component and `onApplyPeriods` listener for `Button` component. If `apiCalls` contain `updateExperienceData` method, it will be calls on click button with `onApplyPeriods` listener
- Added `downloadFile` and `uploadFile` methods into `apiCalls` property. They accept api calls to process 'download' and 'upload' events on fields

####  Fixes
- Add TS annotation for `getValidationErrors` listener

### v0.27.2
#### Fixes
- `onDataChanged` is called on any input change

### v0.27.1
#### Fixes
- The name of validation constant has been changed to avoid build crashes in production.

### v0.27.0
#### New
- Added `getValidationErrors` listener. Returns list of active validation errors
- Added `updateDataOnChange` for Toggle component. Uses in Meta config to update data object. Allow to change UI state to show/hide form controls
- Added `getFormData` callback. Provided ability to get actual data state of UI-Render
- Added `onDataChanged` listener. It is called every time on forms are changed from initials values
#### Fixes
- Date Input is allow to enter 4 digits for the year field 
- Generate unique IDs for nested UI-Render instances

### v0.26.3
#### Fixes
- Extract changed form values for nested Data Components before submission - [example](examples#tableForm)

### v0.26.2
#### New
- [Toggle Input](examples#inputToggle)
- [Download File Template](examples#buttonDownload)
- [Popup Content](examples#popupContent)

#### Fixes
- fix Input delete icon not working for `border-on-hover`
- fix Input validation message not showing on Tab changes
- fix Input cursor jumping when using `format`
- fix Date `format`
- fix e2e tests

### v0.26.0
#### New
- Upload file Input + [example](examples#upload)

#### Updated
- Upgraded major dependencies

#### Fixes
- Input nested inside Table not getting correct index

### v0.25.4
#### New
- Multiple UIRender instances on a Page
- [Data Component](examples#tableForm) for rendering nested UIRender instances
- Complex validation with multiple validator methods using `verify` attribute (see Data Component for examples)
- `notWithinRange` validation (see Data Component for examples)
- Input for date (see Data Component for examples)
- [Example Rating Details config](examples#ratingDetails)
- Cypress End-to-End Tests for Examples
- UIRender can be used directly with `data/meta` JS objects
- Docs available on GitHub Pages.

#### Updated
- ShowIf logic docs
- UIRender developer integration README.md
- Policy production build bundle instructions

#### Fixes
- relativePath for inputs nested in lists
- Localised translations not resolving in production
- Increased API timeout to 1 minute for production build

### v0.24.2
#### Removed
- **showEmptyAs** example

### v0.24.1
#### New Example
- [Example: **Summary Box**](examples#summaryBox)

### v0.24.0
#### New Features
- [Example: **Matrix Table**](examples#tableMatrix) (+ [minimum config](examples#tableMatrixRequired) example)
- [Example: **Tabs Buttoned**](examples#tabsButtoned) (+ [Tabs](examples#tabs) default example)
- [Example: **showEmptyAs**](examples#tableExtraItems) attribute for Table (cell value must be `null` or empty string for it to work)
- **onClickIcon** callback added for Dropdown to remove/delete Select field
- Localised validation messages
- Updated chevron icons to the latest DSM style guide.
  
#### Documentation Improvements
- [FAQ: **How to check UI Render Version**](faq)
- Examples: clicking `Meta.json` or `Data.json` will download respective `json` files.
- Examples: clicking links to `examples#id` with hash, like [this](examples#all), automatically opens the example. 
  In the same way, you can link to an example directly by first expanding it, then copying URL in the browser.
- Tabs shown in [`docs`](/ui-render) now sync with browser URL

#### Fixes
- Multiple Form instances for UI Render on the same page
- **removable** attribute shows delete icon inside Input  
- **readonly** state for all form fields no longer hides the input if it has value
- **onRemove** Input Field sets form value to null for the Input

#### Removed
- **hideOnEmpty** attribute
  
### v0.23.1
#### Changes
- **showIf** can be empty object. The logic works like [this](configuration#showif-logic).
  

### v0.23.0

#### Breaking Changes
- **relativeData** pattern defaults to `true` if not defined. To use global data.json, do this:
  ```js
  { 
    "name": "path.to.data.json",
    "relativeData": false
  }
  ```
- [Show If condition example updated](examples#showIf)


### v0.22.0

#### New Features
- [Styles documentation](styles)
- [Configuration docs updated](configuration)
- [Show If condition](examples#showIf)
- **Truthy** evaluation: if a value used in `showIf` or `hideOnEmpty` matches listed values below, it is considered `empty` (i.e. **untruthy**):
    ```js
    const NON_TRUTHY_VALUES = [
        false,
        undefined,
        null,
        NaN,
        0,
        0.0,
        -0,
        +0,
        -0.0,
        +0.0,
        '',
        {},
        [],
    ]
    ```
    All other values are not empty (i.e. **truthy**) for evaluation when `equal` is undefined.

#### Bug Fixes
- **hideOnEmpty**: values listed above are now considered empty (i.e. **untruthy**)

#### Changes
- **hideOnEmpty** will be deprecated in the next release version
- Updated CSS styles to match the latest DSM style guide
- Refactored CSS variables and bundling process for UI Integration
- Refactored JS code bundling process for UI Integration
