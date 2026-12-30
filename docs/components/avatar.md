# Avatar

CSS-only avatar with image or initials content and an optional status dot.

## When to use

- Use Avatar to represent a person or team with an image or initials.
- Use AvatarGroup to show several avatars in a row and AvatarMore to count the rest.

## When not to use

- Do not use Avatar as a standalone brand logo. Use an image in your layout instead.
- Do not add a status dot unless the status is meaningful.

## Minimal usage

### Vanilla

```html
<span class="avatar">
  <img src="/avatars/ada.png" alt="Ada Lovelace">
</span>
```

### React

```tsx
import { Avatar } from "@nnavales/ui/react";

<Avatar imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />
```

### Svelte

```svelte
<script>
  import { Avatar } from "@nnavales/ui/svelte";
</script>

<Avatar imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />
```

## API

### Vanilla

This component has no vanilla methods or options. Use the CSS classes, attributes, and variables below.

### React

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `imageSrc` | Prop | `string` | - | When set, renders a bare `<img>` instead of fallback content. |
| `imageAlt` | Prop | `string` | `""` | Alt text for the image. |
| `size` | Prop | `AvatarSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `status` | Prop | `boolean` | `false` | Presence dot. Its color is set through `statusColor`. |
| `statusColor` | Prop | `string` | - | Color of the status indicator. |
| `children` | Slot | `ReactNode` | - | Initials or other fallback content when `imageSrc` is not set. |

#### Children and subcomponents

#### AvatarGroup

Overlapping row of avatars.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### AvatarMore

Trailing "+N" tile inside an `AvatarGroup`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `className` | Prop | `string` | - | Additional CSS classes. |

### Svelte

#### Props

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `imageSrc` | Prop | `string` | - | When set, renders a bare `<img>` instead of fallback content. |
| `imageAlt` | Prop | `string` | `""` | Alt text for the image. |
| `size` | Prop | `AvatarSize` | `"md"` | Visual size. Values: sm, md, lg. |
| `status` | Prop | `boolean` | `false` | Presence dot. Its color is set through `statusColor`. |
| `statusColor` | Prop | `string` | - | Color of the status indicator. |
| `children` | Slot | `Snippet` | - | Initials or other fallback content when `imageSrc` is not set. |

#### Children and subcomponents

#### AvatarGroup

Overlapping row of avatars.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### AvatarMore

Trailing "+N" tile inside an `AvatarGroup`.

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

#### Advanced props and events

| Name | Kind | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `class` | Prop | `string` | - | Additional CSS classes. |

### CSS classes

| Class | Kind | Description |
| --- | --- | --- |
| `.avatar` | Base | CSS-only avatar with image or initials content and an optional status dot. |
| `.avatar-sm` | Size | Small size. |
| `.avatar-lg` | Size | Large size. |
| `.avatar-group` | Part | Group part of Avatar. |
| `.avatar-more` | Part | More part of Avatar. |
| `.avatar-status` | Part | Status part of Avatar. |

## Examples

### Vanilla

#### Initials and status

```html
<span class="avatar avatar-lg">
  AL
  <span class="avatar-status" aria-label="Online"></span>
</span>
```

#### Avatar group

```html
<span class="avatar-group">
  <span class="avatar avatar-sm"><img src="/avatars/ada.png" alt="Ada Lovelace"></span>
  <span class="avatar avatar-sm">GR</span>
  <span class="avatar-more">+5</span>
</span>
```

### React

#### Initials and status

```tsx
import { Avatar } from "@nnavales/ui/react";

<Avatar size="lg" status statusColor="#2fbf71">AL</Avatar>
```

#### Avatar group

```tsx
import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/react";

<AvatarGroup>
  <Avatar size="sm" imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />
  <Avatar size="sm">GR</Avatar>
  <AvatarMore>+5</AvatarMore>
</AvatarGroup>
```

### Svelte

#### Initials and status

```svelte
<script>
  import { Avatar } from "@nnavales/ui/svelte";
</script>

<Avatar size="lg" status statusColor="#2fbf71">AL</Avatar>
```

#### Avatar group

```svelte
<script>
  import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/svelte";
</script>

<AvatarGroup>
  <Avatar size="sm" imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />
  <Avatar size="sm">GR</Avatar>
  <AvatarMore>+5</AvatarMore>
</AvatarGroup>
```
