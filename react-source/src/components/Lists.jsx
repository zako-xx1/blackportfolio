/* Plain typeset lists. A list with nothing in it is not shown. */
const List = ({ id, title, rows }) => rows.length > 0 && <section id={id} className="list">
  <h2>{title}</h2>
  <dl>{rows.map(([name, text, side, link], i) => <div key={i}>
    <dt>{link ? <a href={link} target="_blank" rel="noopener">{name}</a> : name}</dt><dd>{text}</dd>{side && <dd className="side">{side}</dd>}
  </div>)}</dl>
</section>

export default function Lists({ site }) {
  return <div className="lists" data-shape="none">
    <List id="more" title="More concepts" rows={site.moreProjects.map(p => [p.name, p.text, p.tools, p.link])} />
    <List id="experience" title="Experience" rows={site.experience.map(j => [j.role, j.text, `${j.company}, ${j.dates}`])} />
    <List id="skills" title="Skills" rows={site.skills.map(s => [s.name, s.items])} />
    <List id="certificates" title="Certificates" rows={site.certificates.map(c => [c.name, c.by, c.dates, c.link])} />
    <List id="cv" title="CV" rows={site.cvs.map(c => [c.name, 'One page, PDF', 'Open', c.file])} />
  </div>
}
