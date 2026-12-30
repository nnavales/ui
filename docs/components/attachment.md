# Attachment

CSS-only file attachment row. State styling follows the `state` prop. The optional trigger makes the whole card clickable on hover.

## When to use

- Use Attachment to show a file row with its name, details, and actions.
- Use it in upload lists, message composers, and record attachments.

## When not to use

- Do not use Attachment for a single action button. Use Button instead.
- Do not use it as a general list item. Use Item instead.

## Minimal usage

### Vanilla

```html
<div class="attachment">
  <span class="attachment-media" aria-hidden="true">PDF</span>
  <div class="attachment-content">
    <p class="attachment-title">report.pdf</p>
    <p class="attachment-description">2.4 MB</p>
  </div>
</div>
```

### React

```tsx
import { Attachment } from "@nnavales/ui/react";

<Attachment title="report.pdf" description="2.4 MB" icon="PDF" />
```

### Svelte

```svelte
<script>
  import { Attachment } from "@nnavales/ui/svelte";
</script>

<Attachment title="report.pdf" description="2.4 MB" icon="PDF" />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` (required) | Slot | `ReactNode` | - | Leading icon. |
| `title` (required) | Slot | `ReactNode` | - | File name or title. |
| `state` | Prop | `AttachmentState` | `"done"` | The state value. Values: done, uploading, error. |
| `triggerLabel` | Prop | `string` | - | When set, renders the full-card overlay link or button. Provide `triggerHref` for a link, otherwise a button is rendered. |
| `triggerHref` | Prop | `string` | - | When set with triggerLabel, renders the trigger as a link. |
| `actions` | Slot | `ReactNode` | - | Trailing actions. |
| `description` | Slot | `ReactNode` | - | Secondary text (size, status). |
| `children` | Slot | `ReactNode` | - | Extra content between body and actions. |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `icon` (required) | Slot | `Snippet` | - | Leading icon. |
| `title` (required) | Slot | `Snippet` | - | File name or title. |
| `state` | Prop | `AttachmentState` | `"done"` | The state value. Values: done, uploading, error. |
| `triggerLabel` | Prop | `string` | - | When set, renders the full-card overlay link or button. Provide `triggerHref` for a link, otherwise a button is rendered. |
| `triggerHref` | Prop | `string` | - | When set with triggerLabel, renders the trigger as a link. |
| `actions` | Slot | `Snippet` | - | Trailing actions. |
| `description` | Slot | `Snippet` | - | Secondary text (size, status). |
| `children` | Slot | `Snippet` | - | Extra content between body and actions. |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.attachment` | Base | CSS-only file attachment row. |
| `.attachment-actions` | Part | Actions part of Attachment. |
| `.attachment-content` | Part | Content part of Attachment. |
| `.attachment-description` | Part | Description part of Attachment. |
| `.attachment-media` | Part | Media part of Attachment. |
| `.attachment-title` | Part | Title part of Attachment. |
| `.attachment-trigger` | Part | Trigger part of Attachment. |
| `.attachment-done` | State | Done state. |
| `.attachment-error` | State | Error state. |
| `.attachment-uploading` | State | Uploading state. |

## Examples

### Vanilla

#### Uploading file

```html
<div class="attachment attachment-uploading">
  <span class="attachment-media" aria-hidden="true">ZIP</span>
  <div class="attachment-content">
    <p class="attachment-title">assets.zip</p>
    <p class="attachment-description">Uploading 64 percent</p>
  </div>
  <div class="attachment-actions">
    <button class="btn btn-ghost btn-sm" type="button">Cancel</button>
  </div>
</div>
```

#### Failed upload

```html
<div class="attachment attachment-error">
  <span class="attachment-media" aria-hidden="true">IMG</span>
  <div class="attachment-content">
    <p class="attachment-title">cover.png</p>
    <p class="attachment-description">Upload failed. The file is larger than 10 MB.</p>
  </div>
  <div class="attachment-actions">
    <button class="btn btn-ghost btn-sm" type="button">Retry</button>
  </div>
</div>
```

### React

#### Uploading file

```tsx
import { Attachment, Button } from "@nnavales/ui/react";

<Attachment
  state="uploading"
  title="assets.zip"
  description="Uploading 64 percent"
  icon="ZIP"
  actions={<Button size="sm" variant="ghost">Cancel</Button>}
/>
```

#### Failed upload

```tsx
import { Attachment, Button } from "@nnavales/ui/react";

<Attachment
  state="error"
  title="cover.png"
  description="Upload failed. The file is larger than 10 MB."
  icon="IMG"
  actions={<Button size="sm" variant="ghost">Retry</Button>}
/>
```

### Svelte

#### Uploading file

```svelte
<script>
  import { Attachment, Button } from "@nnavales/ui/svelte";
</script>

<Attachment
  state="uploading"
  title="assets.zip"
  description="Uploading 64 percent"
  icon="ZIP"
>
  {#snippet actions()}
    <Button size="sm" variant="ghost">Cancel</Button>
  {/snippet}
</Attachment>
```

#### Failed upload

```svelte
<script>
  import { Attachment, Button } from "@nnavales/ui/svelte";
</script>

<Attachment
  state="error"
  title="cover.png"
  description="Upload failed. The file is larger than 10 MB."
  icon="IMG"
>
  {#snippet actions()}
    <Button size="sm" variant="ghost">Retry</Button>
  {/snippet}
</Attachment>
```
