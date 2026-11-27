export default { title: "Introduction" };

export const Overview = {
 render: () => {
 const root = document.createElement("div");
 root.innerHTML = `
 <h1 class="type-title">UI Library</h1>
 <p>All examples come from <code>examples/</code>. One scale in
 <code>src/styles/tokens.css</code>; every medium is a port in
 <code>ports/</code>.</p>
 `;
 return root;
 },
};
