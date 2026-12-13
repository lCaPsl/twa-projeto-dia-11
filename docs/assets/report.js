const pages = [
  ["index.html", "Overview"],
  ["readme.html", "README"],
  ["integration.html", "PokéAPI"],
  ["group.html", "Group"],
  ["structure.html", "Structure"],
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
  header.className = "wrap"
  header.innerHTML = `<p class="kicker">TWA 2026/27 · ISLA Gaia · Turma Dia · group 11</p><nav class="site" aria-label="Report sections">${links}</nav>`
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
