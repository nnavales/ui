import { Combobox, Icons } from "ui-library";
const frameworks = [
  ["react", "React"],
  ["vue", "Vue"],
  ["svelte", "Svelte"],
  ["angular", "Angular"],
];

const option = ([value, label], selected = false, icon = "infoCircle") =>
  `<div class="combobox-item" data-value="${value}"${selected ? " data-selected" : ""}>` +
  `<span data-icon="${icon}"></span>${label}</div>`;

const combobox = ({ variant = "single", open = false } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "320px";

  const multiple = variant === "multiple" || variant === "chips";
  const empty = variant === "empty";
  const disabled = variant === "disabled";
  const invalid = variant === "invalid";
  const inputValue = variant === "single" ? "React" : "";

  let field;
  if (multiple) {
    const chipsClass = variant === "chips" ? "combobox-chips combobox-chips-secondary" : "combobox-chips";
    field = `<div class="${chipsClass}">
      <input class="combobox-chips-input" type="text" placeholder="Add frameworks..." aria-label="Frameworks"${
        disabled ? " disabled" : ""
      }>
    </div>`;
  } else {
    field = `<input class="input combobox-input" type="text" value="${inputValue}" placeholder="Search frameworks..." aria-label="Framework"${
      disabled ? " disabled" : ""
    }${invalid ? ' data-invalid="" aria-invalid="true"' : ""}>
    <button class="combobox-clear" type="button" aria-label="Clear"${
      inputValue ? "" : " hidden"
    }></button>`;
  }

  let body;
  if (empty) {
    body = '<div class="combobox-empty">No frameworks found.</div>';
  } else if (variant === "groups") {
    body = `<div class="combobox-group">
      <div class="combobox-label">Lightweight</div>
      ${option(frameworks[0])}${option(frameworks[2])}
    </div>
    <div class="combobox-group">
      <div class="combobox-label">Full featured</div>
      ${option(frameworks[1])}${option(frameworks[3])}
    </div>`;
  } else {
    body = `<div class="combobox-list">${frameworks
      .map((entry, index) =>
        option(entry, (variant === "single" && index === 0) || (multiple && index < 2))
      )
      .join("")}</div>`;
  }

  root.innerHTML = `
    <label class="label">Framework${multiple ? "s" : ""}</label>
    <div class="combobox"${multiple ? ' data-multiple=""' : ""}${
      open ? ' data-open=""' : ""
    }${disabled ? ' data-disabled=""' : ""}${invalid ? ' data-invalid=""' : ""}>
      ${field}
      <div class="combobox-content">${body}</div>
    </div>
    ${invalid ? '<p class="field-error">Choose a valid framework.</p>' : ""}`;
  return root;
};

const renderCombobox = (options) => () => {
  const root = combobox(options);
  Icons.hydrate(root);
  Combobox.init(root);
  return root;
};

export default {
  title: "Forms/Combobox",
};

export const Single = {
  render: renderCombobox({}),
};

export const Open = {
  render: renderCombobox({ open: true }),
};

export const Multiple = {
  render: renderCombobox({ variant: "multiple", open: true }),
};

export const Chips = {
  render: renderCombobox({ variant: "chips", open: true }),
};

export const Groups = {
  render: renderCombobox({ variant: "groups", open: true }),
};

export const Empty = {
  render: renderCombobox({ variant: "empty", open: true }),
};

export const Disabled = {
  render: renderCombobox({ variant: "disabled" }),
};

export const Invalid = {
  render: renderCombobox({ variant: "invalid" }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Single", {}],
      ["Open", { open: true }],
      ["Multiple with chips", { variant: "multiple", open: true }],
      ["Chips, secondary tone", { variant: "chips", open: true }],
      ["Grouped", { variant: "groups", open: true }],
      ["Empty", { variant: "empty", open: true }],
      ["Disabled", { variant: "disabled" }],
      ["Invalid", { variant: "invalid" }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(combobox(variants[index][1]));
    });
    Icons.hydrate(root);
    Combobox.init(root);
    return root;
  },
};
