const pages = [
  ["index.html", "Overview"],
  ["readme.html", "README"],
  ["integration.html", "PokéAPI"],
  ["group.html", "Group"],
  ["structure.html", "Structure"],
  ["relations.html", "Relations"],
  ["criteria.html", "Criteria"],
  ["declaration.html", "AI declaration"],
]

const header = document.getElementById("site-header")
if (header) {
  const here = (location.pathname.split("/").pop() || "index").replace(/\.html$/, "") || "index"
  const links = pages
    .map(([href, label]) => {
      const id = href.replace(/\.html$/, "")
      const current = id === here ? ' aria-current="page"' : ""
      return `<a href="${href}"${current}>${label}</a>`
    })
    .join("")
  const app = [
    ["http://127.0.0.1:5173/", "Home"],
    ["http://127.0.0.1:5173/items", "Items"],
    ["http://127.0.0.1:5173/pokemon", "Pokémon"],
    ["http://127.0.0.1:5173/moves", "Moves"],
    ["http://127.0.0.1:5173/abilities", "Abilities"],
  ].map(([href, label]) => `<a href="${href}">${label}</a>`).join("")
  header.className = "wrap"
  header.innerHTML = `<nav class="site" aria-label="Report sections">${links}</nav><p class="status">Running app at <a href="http://127.0.0.1:5173/">http://127.0.0.1:5173/</a></p><nav class="app-nav" aria-label="Application">${app}</nav>`
}

document.querySelectorAll(".filters button").forEach((button) => {
  button.addEventListener("click", () => {
    const bar = button.parentElement
    bar.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", "false"))
    button.setAttribute("aria-pressed", "true")
    const filter = button.dataset.filter
    document.querySelectorAll("#check tbody tr").forEach((row) => {
      row.classList.toggle("hide", filter !== "all" && row.dataset.state !== filter)
    })
  })
})
