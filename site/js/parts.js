// The Assets panel: one checkbox per mesh found in the given sources (the loaded model, the ornaments group).
// Each mesh's own .visible is the only state. Checkboxes copy it when the panel opens and write to it on change,
// so a group visibility set elsewhere (modes.js hides ornaments outside Studio) is never touched here.

export function enableAssets(sources) {
  const button = document.getElementById("assets");
  const dialog = document.getElementById("assets-card");
  const container = document.getElementById("assets-list");
  const registry = [], groups = [], used = new Set(), seen = new Set();
  let unnamed = 0, groupCount = 0;

  for (const { label, root } of sources) {
    const items = [];
    root.traverse((object) => {
      if (!object.isMesh || seen.has(object)) return;
      seen.add(object);
      const base = object.name.trim() || `Element ${++unnamed}`;
      let name = base;
      for (let n = 2; used.has(name); n++) name = `${base} (${n})`;
      used.add(name);
      const part = { name, object, input: null };
      registry.push(part);
      items.push(part);
    });
    if (items.length) groups.push({ label, items });
  }
  if (!registry.length) return;

  for (const { label, items } of groups) {
    const section = document.createElement("section");
    section.className = "asset-group";
    const heading = document.createElement("h2");
    heading.id = `assets-group-${++groupCount}`;
    heading.textContent = label;
    section.setAttribute("aria-labelledby", heading.id);
    const list = document.createElement("ul");
    list.className = "asset-list";
    for (const part of items) {
      const row = document.createElement("li");
      const wrap = document.createElement("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = part.object.visible;
      input.addEventListener("change", () => { part.object.visible = input.checked; });
      part.input = input;
      const name = document.createElement("span");
      name.textContent = part.name;
      wrap.append(input, name);
      row.append(wrap);
      list.append(row);
    }
    section.append(heading, list);
    container.append(section);
  }

  const sync = () => {
    for (const part of registry) part.input.checked = part.object.visible;
  };
  const setAll = (visible) => {
    for (const part of registry) part.object.visible = visible;
    sync();
  };

  button.addEventListener("click", () => {
    sync();
    dialog.showModal();
  });
  // A tap beside the sheet lands on the dialog itself.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.getElementById("assets-show").addEventListener("click", () => setAll(true));
  document.getElementById("assets-hide").addEventListener("click", () => setAll(false));
  button.disabled = false;
}
