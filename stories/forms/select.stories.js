import { Icons, Select } from "ui-library";
let uid = 0;

const option = (value, label, selected = false, icon = "infoCircle") =>
  `<div class="select-item" data-value="${value}"${selected ? " data-selected" : ""}>` +
  `<span data-icon="${icon}"></span>${label}</div>`;

const select = ({ variant = "default", open = false } = {}) => {
  const root = document.createElement("div");
  root.className = "field";
  root.style.maxWidth = "280px";
  const id = `select-story-${++uid}`;

  let body = "";
  let placeholder = "Select a fruit";
  let selected = false;

  if (variant === "search") {
    body = `<div class="select-search">
        <span class="select-search-icon" data-icon="search"></span>
        <input class="input" type="search" placeholder="Search...">
      </div>
      <div class="select-group">${option("apple", "Apple")}${option("banana", "Banana")}${option(
        "cherry",
        "Cherry"
      )}${option("date", "Date")}</div>`;
  } else if (variant === "grouped") {
    body = `<div class="select-group">
        <div class="select-label">Fruit</div>
        ${option("apple", "Apple", true)}${option("banana", "Banana")}
      </div>
      <div class="select-group">
        <div class="select-label">Vegetables</div>
        ${option("carrot", "Carrot")}${option("pepper", "Pepper")}
      </div>`;
    selected = true;
    placeholder = "Apple";
  } else if (variant === "long") {
    const names = [
      "Afghanistan", "Brazil", "Canada", "Denmark", "Egypt", "Finland", "Greece",
      "Honduras", "India", "Japan", "Kenya", "Lebanon", "Mexico", "Norway",
      "Oman", "Portugal", "Qatar", "Romania", "Spain", "Turkey", "Ukraine", "Vietnam",
    ];
    body = `<div class="select-group">${names
      .map((name, index) => option(name.toLowerCase(), name, index === 0))
      .join("")}</div>
      <div class="select-hint" data-direction="down" aria-hidden="true"><span data-icon="chevronDown"></span></div>`;
    selected = true;
    placeholder = "Afghanistan";
  } else {
    body = `<div class="select-group">${option("apple", "Apple", variant === "default")}${option(
      "banana",
      "Banana"
    )}${option("cherry", "Cherry")}${option("date", "Date")}</div>`;
    selected = variant === "default";
  }

  const invalid = variant === "invalid";
  const disabled = variant === "disabled";

  root.innerHTML = `
    <label class="label" for="${id}">Fruit</label>
    <div class="select"${open ? ' data-open=""' : ""}>
      <button class="select-trigger" type="button" id="${id}"${
        disabled ? " disabled" : ""
      }${invalid ? ' data-invalid="" aria-invalid="true"' : ""}${
        open ? ' aria-expanded="true"' : ""
      }>
        <span class="select-value"${selected || invalid ? "" : " data-placeholder"}>${placeholder}</span>
      </button>
      <div class="select-content">${body}</div>
    </div>
    ${invalid ? '<p class="field-error">Please choose a fruit.</p>' : ""}`;
  return root;
};

const renderSelect = (options) => () => {
  const root = select(options);
  Icons.hydrate(root);
  Select.init(root);
  return root;
};

export default {
  title: "Forms/Select",
};

export const Default = {
  render: renderSelect({}),
};

export const Open = {
  render: renderSelect({ open: true }),
};

export const Search = {
  render: renderSelect({ variant: "search", open: true }),
};

export const Grouped = {
  render: renderSelect({ variant: "grouped", open: true }),
};

export const Disabled = {
  render: renderSelect({ variant: "disabled" }),
};

export const Invalid = {
  render: renderSelect({ variant: "invalid" }),
};

export const LongListWithHint = {
  render: renderSelect({ variant: "long", open: true }),
};

export const Gallery = {
  render: () => {
    const root = document.createElement("div");
    root.className = "field-group";
    const variants = [
      ["Default", {}],
      ["Open", { open: true }],
      ["Searchable", { variant: "search", open: true }],
      ["Grouped", { variant: "grouped", open: true }],
      ["Disabled", { variant: "disabled" }],
      ["Invalid", { variant: "invalid" }],
      ["Long list with hint", { variant: "long", open: true }],
    ];
    root.innerHTML = variants
      .map(([title]) => `<div><p class="field-title">${title}</p><div data-specimen></div></div>`)
      .join("");
    root.querySelectorAll("[data-specimen]").forEach((host, index) => {
      host.append(select(variants[index][1]));
    });
    Icons.hydrate(root);
    Select.init(root);
    return root;
  },
};
