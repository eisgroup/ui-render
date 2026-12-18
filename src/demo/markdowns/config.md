### Table of Contents

## The Pattern Driven Design

The UI Render takes a conceptually different approach from most UI frameworks you may be familiar with (ex. Bootstrap,
Material Design, Ant Design...).

Like most frameworks, it has `built-in UI components`, such as Button, Table, Dropdown, etc. - with different set of
attributes available for each.

However, instead of being limited to what built-in components can do, you have complete freedom to mix them in any way
you like. Similar to building something from Lego.

The freedom of configuration comes from UI Render's `transform patterns`.
These patterns allow you to turn static `meta.json` files into dynamic configurations, by transforming attributes on the
fly.

In short, the UI Render is both declarative and dynamic in nature, with the possibility of `unlimited customisation`.

## Transform Patterns

1. **Recursive Field definition**
  - A Field can be any component, identified by `view` attribute, such as: Row, Button, Table, Dropdown, PieChart...
  - Objects with `view` attribute can have other Fields nested inside `items` attribute.

2. **Dynamic State**
  - Besides `data.json`, you can use dynamic `state` when configuring `meta.json`
  - You can create new or update existing state using `functions` (see point 8):
    Example of setting the active group using `onChange` function: `"onChange": "setState,group"`
  - To read the state, define `name` attribute with key path like this:
    `"name": "group.{state.group,0}"` (next point explains how this works)
  - For advanced config, see the [example](#component-attributes) of Dropdown `onChange` attribute

3. **Curly Brace Transform**
  - The curly brace surrounding a key path will replace it with value found in `data.json` or in `state`
    Example: `"name": "group.{state.group}.title"` -> stays `"name": "group.{state.group}.title"` while `state.group`
    is not set, a path that finds nothing
  - Fallback value can be defined after a comma, to avoid `undefined` value on initialization
    Example: `"name": "group.{state.group,0}.title"` -> falls back to `"name": "group.0.title"`

4. **Value Transform (for objects with a single attribute "name" and optional "relativeData")**
  - Example: `"title": { "name": "{key}" }` -> becomes `"title": "relative value"`
  - Example: `"title": { "name": "{key}", relativeData: false }` -> becomes `"title": "root value"`
  - Curly brace transform of the `{key}` attribute will happen first in above examples
  - See point 7 for the explanation of how `relativeData` works

5. **Data Mapping (by key paths)**
  - Use this to link the attributes of each item in a list to attributes required by the component
  - You can define data mappers as object or string:
    a) `Object` example: `"mapOptions": {"component.attribute": "key.path.within.item"}`
    b) `String` example: `"mapOptions": "title"` -> use `title` attribute as options value
    (a `Select` or `Dropdown` with a `name` and no `onChange` of its own shows it as the text and stores the index,
    see below)
  - See the [example](#component-attributes) of `mapItems` and `mapOptions`

6. **Custom Rendering (by matching values)**
  - See the [example](#component-attributes) of `renderCell: { values: {...} }` in Table view
  - Default function can be defined when no value matches
    Example: `"renderCell": { "values": {...}, "default": "Currency" }` (without `values`, nothing renders)

7. **Relative Data**
  - When you specify the `name` attribute of a Field, it retrieves values from local `data.json` object by default
  - Local Data is passed down (inherited) from parent/grandparent/etc. fields.
  - Use `{"relativeData": false}` with a Value Transform (point 4), a `render*` definition or a `showIf` to retrieve
    values from global (root `data.json`)
  - On a Field itself, `{"relativeData": false}` only stops the Field (a `Table` excepted) retrieving its local data
    by `name`: it keeps the local data it inherited (the root `data.json` when there is none), and its children
    inherit `relativeData: false` unless they declare their own
  - Example:
    ```js
    const localData = {
      view: "GrandParent",
      name: "path.to.item.0",
      items: [
        {
          view: "Parent",
          name: "group.0", // => this will resolve to "root.path.to.item.0.group.0"
          items: [
            {
              view: "Child",
              name: "id", // => this will resolve to "root.path.to.item.0.group.0.id"
            },
            {
              view: "Child",
              name: "id", // => this will resolve to "root.path.to.item.0.group.0.id"
              relativeData: true,
            },
            {
              view: "Child",
              label: { name: "id", relativeData: false }, // => this will resolve to "root.id"
            }
          ]
        }
      ]
    }
    ```

8. **Function definitions**
  - A Function gives you a way to format data for display in the UI (ex. `Currency`, `Float`, `Percent`...)
  - A Function can be defined using `['onClick', 'onChange', 'onDone', 'onFocus', 'onBlur']` attributes, or starting with the word `render`
    Example: `renderLabel`, `renderCell`...
  - Function can be defined as `String`, with arguments separated by comma/s
    Example: `"setState,group"` -> use `setState` function with `group` as argument
  - Function can be defined as `Object`
    Example:
    ```js
      {
        name: "fetch",
        args: [
          "https://url.to.fetch.com/api",
          {
            method: "POST",
            ...
          }
        ]
      }
    ```
  - Functions can perform complex UI logic by chaining with nested definitions.
    However, this requires coding skills. It is better to ask a developer (if you are not) for such cases.
    Example:
    ```js
      {
        name: "fetch",
        onDone: {
          name: 'fetch',
          mapArgs: [ // function will first receive `mapArgs`, then followed by `args`, as arguments
            // variable `{0.payload.ip}` can be defined to get data from arguments, in addition to *_data.json
            'https://ipapi.co/{0.payload.ip}/json', // this is the first argument passed to the function
            // ...second (subsequent) argument/s can be defined as object/array/number/etc.
          ],
          onDone: {
            name: 'popup',
            args: ['Dropdown.onChange\n -> fetch(IpAddress).onDone\n -> fetch(GeoData).onDone\n -> popup'],
          }
        }
      }
    ```

## Schema, Validation and Versioning

### JSON Schema

The published package ships the contract as a JSON Schema (draft 2020-12):
`node_modules/eis-ui-render/meta.schema.json`. Point a `meta.json` at it and the editor supplies
autocomplete for `view` names, render methods, actions and normalizers, and flags the shapes the
renderer cannot accept:

```json
{
  "$schema": "./node_modules/eis-ui-render/meta.schema.json",
  "view": "Col",
  "items": [{ "view": "Text", "name": "customer.name" }]
}
```

The `$schema` attribute is stripped before rendering, so it changes no output.

The schema is deliberately **permissive**, because the renderer is: component attributes are
forwarded to the underlying React component, so a node may carry attributes the schema does not
list, and an unlisted `view` or render-method name is accepted (the renderer accepts it too —
see below for what it does with it). The schema is strict only where the renderer genuinely is:

| Attribute | Must be | Why |
|---|---|---|
| `items` | array | the renderer maps over it; anything else throws mid-render |
| `headers`, `extraHeaders`, `extraItems` | array | same, inside `Table` |
| `name` | string | it is interpolated as a template; a truthy non-string throws |
| `metaVersion` | `"MAJOR"` or `"MAJOR.MINOR"` string | the one exception: the engine ignores the value, see below |

A `null` attribute is always safe: the renderer deletes null attributes and drops null array
entries before rendering.

### Dev-mode validation

The same checks are available at runtime, behind an opt-in prop. They are off by default and walk
nothing until asked:

```jsx
<UIRender data={data} meta={meta} validateMeta={process.env.NODE_ENV !== 'production'} />
```

Every finding names the JSON path of the node it came from, which is the point — `items[3]` beats
a stack trace:

```text
[ui-render] meta error at "items[3].items[0].name": name must be a string key path, got number …
[ui-render] meta warning at "headers[2].renderCell": unknown render method "double5" …
```

- **error** — the renderer will fail on that node (the first three shapes in the table above).
- **warning** — the node renders, but degraded: an unknown or non-string `view` becomes the
  "field does not exist" placeholder; an unknown `render*` name falls back to plain text (a real
  and easy mistake: the value renderers are `Currency`, `Percent`, `Double5`, `Float`, `String`,
  `Date`, `Title+Input`, while the lower-case `double5`, `integer`, `percent`… names belong to
  `format` / `normalize` / `parse`); a `showIf` that is neither a key path string nor an object is
  ignored, so the node always renders; a malformed `metaVersion` is reported, and changes nothing;
  a prop the select, table or tooltip no longer reads (`DROPPED_PROP`: `search` on a select, `celled`
  on a table, `on` in a `tooltip` object, and the rest `docs/SUPPORTED-PROPS.md` lists) is ignored.
- An array attribute given as a value transform, `{ name: 'path' }` with an optional
  `relativeData`, is not an error: it resolves to the array at that path. An array handler,
  `onClick: ['submit']`, is one (`HANDLER_ARRAY`): only a string or an object becomes a function.

Handler names (`onClick`, `onChange`, `onDone`, `onFocus`, `onBlur`) are deliberately **not**
checked: they resolve against built-in actions, the host's `methods` prop and renderer instance
methods, so an unknown-name warning could not tell a typo from a valid host method.

Pass a function instead of `true` to handle the findings yourself:
`validateMeta={problems => myLogger(problems)}`. Each entry is
`{path, severity, code, message}`. The reporter never throws into the application.

### metaVersion

A `meta.json` may declare an optional, root-level `metaVersion` recording which contract it was
authored against. The current contract version is **`2`**.

```json
{
  "metaVersion": "2",
  "view": "Col",
  "items": []
}
```

Version `2` changed one thing: a table header without a `label` shows no text, where `1` showed its
`id`. The `id` stays as hidden text, which names the column for screen readers. A header that should
show text needs a `label` (see [Table Attributes](#table-attributes)).

- **Leaving it out means "current"** — the file targets whatever contract the installed
  library implements. That is the right default when the meta files and the library ship
  together, and it is why no existing `meta.json` has to declare one.
- **MAJOR** increases only for a change that would break existing meta; **MINOR** for additive
  ones. Declaring a version at or below what the library implements is always compatible.
- The renderer **ignores the value** and strips the field before rendering, so declaring it never
  changes output. Only dev-mode validation reads it, and only to report a malformed value, a
  version newer than the installed library, or a `metaVersion` on a nested node, where it means
  nothing.

Nothing negotiates on this field, by design: it exists so a future contract change can be
additive and announced, not so a document can request a different renderer.

Do not confuse it with the legacy `version` attribute in older meta files. That one is not a
contract version — files use it both as a producer version at the root and as a node label deeper
in the tree — and the renderer discards it.

## Renderer Props

Everything above configures the *document*. These configure the *renderer* — they are props
of the `UIRender` component, not attributes of a `meta.json` node.

### dateFormat, currency, language, locale

```jsx
<UIRender data={data} meta={meta} dateFormat="DD/MM/YYYY" currency="EUR" language="fr" locale="fr-FR" />
```

| Prop | Default | Effect |
|---|---|---|
| `dateFormat` | `MM-DD-YYYY` | `moment` format tokens for every date the renderer **displays** (an ISO-8601 value inside a `Text` node, a `render*: "Date"` value) and **edits** (what the date picker shows, and the format it parses typed input with first). A date field still stores `YYYY-MM-DD`, and reads a stored value in this format, `YYYY-MM-DD` or ISO 8601 first, then leniently |
| `currency` | `USD` | published as a CSS class on the renderer's shell — `.app.EUR` — for currency-specific styling |
| `language` | `en` | published as a CSS class on the renderer's shell — `.app.lang--fr`. A change renders again every text the document translated, in the language `translate` answers in now, without a remount: the form keeps its values and the errors it shows |
| `locale` | none: the browser's | the language tag (`de-DE`) numbers are **displayed** in, below. A Java-style `de_DE` is read as `de-DE`, and a value that is no language tag as none |
| `formatMoney` | none: the renderer's own | `(amount, currency, {decimals}) => string`: formats the amounts the `Currency` renderer shows. `currency` is the ISO 4217 code of the meta's `currencyCode`, `decimals` what the meta gives, if anything |
| `formatNumber` | none: the renderer's own | `(value, {decimals}) => string`: formats the numbers the `Float`, `Double5` and `Percent` renderers show. `Percent` hands the value times 100 and adds `%` |
| `formatDate` | none: `dateFormat` | `(value) => string`: formats a date shown as text, a `render*: "Date"` value and an ISO value in a `Text` node. A date field keeps `dateFormat` |

They reach every component through `ConfigContext`, so a value inside a nested `Table` cell
or a `Popup` is formatted the same way as a top-level field. Each key is merged
independently: passing only `dateFormat` leaves the others at their defaults.

`locale` sets the decimal and grouping separators of the `Currency`, `Float`, `Double5` and
`Percent` renderers, a `Counter`, a `PieChart`'s values and a `Slider`'s labels: with
`locale="de-DE"`, `1.234,5`. A number shown as it is, by a `Text` node or in short form (a
`PieChart`'s total, an `Upload`'s size limit), takes its decimal separator only: `1234,5`.
Number inputs take and show a point either way. Without `locale`, numbers show as they did
before it: the renderers in the browser's locale, every other number with a point.

The three formatters let the host format values as the rest of its pages do: pass each as the same
function between renders, since a new one renders every value it formats again. Without
`formatMoney`, the `Currency` renderer prints the symbol `Intl` writes for the meta's `currencyCode`
in `locale`, and as many decimals as the currency has: `￥1,234,568` for `JPY` in `ja-JP`,
`¥1,234,568` in `en-US`, `CA$` for `CAD`, three decimals for `BHD`. `USD`, `EUR` and `GBP` keep `$`,
`€` and `£` in every locale, and a `symbol` or `decimals` the meta gives wins.

> `currency` is **not** `meta.currencyCode`. `currencyCode` is a meta attribute and selects
> the currency *symbol* the value renderers print; `currency` is a prop and only labels the
> shell.

> @Note: these three props were accepted and then ignored for a long time — the renderer
> dropped `dateFormat` on its way down the tree, nothing fed the context, and every
> component fell back to `MM-DD-YYYY`. They now take effect, which means a meta document
> that was authored against the ignored behaviour will start rendering its dates in the
> format the host asks for.

### onError

A node whose subtree fails to render is replaced by a one-line diagnostic; the rest of the
document keeps rendering. `onError` hands you the same failure as a report:

```jsx
<UIRender data={data} meta={meta} onError={report => myLogger.error(report)} />
```

```js
{
  error,      // the thrown value
  errorInfo,  // React's {componentStack}
  path,       // JSON path of the node in `meta` — 'items[3].items[0]', '' for the root
  props,      // that node's resolved props: the meta declaration plus what the engine added
  message,    // the one-line diagnostic, also rendered in place of the failed node
}
```

```text
[ui-render] render error at "items[1]" (view "Table", name "orders"): TypeError: headers.map is not a function
```

`path` uses the same notation as the dev-mode validation above, so a `validateMeta` warning
and a render failure point at a node the same way. It is exact for a failure inside the
component a node resolved to; for a failure the renderer hits while preparing a node — a
malformed `items`, for instance — it names the closest enclosing node, which is the most
precise position available.

The library reports the failure on its own console channel as well, so `onError` is an extra
channel rather than a way to silence the diagnostic. A reporter that throws is caught: it
cannot replace the failure it was called to report.

## Component Attributes

### Root Level

```js
{
  currencyCode: 'USD', // the ISO 4217 code of the document's amounts; without one, 'Currency' prints $ (deprecated)
                       // 'USD', 'EUR' and 'GBP' print $, € and £; any other code prints the symbol Intl writes
                       // in the renderer's locale (JPY: ¥ or ￥), or the code where Intl has none
                       // Read by every 'Currency' renderer; a { name: 'Currency', symbol } prints its own
}
```

### Common Attributes

Available in all UI components:

```js
{
  view: 'Col',           // (required) name of the React Component used to display this field
  items: [],             // recursively nested fields
  children: 'Any',       // nested content to render inside field
  onClick: Function,     // ex: {onClick: 'setState,active.group'}
  style: Object,         // CSS style to apply
  className: 'string',   // CSS class name to apply
  debug: Boolean,        // raise the errors a missing or wrongly typed data list otherwise silences
  tooltip: String || Object, // tooltip shown on hover or focus: its text, or tooltip props such as {title, position}
  showIf: "path.to.data.that.exists",  // render only if path resolves to truthy value (an empty list or object is not)
  showIf: {              // object notation
    name: "path.to.data.that.exists", // read from the root data and the form's values (in a table row: from the row)
    relativeData: Boolean, // false reads `name` from the root in a table row too
    equal: Any,          // value to match against
  },
}
```

### A control's accessible name

A screen reader announces a control by its name. Each control takes the first of these it has:

1. a meta's own `aria-label` or `aria-labelledby`;
2. the field's `label`;
3. what it is given without one:
   - a select is named "Select <name>", after its field's `name`;
   - a slider's handle is named after the field's `name`, and a range's two handles add ", minimum" and ", maximum";
   - a field in a table cell is named by its column's header, when the header shows its `label` as plain text. In a
     `TableCells` row, or the draft row of a `localDraft` `Data`, only when the row has a cell per header.

The select's and the range's words are built-in phrases, `SELECT_NAME`, `SLIDER_MINIMUM` and `SLIDER_MAXIMUM`, which a
host translates under `ui-render:<ID>` (`docs/BUILT-IN-PHRASES.md`).

A button is named by its content, so a button that shows only an icon needs an `aria-label`.

### Input Attributes

```js
{
  name: 'adminCosts.adminCategory', // (required) path to field value within data.json
  label: 'Input label',
  placeholder: 'Appears inside empty input (with float, only while focused)',
  type: 'number',       // 'checkbox', 'date', 'email', 'file', 'number', 'select', 'slider', 'text', 'textarea', 'toggle', etc.
  icon: 'dollar',       // icon css class name
  lefty: Boolean,        // show icon on the left (default: right)
  float: Boolean,        // label floats above input when focused
  disabled: Boolean,     // `disabled: true` in data.json disables every field
  readonly: Boolean,     // read-only, with readonly CSS class, and not rendered while it has no value
                         // (`readonly: true` in data.json makes every field read-only)
  removable: Boolean,    // show cross icon that sets input value to null
  format: String,        // name of the format function (one of the normalizers)
  normalize: String,     // name of the normalizer function: 'currency', 'date', 'double5', 'integer', 'percent',
                         // 'phone' or 'uppercase'
  parse: String,         // name of the parser function ('percent' divides by 100), else of a normalizer
  validate: String,      // name of the validation function: 'email', 'maxLength' (100 characters), 'password',
                         // 'required' or 'url'
  value: undefined,      // controlled input value
  defaultValue: undefined, // shown in an unedited field the data leaves unset; never stored
  onChange: String,       // callback function name for input value changes
  onFocus: String,        // action called when the field takes focus, after the field's own handling
  onBlur: String,         // action called when the field loses focus, after the field's own handling
  min: Number,           // with type 'number', min and max install a range validator,
  max: Number,           // and a value outside them is clamped on blur
  info: 'Content rendered when input is in focus',
  error: 'Content rendered when input is invalid',
  autoSubmit: Boolean,   // submit form on changes
  autoSubmit: {          // with customized options
    delay: Number,       // delay in ms, default 200
  },
  outputFormat: {        // for Inputs with type 'number'
    decimals: Number,    // most fractional digits: more are rounded off on blur, and 0 blocks the decimal point
    percentage: Boolean, // add percent sign
    separateThousands: Boolean, // separate thousands (not compatible with percentage)
  },
}
```

### Dropdown / Select Attributes

`Select` is used for changing Input values, `Dropdown` for changing UI state only.
Both support `{state.xxx}` interpolation — when a value is selected, a node with a `name` and no `onChange`
of its own updates `state` automatically (under its `name`), so dependent fields using
`{state.fieldName,fallback}` in their paths will re-render with new data.

```js
{
  compact: Boolean,
  upward: Boolean,       // open the list upward (unset: only when it does not fit below and more room is above)
  options: [{ text: 'Label', value: 'internal value' }], // used as declared, see below
  mapOptions: Object,    // data mapper (ex: {value: "{index}", text: "title"})
  // Note: mapOptions.value = "{index}" stores selected value as String index.
  // Use a persistent key (e.g. mapOptions.value = "id") to keep value stable.
  value: { name: '{state.active.group,0}' }, // dynamic config using state
  onChange: {
    name: 'setState',
    args: ['active.group'],
  },
}
```

An `options` list written in the meta is used as declared, as `Input` with `type: 'select'` uses it:
each option keeps its own `value`, and that is what the field and `state` receive. Without a value in
the data, `state` starts at the first option's value. `mapOptions` applies to options bound from the
data and to a list of plain values, which are mapped by index.

A `value` bound to `state`, as above, shows the selection only while `state` holds a number, such as
an option's index: the engine clears a binding that resolves to a string it cannot find in the data.
So bind `value` to `state` with index values (`mapOptions.value = "{index}"`). With a declared list,
leave `value` unbound, and the control keeps its own selection.

From the keyboard, Enter, Space, ArrowDown or ArrowUp opens the list. ArrowDown, ArrowUp, Home, End, PageUp
and PageDown move the highlight, typing letters moves it to an option that starts with them, Enter or Space
chooses the highlighted option, and Escape closes the list without changing the value.

`search`, `multiple`, `allowAdditions` and `clearable` are not supported: each warns once in development
and is ignored.

#### Select with Dynamic State (Cascading Selects)

Select fields now support `{state.xxx}` path interpolation, enabling cascading dependencies.
When a Select value changes, it automatically updates `state`, so dependent fields re-render.

Example: Category selection drives Product options:
```json
{
  "view": "Select",
  "name": "categoryX",
  "options": { "name": "Catalog.Categories", "relativeData": false },
  "mapOptions": { "text": "CategoryName", "value": "{index}" },
  "compact": true
}
```
Dependent Product Select uses `{state.categoryX,0}` to resolve the active category:
```json
{
  "view": "Select",
  "name": "productX",
  "options": {
    "name": "Catalog.Categories.{state.categoryX,0}.Products",
    "relativeData": false
  },
  "mapOptions": "Product",
  "compact": true
}
```

See the [Select: Cascading](examples#selectCascading) example for a working demo.

#### mapOptions — How Select Values Are Stored

`mapOptions` controls which data field is displayed as option text and what value is stored when the user makes a selection. The stored value affects form data on submit.

**Index-based (default)** — stores the position index of the selected option:

```json
"mapOptions": "categoryName"
```
Shorthand for `{ "text": "categoryName", "value": "{index}" }` on a node with a `name` and no `onChange` of its own
(with one, each option's `categoryName` is both its text and its value).
Selected value in form data: `"0"`, `"1"`, etc.
In the data `getFormData` hands the host, `changeOptionOrderForSelectFields` moves the selected item to the front of the options array and **removes** the select field from the output data, when the Select's `name` and that array are both at the top level of the data, and the Select sits in `items` or `renderItem.items` all the way from the root. Any other Select, such as one in a `Tabs` entry or with a dotted `name`, is left as it is, and so is its options array. The values `onSubmit` receives are not reordered.

```json
"mapOptions": { "text": "categoryName", "value": "{index}" }
```
Explicit index-based — same behavior as the shorthand above.

**Stable value** — stores the actual data field value:

```json
"mapOptions": { "text": "categoryName", "value": "categoryCode" }
```
Selected value in form data: `"TECH"`, `"DESIGN"`, etc. (actual `categoryCode` values).
The select field **stays** in the output data with the real value. Options array is **not** reordered.

**When to use which:**

| Scenario | mapOptions | Stored value | Kept in output |
|---|---|---|---|
| UI state only (drive other fields via `{state.xxx}`) | `"fieldName"` or `{ text, value: "{index}" }` | Index (`"0"`) | No (removed from `getFormData`, see above) |
| Persistent selection (value matters for backend) | `{ text: "label", value: "id" }` | Real value (`"HIGH"`) | Yes |

**Example: stable-value Select**

data.json:
```json
{
  "periodBasis": [
    { "periodBasisType": "Month" },
    { "periodBasisType": "Year" }
  ]
}
```

meta.json (index-based — default):
```json
{
  "view": "Select",
  "name": "periodBasisSelection",
  "options": { "name": "periodBasis" },
  "mapOptions": "periodBasisType"
}
```
→ Stores `"0"` or `"1"`. Removed from the `getFormData` output.

meta.json (stable-value):
```json
{
  "view": "Select",
  "name": "periodBasisSelection",
  "options": { "name": "periodBasis" },
  "mapOptions": { "text": "periodBasisType", "value": "periodBasisType" }
}
```
→ Stores `"Month"` or `"Year"`. Kept in output data.

### Slider Attributes

Drag-to-set numeric input with optional marks and tooltip. Use through `Input` with
`type: 'slider'`. Bind `value` to a number for a single handle, or to an array `[from, to]`
for a range slider.

```js
{
  view: 'Input',
  type: 'slider',
  name: 'path.in.data',     // bound value (number or [from, to])
  min: Number,              // lower bound (default 0)
  max: Number,              // upper bound (default 100)
  step: Number | null,      // movement increment; null or left out, with marks, snaps to the mark points
  marks: {                  // explicit marks: { value: { style?, label? } }
    [Number]: { style: Object, label: String | Number },
  },
  range: [Number, ...],     // shorthand: auto-builds marks from a list of numbers
  rangeLabels: {            // formatting options when paired with `range`
    isCurrency: Boolean,
    currency: String,       // default '$'
    isPercent: Boolean,
    isTime: Boolean,        // formats milliseconds (ms when the range ends at 1000 or less; otherwise human-readable)
    precision: Number,
    formatLabel: Function,  // (value) => string, overrides everything above
  },
  rangeOptions: [Number, ...], // same as `range`, which wins when both are given
  vertical: Boolean,        // render vertically
  disabled: Boolean,
  readonly: Boolean,
  tooltipProps: {           // when present, shows a tooltip on each handle
    render: Function | String, // optional value formatter (a string names a value renderer, e.g. 'Percent')
  },
  unit: String,             // appended to the default tooltip label, e.g. '%'
}
```

**Notes**

- Single mode is inferred when `value` is a number; range mode when it's an array of two numbers.
- In range mode, handles can swap by dragging past each other (the array is normalised on commit).
- Keyboard: `←/↓` and `→/↑` step by `step` (1 when it is not set); `Home`/`End` jump to `min`/`max`.
  With marks and `step` null or left out, arrows snap to the next/previous mark value.
- **Discrete mode** (when `step` is null or left out *and* marks/`range` are provided): marks are distributed
  evenly along the track and the handle moves between equal visual segments. Numeric values are
  preserved on the API (so e.g. `[10, 50, 100, 500, 1000, 5000]` stays as those values), but
  visually they spread uniformly instead of clumping near the low end of a linear scale.
- `range: [10, 100, 500]` is a shortcut that becomes `min: 10`, `max: 500`, plus auto marks at
  the listed values (and intermediate computed steps when it has two values, or three starting with 0).
- See the example "Slider (single, range, marks, percent, disabled)" for runnable variants.

### Table Attributes

```js
{
  inverted: Boolean,     // dark mode
  striped: Boolean,      // alternate background shade
  vertical: Boolean,     // render rows as columns (not compatible with renderItem)
  headers: [
    {
      id: String,        // cell id: the key of the row value (a header without it renders empty cells)
      label: String || Number || { name: String }, // the header's text: without it, none (see Header notes)
      renderCell: String || Object,
    },
    {
      id: String,
      label: String || Number || { name: String },
      renderCell: {      // dynamic rendering based on cell value
        values: { 'value to match': { /* nested field definition */ } },
        default: String,
      },
    },
  ],
  extraHeaders: [        // additional header layers rendered above headers
    [
      { colSpan: 2, label: String || Number || { name: String } },
    ],
  ],
  extraItems: [          // additional row definitions
    {
      'cellId1': String,
      'cellId2': { name: 'path.to.cell.value' },
      'cellId3': { render: 'Currency', name: 'path.to.cell.value' },
      'cellId4': { view: 'Input', name: 'path.to.cell.value' },
    },
  ],
  renderItem: Object,    // nested field definition rendered below a Table item while it is expanded
                         // (the first column becomes its toggle, unless that header has a renderCell)
  filterItems: [         // for nested tables within tables
    { 'state': 'state' },
  ],
  group: {               // matrix table data grouping
    by: { id: 'tier', label: Object },
    header: { id: 'ageBand' },
  },
  itemsExpanded: Boolean, // expand all rows by default
  itemClassNames: [      // conditional class names for table items
    { id: String, values: { 'value to match': 'className' } },
  ],
  sorts: [               // sorting icon in table headers; a click, Enter or Space cycles descending, ascending, none
    { id: String, order: 0, sortKey: 'item.attribute' }, // order: -1 descending, 1 ascending, 0 none
  ],
  colGroup: [            // column styles (colgroup HTML element)
    { style: Object, isFixed: Boolean }, // isFixed pins the column, header included, while the table scrolls
  ],                                     // sideways; its left offset adds up the style.minWidth of those before it
  usePagination: false,  // enable pagination (renders nav below the table when totalPages > 1)
  rowsPerPage: 20,       // rows per page (default 20)
}
```

**Header notes**

- A header in `headers` or `extraHeaders` shows its `label`, or `children` when it declares them.
- Without a label it shows no text. Its `id` stays as hidden text, which names the column, and its sort
  button, for screen readers. Before contract version 2 the `id` showed on screen.
- `label: ""` is blank for screen readers too, as for a column of action buttons.
- `label: 0` shows `0`.
- A table without `headers` takes them from the keys of its first row and shows the keys.

**Pagination notes**

- Activated only when `usePagination: true` *and* the items count exceeds `rowsPerPage`. With a
  single page the nav is hidden.
- The control renders centered under the table with prev/next arrows, page numbers and ellipsis
  for skipped middle pages. Clicking a page scrolls the table back to its top.
- Pagination state is internal to the table; switching pages does not modify the bound `data.json`.
- When the rows shrink below the page that is open, the table shows the last page.
- See the example "Table with Pagination" for a runnable config.

### Pie Chart Attributes

Renders a donut chart from an array of `{label, value}` items. Supports optional legends, slice
pointers, sorting and gradient fills.

```js
{
  view: 'PieChart',
  name: 'path.to.array',  // data array bound to slices
  mapItems: Object,       // data mapper, e.g. {label: 'pieLabelKey', value: 'pieValueKey', order: 'sortKey'}
  height: Number,         // chart height in px (default: 290; width fills the parent)
  unit: String,           // unit shown next to value in tooltip (pluralized by value)
  gradient: Boolean,      // gradient fills for slices (default: true)
  pointers: Boolean,      // draw external pointers/labels on each slice; default true when no legends, false otherwise
  legends: Boolean | {    // render reference list of slices
    background: Boolean,  // background panel behind legend items (default: true)
    bottom: Boolean,      // place legends below the chart instead of right
    columns: Number,      // split legend items into N columns
  },
  sort: String | [String], // sort key(s) on projected items, prefix with '-' for descending (e.g. 'value', '-order')
  className: String,       // CSS class on the chart wrapper
  classNameWrap: String,   // CSS class on the chart+legends container (only when `legends` is set)
  items: [Field],          // optional fields rendered in the donut center (replaces the default Total)
}
```

**Item shape** — each entry of the bound array (after `mapItems` projection) must have at least:

```js
{
  label: String | Number,  // slice label (also used as legend text and slice name)
  value: Number,           // slice numeric value (a negative or non-numeric value counts as 0)
  id: String,              // optional, used as slice name when present (must be unique per chart)
}
```

**Notes**

- Slices are drawn clockwise starting from the top (12 o'clock).
- `pointers: true` draws an outside text label with a pointer line; `pointers: false` keeps the
  percent label inside the slice.
- The center of the donut shows the sum of `value` across items by default. To replace it, nest
  components under `items` — they render inside the center.
- `mapItems` is a generic Data Mapping pattern (see Pattern 5); fields not used by `PieChart` (such
  as `order`) are still attached to projected items and can be referenced by `sort`.

### Upload Attributes

Single- or multi-file upload with click + drag&drop. Use through `Input` with `type: 'file'`
(the renderer maps it to the `Upload` field) or directly as `view: 'Upload'`.

```js
{
  view: 'Input',
  type: 'file',          // route to Upload field
  name: 'path.in.data',  // bound key in data.json (receives the picked files, as a File[])
  fileType: String,      // optional preset, 'json', 'image' or 'video', for default formats and a 16 MB maxSize
  formats: [String],     // accepted extensions, e.g. ['csv'] or ['png', 'jpg', 'webp']
  maxSize: Number,       // max file size in bytes (rejected with a popup if exceeded)
  multiple: Boolean,     // allow selecting multiple files (default: true)
  label: String,         // what it takes, translated and shown as given: the dropzone hint, header and hover hint
  labelOnHover: String,  // overrides the hover hint text (otherwise "Upload <label> File", or "Upload File")
  title: String,         // native tooltip on the dropzone
  showTypes: Boolean,    // show the formats hint on hover and keyboard focus (default: true)
  hasHeader: Boolean,    // render an `<h2>Upload <label></h2>` above the dropzone
  round: Boolean,        // adds the `round` CSS class to the wrapper
  classWrap: String,     // CSS class on the outer wrapper (e.g. 'left' to align left)
  className: String,     // CSS class on the dropzone itself (e.g. 'button' for button style)
  styles: String,        // alias of className, which it replaces when both are given
  readonly: Boolean,     // disable interaction without greying out (not rendered while it holds no file)
  disabled: Boolean,     // disable interaction (greyed out)
  loading: Boolean,      // show spinner overlay while uploading
  autoSubmit: Boolean,   // submit the form automatically when a file is picked
  items: [Field],        // custom dropzone content (icon + text instead of the default hint)
  onChange: Function,    // (acceptedFiles, name) => void; receives an array of File objects
  onFocus: Function,     // fires when a drag enters the zone
  onBlur: Function,      // fires on drag leave or when the file dialog is cancelled
}
```

**Validation behaviour**

- Files larger than `maxSize` are rejected and a popup appears with the file name and the
  allowed size.
- If the user picks a file outside the allowed `formats`, the file dialog filters it out client-
  side; a manual drop of an unsupported format triggers a "File Upload Failed!" popup listing
  the allowed extensions.
- With neither `formats` nor a `fileType` that names a known preset, any file is accepted and the
  hover hint names no formats.
- `multiple: false` lets the file dialog pick one file (a drop still passes every accepted file);
  `multiple: true` (default) accepts many — the `onChange` callback always receives an array.

**Notes**

- The dropzone toggles an `active` CSS class while a file is being dragged over it.
- The dropzone is a button in the tab order: **Enter** or **Space** opens the file dialog, as a click
  does. A disabled or read-only zone leaves the tab order and says so with `aria-disabled`.
- Cancelling the OS picker calls `onBlur` (through the file input's native `cancel` event).
- See the examples "Upload" and "Upload: variants" for runnable configs.

### AutoSubmit Attributes

```js
{
  view: 'AutoSubmit',    // renders no markup of its own; calls `onChange` when the form's values change
  onChange: 'submit',    // (required) action called with the values
  delay: Number,         // delay in ms, default 200
  partial: true,         // hand `onChange` only the changed values (the `submit` action still submits them all)
  showLoader: Boolean,   // overlay a "Syncing..." spinner while `onChange` runs
}
```

For a full list of values to use for `view`, the `render*` value renderers and the actions,
see `docs/SUPPORTED-VIEWS.md`, which is generated from the source and ships with the package.

## Popup Component

The Popup component allows you to display modal dialogs with form fields. When used with Tables, popup fields automatically receive the correct `relativePath` and `relativeIndex` to ensure form field names match the table row that opened the popup.

### Basic Usage

```js
{
  view: 'Button',
  children: 'Open Popup',
  onClick: {
    name: 'popupOpen',
    args: ['popupId']
  }
},
{
  view: 'Popup',
  id: 'popupId',
  title: 'Popup Title', // shown above the items
  items: [
    {
      view: 'Input',
      name: 'fieldName',
      label: 'Field Label'
    }
  ]
}
```

### Using Popups with Tables

When opening a popup from a table row (using `renderItem`), the popup fields will automatically use the correct table row context. This ensures that input field names include the proper path and index.

**Example: Opening popup from table row**

```js
{
  view: 'Table',
  name: 'orders.lines',
  headers: [
    { id: 'lineNo', label: 'Line' }
  ],
  renderItem: {
    view: 'VerticalLayout',
    items: [
      {
        view: 'Button',
        children: 'Adjust',
        onClick: {
          name: 'popupOpen',
          args: ['LineAdjustment.{index}']
        }
      },
      {
        view: 'Popup',
        id: 'LineAdjustment.{index}',
        items: [
          {
            view: 'Input',
            name: 'adjustedAmount',
            // Becomes: "orders.lines[0].adjustedAmount"
            type: 'number',
            label: 'Adjusted Amount'
          },
          {
            view: 'Input',
            name: 'adjustmentReason',
            label: 'Reason'
          }
        ]
      }
    ]
  }
}
```

### How It Works

1. **Popup ID with Template Variables**: Use `{index}` in the popup ID to create unique popups per row.

2. **Automatic Context Passing**: When a popup is opened from a table row, `relativePath` and `relativeIndex` are automatically passed to popup fields. Input field names are prefixed with the full path: `"{relativePath}[{relativeIndex}].{fieldName}"`.

3. **Form Field Names**: Each table row gets its own set of popup fields with correct path associations and independent validation.

### Important Notes

- Use `{index}` in the popup ID when opening from table rows
- Input fields inside popups automatically get the correct path prefix
- Popup fields receive the current row's data (`_data`) automatically when the `Popup` is declared inside the row
- Popups are centered on screen
- A popup is a modal dialog to a keyboard and a screen reader: opening it moves focus to its first control
  (its Ok button when the content has none), Tab and Shift+Tab stay inside it, Escape closes it as the
  backdrop and Ok do (an open list or calendar inside closes first), and closing it gives focus back to the
  control that opened it. A `title` names the dialog; without one, its message does when it is text, and
  the word "Popup" otherwise.
- The automatic path prefix comes from **where the `Popup` is declared**. A `Popup` declared *inside*
  the row (`renderItem` / `renderItemCells`) is scoped automatically. A `Popup` declared *outside* the
  table must be told its scope explicitly, or its inputs stay root-scoped and the edit lands in a
  root-level field: pass the table name in the action args —
  `args: ['LineAdjustment.{index}', { relativePath: 'orders.lines' }]`
- Opening a row popup whose scope cannot be resolved logs
  `POPUP_OPEN: "<id>" ... without a relativePath`. The engine does **not** try to infer the table from
  the data: a guess that picked the wrong table would write the user's edit into another table's row

## ShowIf Logic

![showIf-logic](static/images/showIf.png)

> Four rows of the table are not what the renderer does: a `showIf` object with a `name` reads that path
> from the root data with the form's current values (inside a table row, from that row, unless `relativeData`
> is `false`), not from the node's local data. With the data above, `{name: "zzz"}` and
> `{relativeData: true, name: "zzz"}`, with or without `equal: "value"`, are **hidden**.
