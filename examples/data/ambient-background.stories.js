import { AmbientBackground } from "ui-library";
export default {
 title: "Data/AmbientBackground",
};

let ambientUid = 0;

const apiRow = (type, value, description) =>
 `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

function defaultAccentHex() {
 const probe = document.createElement("span");
 probe.style.color = "var(--accent-blue)";
 document.body.appendChild(probe);
 const channels = getComputedStyle(probe).color.match(/\d+/g) ?? [];
 probe.remove();
 if (channels.length < 3) return "#4a90d9";
 return "#" + channels.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

export const Overview = {
 render: () => {
 const root = document.createElement("div");
 root.style.display = "flex";
 root.style.flexDirection = "column";

 const hero = document.createElement("section");
 hero.className = "ambient hero";
 hero.id = "story-ambient-" + ++ambientUid;
 hero.style.cssText = "position:relative;min-height:100dvh;width:100%;overflow:hidden;";
 root.append(hero);

 const below = document.createElement("div");
 below.style.cssText = "display:flex;flex-direction:column;gap:calc(var(--u) * 4);padding:calc(var(--u) * 4);max-width:calc(var(--u) * 180);";
 const intro = document.createElement("div");
 intro.className = "stack";
 intro.style.gap = "var(--spacing-2)";
 intro.innerHTML = `<p class="detail">AmbientBackground</p><p class="caption">Fondo animado (shader + grid) que ocupa el espacio de su contenedor. Solo fondo, sin contenido interno. El color de acento sale de <code>--accent-blue</code> por defecto y se puede cambiar con <code>AmbientBackground.setAccent(el, hex|null)</code>.</p>`;

 const controls = document.createElement("div");
 controls.style.cssText = "display:flex;align-items:center;gap:var(--spacing-3);flex-wrap:wrap;";
 const accentLabel = document.createElement("label");
 accentLabel.className = "caption";
 accentLabel.htmlFor = hero.id + "-accent";
 accentLabel.textContent = "Acento";
 const accentInput = document.createElement("input");
 accentInput.type = "color";
 accentInput.id = hero.id + "-accent";
 accentInput.value = defaultAccentHex();
 accentInput.style.cssText = "width:calc(var(--u) * 6);height:calc(var(--u) * 4);padding:0;border:1px solid var(--border);border-radius:var(--radius);background:transparent;cursor:pointer;";
 accentInput.addEventListener("input", () => AmbientBackground.setAccent(hero, accentInput.value));
 const reset = document.createElement("button");
 reset.type = "button";
 reset.className = "btn btn-ghost";
 reset.textContent = "Restablecer";
 reset.addEventListener("click", () => {
  AmbientBackground.setAccent(hero, null);
  accentInput.value = defaultAccentHex();
 });
 controls.append(accentLabel, accentInput, reset);
 intro.append(controls);
 below.append(intro);

 const api = document.createElement("div");
 api.innerHTML = `
  <div class="stack" style="gap:var(--spacing-3)">
   <p class="detail">API</p>
   <div style="overflow:auto">
    <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
     <thead><tr>
      <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Miembro</th>
      <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo / firma</th>
      <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Descripción</th>
     </tr></thead>
     <tbody>
      ${apiRow("AmbientBackground.init", "(root?) => controllers[]", "Inicializa hosts dentro de root.")}
      ${apiRow("AmbientBackground.of", "(el) => controller|undefined", "Obtiene controller del host.")}
      ${apiRow("AmbientBackground.create", "() => HTMLElement", "Crea un host .ambient.hero listo.")}
      ${apiRow("AmbientBackground.mount", "(container) => controller|null", "Crea y monta en container.")}
      ${apiRow("AmbientBackground.setAccent", "(el, hex|null) => boolean", "Cambia el acento desde un hex (#rgb, #rrggbb o #rrggbbaa). null restaura el default del tema.")}
     </tbody>
    </table>
   </div>
  </div>`;
 below.append(api);
 root.append(below);

 AmbientBackground.init(root);
 return root;
 },
};
