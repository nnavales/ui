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
 "position:relative;min-height:calc(var(--u) * 70);overflow:hidden;" +
 "border:1px solid var(--border);border-radius:var(--radius)";

 const content = document.createElement("div");
 content.className = "content ambient-content";
 content.style.cssText =
 "position:relative;padding:calc(var(--u) * 8);max-width:calc(var(--u) * 130)";
 const heading = document.createElement("h1");
 heading.textContent = title;
 const text = document.createElement("p");
 text.textContent = body;
 content.append(heading, text);
 host.appendChild(content);
 return host;
}

export const Default = {
 render: () => {
 const root = document.createElement("div");
 root.style.maxWidth = "calc(var(--u) * 180)";
 root.appendChild(createHost({
 title: "Ambient background",
 body: "An animated shader layer and a canvas grid render into the host automatically.",
 }));
 AmbientBackground.init(root);
 return root;
 },
};
