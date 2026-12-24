export default function Header({ site }) {
  return <header>
    <a href="#top">{site.first} {site.last}</a>
    <nav aria-label="Main"><a href="#work">Work</a><a href="#skills">Skills</a><a href="#cv">CV</a><a href="#contact">Contact</a></nav>
  </header>
}
