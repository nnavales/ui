import { Mermaid } from "ui-library";

const cell = (title, node) => {
  const wrap = document.createElement("div");
  wrap.className = "stack";
  wrap.style.gap = "var(--spacing-2)";
  const label = document.createElement("span");
  label.className = "caption";
  label.textContent = title;
  wrap.append(label, node);
  return wrap;
};

const apiRow = (type, value, description) =>
  `<tr>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);white-space:nowrap"><code>${type}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border)"><code>${value}</code></td>
    <td style="padding:var(--spacing-2);border-block-end:1px solid var(--border);color:var(--muted-foreground)">${description}</td>
  </tr>`;

const DIAGRAMS = [
  ["Block", "Block layout", [
    "block-beta",
    "  columns 3",
    "  a:3",
    "  block:group1:2",
    "    columns 2",
    "    h i j k",
    "  end",
    "  g",
    "  block:group2:3",
    "    l m n o p q r",
    "  end",
  ].join("\n")],
  ["C4", "Component diagram", [
    "C4Component",
    '  title Component diagram for Internet Banking System - API Application',
    '  Container(spa, "Single Page Application", "javascript and angular", "Provides all the internet banking functionality to customers via their web browser.")',
    '  ContainerDb(db, "Database", "Relational Database Schema", "Stores user registration information, hashed authentication credentials, access logs, etc.")',
    '  System_Ext(mbs, "Mainframe Banking System", "Stores all of the core banking information about customers, accounts, transactions, etc.")',
    '  Container_Boundary(api, "API Application") {',
    '    Component(sign, "Sign In Controller", "MVC Rest Controller", "Allows users to sign in to the internet banking system")',
    '    Component(accounts, "Accounts Summary Controller", "MVC Rest Controller", "Provides customers with a summary of their bank accounts")',
    '    Component(mbsfacade, "Mainframe Banking System Facade", "Spring Bean", "A facade onto the mainframe banking system.")',
    '    Rel(sign, mbsfacade, "Uses")',
    '    Rel(accounts, db, "Read and write to", "JDBC")',
    "  }",
    '  Rel_Back(spa, sign, "Uses", "JSON/HTTPS")',
    '  Rel(spa, accounts, "Uses", "JSON/HTTPS")',
  ].join("\n")],
  ["Class", "Class diagram", [
    "classDiagram",
    "  Animal <|-- Turtle",
    "  Animal : +int age",
    "  Animal : +String name",
    "  Animal: +isMammal()",
    "  class Turtle{",
    "    +String shellColor",
    "    +swim()",
    "  }",
  ].join("\n")],
  ["Entity relationship", "ER diagram", [
    "erDiagram",
    "  CAR ||--o{ NAMED-DRIVER : allows",
    "  CAR {",
    "    string registrationNumber PK",
    "    string make",
    "    string model",
    "  }",
    "  PERSON ||--o{ NAMED-DRIVER : is",
    "  PERSON {",
    "    string firstName",
    "    string lastName",
    "  }",
  ].join("\n")],
  ["Event modeling", "Event modeling", [
    "eventmodeling",
    "",
    "timeframe 01 ui CartUI",
    "timeframe 02 command AddItem [[AddItem01]]",
    "timeframe 03 event ItemAdded [[ItemAdded]]",
    "",
    "data AddItem01 {",
    "  description: 'a cart command'",
    "  price: 20.4",
    "}",
  ].join("\n")],
  ["Flowchart", "Login flow", [
    "flowchart TD",
    "  A[Start] --> B{Valid credentials?}",
    "  B -->|Yes| C[Dashboard]",
    "  B -->|No| D[Error message]",
    "  D --> A",
  ].join("\n")],
  ["Gantt", "Gantt chart", [
    "gantt",
    "  title A Gantt Diagram",
    "  dateFormat YYYY-MM-DD",
    "  section Section",
    "    A task :a1, 2014-01-01, 30d",
    "    Another task :after a1, 20d",
    "  section Another",
    "    Task in Another :2014-01-12, 12d",
  ].join("\n")],
  ["Git graph", "Git graph", [
    "gitGraph",
    '  commit id: "ZERO"',
    "  branch develop",
    '  commit id: "A"',
    "  checkout main",
    '  commit id: "ONE"',
    "  checkout develop",
    '  commit id: "B"',
    "  checkout main",
    '  merge develop id: "MERGE"',
  ].join("\n")],
  ["Kanban", "Kanban board", [
    "kanban",
    "Todo",
    "  id3[Update Database Function]@{ ticket: MC-2037, assigned: 'knsv', priority: 'High' }",
    "  id6[Create renderer]@{}",
    "In progress",
    "  id8[Design grammar]@{ assigned: 'knsv' }",
    "Done",
    "  id5[define getData]@{}",
  ].join("\n")],
  ["Mindmap", "Mindmap", [
    "mindmap",
    "  root((Hawaii))",
    "    History",
    "      Old legends",
    "    Nature",
    "      Ocean life",
    "        Sea turtles",
    "    Culture",
    "      Hula and lei",
  ].join("\n")],
  ["Packet", "TCP packet", [
    "packet-beta",
    '  0-15: "Source Port"',
    '  16-31: "Destination Port"',
    '  32-63: "Sequence Number"',
    '  64-95: "Acknowledgment Number"',
  ].join("\n")],
  ["Pie", "Fish caught", [
    "pie title Fish caught by the crew",
    '  "Ahi" : 386',
    '  "Mahimahi" : 85',
    '  "Ono" : 15',
  ].join("\n")],
  ["Quadrant chart", "Quadrant chart", [
    "quadrantChart",
    "  title Reach and engagement of campaigns",
    "  x-axis Low Reach --> High Reach",
    "  y-axis Low Engagement --> High Engagement",
    "  quadrant-1 We should expand",
    "  quadrant-2 Need to promote",
    "  Campaign A: [0.3, 0.6]",
    "  Campaign B: [0.45, 0.23]",
    "  Campaign C: [0.57, 0.69]",
  ].join("\n")],
  ["Requirement", "Requirement diagram", [
    "requirementDiagram",
    "",
    "requirement checkout_req {",
    "  id: 1",
    "  text: Orders must be payable online.",
    "  risk: high",
    "  verifymethod: test",
    "}",
    "element checkout_service {",
    "  type: service",
    "}",
    "checkout_service - satisfies -> checkout_req",
  ].join("\n")],
  ["Sankey", "Sankey diagram", [
    "sankey-beta",
    "",
    "Electricity grid,Heating and cooling - homes,113.726",
    "Electricity grid,Industry,342.165",
    "Electricity grid,Losses,56.691",
  ].join("\n")],
  ["Sequence", "Request sequence", [
    "sequenceDiagram",
    "  autonumber",
    "  actor Customer",
    "  participant Web as Web app",
    "  participant API as API gateway",
    "  Customer->>Web: Place order",
    "  Web->>API: POST /orders",
    "  API-->>Web: 201 Created",
    "  Web-->>Customer: Order confirmed",
  ].join("\n")],
  ["State", "Order states", [
    "stateDiagram-v2",
    "  [*] --> Draft",
    "  Draft --> Submitted : submit",
    "  Submitted --> Review",
    "  Review --> Published : approved",
    "  Review --> Draft : rejected",
    "  Published --> [*]",
  ].join("\n")],
  ["Timeline", "Timeline", [
    "timeline",
    "  title Timeline of the Hawaiian Islands",
    "  section Older islands",
    "    Kauai : 5 million years old",
    "    Oahu : 3 million years old",
    "  section Younger islands",
    "    Maui : 1 million years old",
    "    Hawaii : Still growing",
  ].join("\n")],
  ["User journey", "User journey", [
    "journey",
    "  title My working day",
    "  section Go to work",
    "    Make tea: 5: Me",
    "    Go upstairs: 3: Me",
    "    Do work: 1: Me, Cat",
    "  section Go home",
    "    Sit down: 5: Me",
  ].join("\n")],
  ["XY chart", "Ocean temperature", [
    "xychart-beta",
    '  title "Ocean Temperature"',
    "  x-axis [jan, feb, mar, apr]",
    '  y-axis "Temperature" 74 --> 82',
    "  bar [76.3, 75.9, 76.0, 77.8]",
    "  line [76.3, 75.9, 76.0, 77.8]",
  ].join("\n")],
  ["Agentflow", "Agentflow", [
    "agentflow-beta TB",
    '  flow intake["Intake"]',
    '    receive["Receive request"]@{ shape: input }',
    "  end",
    '  flow processing["Processing"]',
    '    validate["Validate"]@{ shape: task }',
    '    enrich["Enrich"]@{ shape: task }',
    "    validate --> enrich",
    "  end",
    '  flow output["Output"]',
    '    publish["Publish"]@{ shape: action }',
    "  end",
    "  receive --> validate",
    "  enrich --> publish",
  ].join("\n")],
  ["Architecture", "Architecture", [
    "architecture-beta",
    "  group sources(cloud)[Sources]",
    "    service src_a(server)[Source A] in sources",
    "    service src_b(server)[Source B] in sources",
    "    service src_c(server)[Source C] in sources",
    "",
    "  group storage(database)[Storage]",
    "    service db_one(database)[DB One] in storage",
    "    service db_two(database)[DB Two] in storage",
    "    service db_three(database)[DB Three] in storage",
    "",
    "  group output(disk)[Output]",
    "    service brief(disk)[Brief] in output",
    "    service analyst(server)[Analyst] in output",
    "    service delivery(cloud)[Delivery] in output",
    "",
    "  src_a:B --> T:db_one",
    "  src_b:B --> T:db_two",
    "  src_c:B --> T:db_three",
    "  db_two:B --> T:brief",
    "  brief:R --> L:analyst",
    "  analyst:R --> L:delivery",
  ].join("\n")],
  ["Cynefin", "Cynefin", [
    "cynefin-beta",
    "  title Strategy Categorization",
    "",
    "  complex",
    '    "Market research"',
    "",
    "  complicated",
    '    "Competitive analysis"',
    "",
    "  clear",
    '    "Standard pricing"',
    "",
    "  chaotic",
    '    "Crisis management"',
    "",
    '  complex --> complicated : "Pattern identified"',
    '  complicated --> clear : "Best practice codified"',
    '  clear --> chaotic : "Complacency"',
    '  chaotic --> complex : "Stabilized"',
  ].join("\n")],
  ["Ishikawa", "Ishikawa diagram", [
    "ishikawa-beta",
    "  Blurry Photo",
    "  Process",
    "    Out of focus",
    "    Shutter speed too slow",
    "  User",
    "    Shaky hands",
    "  Equipment",
    "    Damaged sensor",
    "    Dirty sensor",
  ].join("\n")],
  ["Radar", "Radar chart", [
    "radar-beta",
    "  title Restaurant Comparison",
    '  axis food["Food Quality"], service["Service"], price["Price"]',
    '  axis ambiance["Ambiance"]',
    "",
    '  curve a["Restaurant A"]{4, 3, 2, 4}',
    '  curve b["Restaurant B"]{3, 4, 3, 3}',
    "  graticule polygon",
    "  max 5",
  ].join("\n")],
  ["Railroad", "Railroad diagram", [
    "railroad-ebnf-beta",
    'title "Arithmetic Expression Grammar"',
    "",
    'expression = term ( ( "+" | "-" ) term )* ;',
    'term = factor ( ( "*" | "/" ) factor )* ;',
    'factor = number | "(" expression ")" ;',
    'number = digit+ ;',
  ].join("\n")],
  ["Swimlane", "Swimlane", [
    "swimlane-beta LR",
    "  subgraph Customer",
    "    request[Request service]",
    "    receive[Receive update]",
    "  end",
    "",
    "  subgraph Support",
    "    triage[Triage request]",
    "    answer[Send answer]",
    "  end",
    "",
    "  request --> triage",
    "  triage -->|Known issue| answer",
    "  answer --> receive",
  ].join("\n")],
  ["Tree view", "Tree view", [
    "treeView-beta",
    "  my-project/",
    "    src/",
    "      App.tsx",
    "      utils.ts",
    "    Dockerfile",
    "    package.json",
  ].join("\n")],
  ["Treemap", "Treemap", [
    "treemap-beta",
    '"Budget"',
    '  "Operations"',
    '    "Salaries": 700000',
    '    "Equipment": 200000',
    "  \"Marketing\"",
    '    "Advertising": 400000',
    '    "Events": 100000',
  ].join("\n")],
  ["Use case", "Use case diagram", [
    "usecase-beta",
    "direction LR",
    "actor Customer",
    'Browse("Browse catalog")',
    "Checkout(\"Checkout\")",
    "Customer --> Browse",
    "Customer --> Checkout",
    "Checkout ..> : include Browse",
  ].join("\n")],
  ["Venn", "Venn diagram", [
    "venn-beta",
    "  title What makes a good feature",
    "  set Desirable",
    "  set Feasible",
    "  set Viable",
    "",
    '  union Desirable,Feasible["Buildable"]',
    '  union Feasible,Viable["Sustainable"]',
    '  union Desirable,Viable["Marketable"]',
    '  union Desirable,Feasible,Viable["Ship it"]',
  ].join("\n")],
  ["Wardley map", "Wardley map", [
    "wardley-beta",
    "title Tea Shop Value Chain",
    "",
    "anchor Business [0.95, 0.63]",
    "component Cup of Tea [0.79, 0.61]",
    "component Tea [0.63, 0.81]",
    "component Hot Water [0.52, 0.80]",
    "component Kettle [0.43, 0.35]",
    "component Power [0.10, 0.70]",
    "",
    "Business -> Cup of Tea",
    "Cup of Tea -> Tea",
    "Tea -> Hot Water",
    "Hot Water -> Kettle",
    "Kettle -> Power",
    "",
    "evolve Kettle 0.62",
    "evolve Power 0.89",
  ].join("\n")],
];

