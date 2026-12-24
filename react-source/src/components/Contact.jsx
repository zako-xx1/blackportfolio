export default function Contact({ site }) {
  return <section id="contact" className="end" data-shape="portrait">
    <div className="copy">
      <h2>{site.contactTitle}</h2>
      <p className="mail"><a href={`mailto:${site.email}`}>{site.email}</a><br /><a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a></p>
      {site.links.map(l => <a key={l.name} className="btn" href={l.link} target="_blank" rel="noopener">{l.name}</a>)}
      <p className="note">© 2026 {site.first} {site.last}</p>
    </div>
  </section>
}
