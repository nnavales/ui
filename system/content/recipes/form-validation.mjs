export default {
  slug: "form-validation",
  title: `Form validation`,
  summary: `Validate fields with Field, Input, and Button, show errors inline, and confirm success with Toast.`,
  description: `This recipe shows a short profile form. Each field keeps its error next to the control. The form validates on submit and moves focus to the first invalid field.`,
  components: [
    `Field`,
    `Input`,
    `Textarea`,
    `Label`,
    `Button`,
    `Toast`,
  ],
  code: {
    vanilla: `<form id="profile-form" class="stack" novalidate>
  <div class="field" data-field="email">
    <div class="field-content">
      <label class="field-title" for="email">Email</label>
      <p class="field-description">We never share your address.</p>
    </div>
    <input class="input" id="email" name="email" type="email" required aria-describedby="email-error">
    <p class="field-error" id="email-error" hidden>Enter a valid email address.</p>
  </div>
  <div class="field" data-field="bio">
    <div class="field-content">
      <label class="field-title" for="bio">Bio</label>
    </div>
    <textarea class="textarea" id="bio" name="bio" rows="3" required aria-describedby="bio-error"></textarea>
    <p class="field-error" id="bio-error" hidden>Add a short bio.</p>
  </div>
  <div class="cluster">
    <button class="btn btn-action" type="submit">Save profile</button>
    <button class="btn btn-ghost" type="reset">Reset</button>
  </div>
</form>
<script type="module">
  import { Textarea, Toast } from "@nnavales/ui";
  Textarea.init(document);

  const form = document.getElementById("profile-form");
  const rules = {
    email: (value) => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(value) ? "" : "Enter a valid email address.",
    bio: (value) => value.trim().length >= 10 ? "" : "Add a short bio.",
  };

  function validateField(input) {
    const field = input.closest("[data-field]");
    const error = field.querySelector(".field-error");
    const message = rules[input.name](input.value);
    input.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
    error.hidden = !message;
    return !message;
  }

  form.addEventListener("input", (event) => {
    if (rules[event.target.name]) validateField(event.target);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const inputs = [...form.querySelectorAll("input[name], textarea[name]")];
    const valid = inputs.map(validateField).every(Boolean);
    if (!valid) {
      inputs.find((input) => input.getAttribute("aria-invalid") === "true")?.focus();
      return;
    }
    Toast.show({ type: "success", title: "Profile saved" });
  });
</script>`,
    react: `import { useState } from "react";
import { Button, Field, Input, Textarea, Toast } from "@nnavales/ui/react";

const rules = {
  email: (value: string) => (/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(value) ? "" : "Enter a valid email address."),
  bio: (value: string) => (value.trim().length >= 10 ? "" : "Add a short bio."),
};

export function ProfileForm() {
  const [values, setValues] = useState({ email: "", bio: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(next = values) {
    const nextErrors = {
      email: rules.email(next.email),
      bio: rules.bio(next.bio),
    };
    setErrors(nextErrors);
    return !nextErrors.email && !nextErrors.bio;
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!validate()) return;
    Toast.show({ type: "success", title: "Profile saved" });
  }

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <Field title="Email" htmlFor="email" description="We never share your address." error={errors.email}>
        <Input
          id="email"
          type="email"
          value={values.email}
          aria-invalid={Boolean(errors.email)}
          onChange={(event) => setValues({ ...values, email: event.target.value })}
        />
      </Field>
      <Field title="Bio" htmlFor="bio" error={errors.bio}>
        <Textarea
          id="bio"
          rows={3}
          value={values.bio}
          aria-invalid={Boolean(errors.bio)}
          onChange={(event) => setValues({ ...values, bio: event.target.value })}
        />
      </Field>
      <div className="cluster">
        <Button type="submit" variant="action">Save profile</Button>
        <Button type="reset" variant="ghost">Reset</Button>
      </div>
    </form>
  );
}`,
    svelte: `<script lang="ts">
  import { Button, Field, Input, Textarea, Toast } from "@nnavales/ui/svelte";

  let values = $state({ email: "", bio: "" });
  let errors = $state<Record<string, string>>({});
  const rules = {
    email: (value: string) => (/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(value) ? "" : "Enter a valid email address."),
    bio: (value: string) => (value.trim().length >= 10 ? "" : "Add a short bio."),
  };

  function validate() {
    errors = { email: rules.email(values.email), bio: rules.bio(values.bio) };
    return !errors.email && !errors.bio;
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!validate()) return;
    Toast.show({ type: "success", title: "Profile saved" });
  }
</script>

<form class="stack" onsubmit={submit} novalidate>
  <Field title="Email" htmlFor="email" description="We never share your address." error={errors.email}>
    <Input
      id="email"
      type="email"
      value={values.email}
      aria-invalid={Boolean(errors.email)}
      oninput={(event) => (values = { ...values, email: event.currentTarget.value })}
    />
  </Field>
  <Field title="Bio" htmlFor="bio" error={errors.bio}>
    <Textarea
      id="bio"
      rows={3}
      value={values.bio}
      aria-invalid={Boolean(errors.bio)}
      oninput={(event) => (values = { ...values, bio: event.currentTarget.value })}
    />
  </Field>
  <div class="cluster">
    <Button type="submit" variant="action">Save profile</Button>
    <Button type="reset" variant="ghost">Reset</Button>
  </div>
</form>`,
  },
  notes: [
    `Keep the error text next to the field and link it with \`aria-describedby\`.`,
    `Set \`aria-invalid="true"\` on the control only after validation fails.`,
    `Move focus to the first invalid control on submit.`,
    `Use \`novalidate\` on the form when you own the validation messages.`,
    `Use Toast only after the server confirms the save.`,
  ],
};