function createDiagram({ label, source }) {
  const host = document.createElement("div");
  host.className = "mermaid";
  host.setAttribute("aria-label", label);
  const pre = document.createElement("pre");
  pre.className = "mermaid-source";
  pre.textContent = source;
  const render = document.createElement("div");
  render.className = "mermaid-render";
  host.append(pre, render);
  return host;
}

export default {
  title: "Data/Mermaid",
};

export const Overview = {
  render: () => {
    const root = document.createElement("div");
    root.style.display = "flex";
    root.style.flexDirection = "column";
    root.style.gap = "calc(var(--u) * 4)";
    root.style.padding = "calc(var(--u) * 4)";
    root.style.width = "100%";
    root.style.minWidth = "0";
    root.style.boxSizing = "border-box";
    root.style.maxWidth = "calc(var(--u) * 180)";

    const examples = document.createElement("div");
    examples.style.display = "flex";
    examples.style.flexDirection = "column";
    examples.style.gap = "calc(var(--u) * 4)";
    examples.style.minWidth = "0";

    for (const [title, label, source] of DIAGRAMS) {
      examples.append(cell(title, createDiagram({ label, source })));
    }

    const api = document.createElement("div");
    api.innerHTML = `
      <div class="stack" style="gap:var(--spacing-3)">
        <p class="detail">API</p>
        <p class="caption">Diagramas Mermaid renderizados como SVG con Pele. Requiere el peer opcional <code>pele.js</code>; sin el peer, la fuente queda visible como texto.</p>
        <div style="overflow:auto">
          <table style="width:100%;border-collapse:collapse;font-size:var(--text-xs)">
            <thead>
              <tr>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Tipo</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Valor</th>
                <th style="text-align:left;padding:var(--spacing-2);border-block-end:1px solid var(--border)">Uso</th>
              </tr>
            </thead>
            <tbody>
              ${apiRow("Base", "mermaid", "Contenedor del diagrama.")}
              ${apiRow("Hijos", "mermaid-source / mermaid-render", "Fuente del diagrama y salida SVG.")}
              ${apiRow("JS", "Mermaid.init/of/destroy", "Ciclo de vida.")}
              ${apiRow("Controller", "render/source", "Re-renderiza con el tema actual y lee la fuente.")}
              ${apiRow("Motor", "Pele", "Todo diagrama Mermaid se renderiza con Pele, cambie el tema solo.")}
            </tbody>
          </table>
        </div>
      </div>`;

    root.append(examples, api);
    Mermaid.init(root);
    return root;
  },
};
