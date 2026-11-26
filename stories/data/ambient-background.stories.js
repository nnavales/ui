import { AmbientBackground } from "ui-library";
export default {
  title: "Data/AmbientBackground",
};

let ambientUid = 0;

function createHost({ title, body }) {
  const host = document.createElement("section");
  host.className = "ambient";
  host.id = "story-ambient-" + ++ambientUid;
  host.setAttribute("data-ambient-background", "");
  host.style.cssText =
    "position:relative;min-height:280px;overflow:hidden;" +
    "border:1px solid var(--border);border-radius:var(--radius)";

  const content = document.createElement("div");
  content.className = "ambient-content";
  content.style.cssText =
    "position:relative;z-index:2;padding:32px;max-width:520px;color:var(--foreground)";
  const heading = document.createElement("h2");
  heading.textContent = title;
  heading.style.cssText = "margin:0 0 8px;font-size:24px";
  const text = document.createElement("p");
  text.textContent = body;
  text.style.cssText = "margin:0;font-size:14px;color:var(--muted-foreground)";
  content.append(heading, text);
  host.appendChild(content);
  return host;
}

export const Default = {
  render: () => {
    const root = document.createElement("div");
    root.style.maxWidth = "720px";
    root.appendChild(createHost({
      title: "Ambient background",
      body: "An animated shader layer and a canvas grid render into the host automatically.",
    }));
    AmbientBackground.init(root);
    return root;
  },
};
