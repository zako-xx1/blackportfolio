import Screen from './Screen.jsx'

export default function Work({ projects }) {
  return <div id="work">{projects.map(p => <Screen key={p.name} shape={p.shape}>
    {p.concept && <p className="note">Concept project</p>}
    <h2>{p.name}</h2><p>{p.text}</p><p className="note">{p.tools}</p>
    {p.link && <a className="btn" href={p.link} target="_blank" rel="noopener">View project</a>}
  </Screen>)}</div>
}
