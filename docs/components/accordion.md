# Accordion

Accordion with engine-owned height animation and ARIA wiring. Initial open state comes from each trigger's `aria-expanded`.

## When to use

- Use Accordion to show several collapsible sections in a vertical stack.
- Use it when users need one or two sections open at a time, such as settings or FAQs.

## When not to use

- Do not use Accordion for page navigation. Use Tabs or Sidebar instead.
- Do not hide primary actions inside a collapsed section.

## Minimal usage

### Vanilla

```html
<div class="accordion" data-multiple>
  <div class="accordion-item" data-value="one">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Section one</span></button>
    <div class="accordion-content"><p>First content</p></div>
  </div>
  <div class="accordion-item" data-value="two">
    <button class="accordion-trigger" type="button" aria-expanded="false"><span>Section two</span></button>
    <div class="accordion-content"><p>Second content</p></div>
  </div>
</div>
<script type="module">
  import { Accordion } from "@nnavales/ui";
  Accordion.init(document);
</script>
```

### React

```tsx
import { Accordion } from "@nnavales/ui/react";

<Accordion
  items={[
    { value: "one", trigger: "Section one", content: <p>First content</p> },
    { value: "two", trigger: "Section two", content: <p>Second content</p> },
  ]}
/>
```

### Svelte

```svelte
<script>
  import { Accordion } from "@nnavales/ui/svelte";
</script>

{#snippet one()}<p>First content</p>{/snippet}
{#snippet two()}<p>Second content</p>{/snippet}

<Accordion items={[
  { value: "one", trigger: "Section one", content: one },
  { value: "two", trigger: "Section two", content: two },
]} />
```

## API

### Vanilla

#### Methods

| Method | Signature | Description |
| --- | --- | --- |
| `init` | `(root?: ParentNode) => ElementController<TController, TElement>[]` | Initializes component instances inside a root. |
| `of` | `(element: Element \| null \| undefined) => ElementController<TController, TElement> \| undefined` | Returns the controller attached to an element. |
| `destroy` | `(root?: ParentNode) => void` | Destroys component instances inside a root. |
| `create` | `(options?: AccordionOptions) => HTMLElement` | Creates a detached element from options. |
| `mount` | `(container: HTMLElement \| null, options?: AccordionOptions) => ElementController<AccordionController> \| null` | Mounts a component into a container. |

#### Events

| Event | Description |
| --- | --- |
| `accordionchange` | Custom event dispatched from the component element. |

### React

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly AccordionItem[]` | - | Items to render. Each item: { value?, trigger, content, open?, disabled? }. |
| `openValue` | Prop | `readonly string[] \| string \| null` | - | Controlled open value(s). |
| `defaultOpenValue` | Prop | `readonly string[] \| string \| null` | - | Initial open value(s) when uncontrolled. |
| `onChange` | Event | `(detail: AccordionChangeDetail) => void` | - | Fires when an item opens or closes. |
| `multiple` | Prop | `boolean` | `false` | Allows multiple items open at once. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `items` (required) | Prop | `readonly AccordionItem[]` | - | Items to render. Each item: { value?, trigger, content, open?, disabled? }. |
| `openValue` | Prop | `readonly string[] \| string \| null` | - | Controlled open value(s). |
| `defaultOpenValue` | Prop | `readonly string[] \| string \| null` | - | Initial open value(s) when uncontrolled. |
| `onChange` | Event | `(detail: AccordionChangeDetail) => void` | - | Fires when an item opens or closes. |
| `multiple` | Prop | `boolean` | `false` | Allows multiple items open at once. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.accordion` | Base | Accordion with engine-owned height animation and ARIA wiring. |
| `.accordion-content` | Part | Content part of Accordion. |
| `.accordion-item` | Part | Item part of Accordion. |
| `.accordion-trigger` | Part | Trigger part of Accordion. |

### Data attributes

| Attribute | Values | Default |
| --- | --- | --- |
| `data-multiple` | `false`, `true` | `false` |

## Examples

### Vanilla

#### Multiple open sections

```html
<div class="accordion" data-multiple>
  <div class="accordion-item" data-value="billing">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Billing</span></button>
    <div class="accordion-content"><p>Manage invoices and payment methods.</p></div>
  </div>
  <div class="accordion-item" data-value="security">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Security</span></button>
    <div class="accordion-content"><p>Change your password and sessions.</p></div>
  </div>
</div>
<script type="module">
  import { Accordion } from "@nnavales/ui";
  Accordion.init(document);
</script>
```

#### Disabled item

```html
<div class="accordion">
  <div class="accordion-item" data-value="active">
    <button class="accordion-trigger" type="button" aria-expanded="true"><span>Active plan</span></button>
    <div class="accordion-content"><p>Pro plan, billed yearly.</p></div>
  </div>
  <div class="accordion-item" data-value="legacy">
    <button class="accordion-trigger" type="button" aria-expanded="false" disabled><span>Legacy add-ons</span></button>
    <div class="accordion-content"><p>Not available on this plan.</p></div>
  </div>
</div>
<script type="module">
  import { Accordion } from "@nnavales/ui";
  Accordion.init(document);
</script>
```

### React

#### Controlled open item

```tsx
import { useState } from "react";
import { Accordion } from "@nnavales/ui/react";

export function SettingsAccordion() {
  const [open, setOpen] = useState<string | null>("billing");
  return (
    <Accordion
      openValue={open}
      onChange={(detail) => setOpen(detail.openValues[0] ?? null)}
      items={[
        { value: "billing", trigger: "Billing", content: <p>Manage invoices.</p> },
        { value: "security", trigger: "Security", content: <p>Change your password.</p> },
      ]}
    />
  );
}
```

#### Multiple open sections

```tsx
import { Accordion } from "@nnavales/ui/react";

<Accordion
  multiple
  defaultOpenValue={["billing", "security"]}
  items={[
    { value: "billing", trigger: "Billing", content: <p>Manage invoices and payment methods.</p> },
    { value: "security", trigger: "Security", content: <p>Change your password and sessions.</p> },
  ]}
/>
```

### Svelte

#### Multiple open sections

```svelte
<script>
  import { Accordion } from "@nnavales/ui/svelte";
</script>

{#snippet billing()}<p>Manage invoices and payment methods.</p>{/snippet}
{#snippet security()}<p>Change your password and sessions.</p>{/snippet}

<Accordion
  multiple
  defaultOpenValue={["billing", "security"]}
  items={[
    { value: "billing", trigger: "Billing", content: billing },
    { value: "security", trigger: "Security", content: security },
  ]}
/>
```

#### Disabled item

```svelte
<script>
  import { Accordion } from "@nnavales/ui/svelte";
</script>

{#snippet active()}<p>Pro plan, billed yearly.</p>{/snippet}
{#snippet legacy()}<p>Not available on this plan.</p>{/snippet}

<Accordion items={[
  { value: "active", trigger: "Active plan", content: active },
  { value: "legacy", trigger: "Legacy add-ons", content: legacy, disabled: true },
]} />
```
