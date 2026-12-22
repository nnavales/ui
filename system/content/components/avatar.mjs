export default {
  slug: "avatar",
  when: [
    `Use Avatar to represent a person or team with an image or initials.`,
    `Use AvatarGroup to show several avatars in a row and AvatarMore to count the rest.`,
  ],
  avoid: [
    `Do not use Avatar as a standalone brand logo. Use an image in your layout instead.`,
    `Do not add a status dot unless the status is meaningful.`,
  ],
  minimal: {
    vanilla: `<span class="avatar">
  <img src="/avatars/ada.png" alt="Ada Lovelace">
</span>`,
    react: `import { Avatar } from "@nnavales/ui/react";

<Avatar imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />`,
    svelte: `<script>
  import { Avatar } from "@nnavales/ui/svelte";
</script>

<Avatar imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />`,
  },
  examples: {
    vanilla: [
      [`Initials and status`, `<span class="avatar avatar-lg">
  AL
  <span class="avatar-status" aria-label="Online"></span>
</span>`],
      [`Avatar group`, `<span class="avatar-group">
  <span class="avatar avatar-sm"><img src="/avatars/ada.png" alt="Ada Lovelace"></span>
  <span class="avatar avatar-sm">GR</span>
  <span class="avatar-more">+5</span>
</span>`],
    ],
    react: [
      [`Initials and status`, `import { Avatar } from "@nnavales/ui/react";

<Avatar size="lg" status statusColor="#2fbf71">AL</Avatar>`],
      [`Avatar group`, `import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/react";

<AvatarGroup>
  <Avatar size="sm" imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />
  <Avatar size="sm">GR</Avatar>
  <AvatarMore>+5</AvatarMore>
</AvatarGroup>`],
    ],
    svelte: [
      [`Initials and status`, `<script>
  import { Avatar } from "@nnavales/ui/svelte";
</script>

<Avatar size="lg" status statusColor="#2fbf71">AL</Avatar>`],
      [`Avatar group`, `<script>
  import { Avatar, AvatarGroup, AvatarMore } from "@nnavales/ui/svelte";
</script>

<AvatarGroup>
  <Avatar size="sm" imageSrc="/avatars/ada.png" imageAlt="Ada Lovelace" />
  <Avatar size="sm">GR</Avatar>
  <AvatarMore>+5</AvatarMore>
</AvatarGroup>`],
    ],
  },
};
