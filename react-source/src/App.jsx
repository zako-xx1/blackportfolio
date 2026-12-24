import Scene from './components/Scene.jsx'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Story from './components/Story.jsx'
import Work from './components/Work.jsx'
import Lists from './components/Lists.jsx'
import Contact from './components/Contact.jsx'

export default function App({ site }) {
  return <>
    <Scene />
    <Header site={site} />
    <main>
      <Hero site={site} />
      <Story steps={site.story} />
      <Work projects={site.projects} />
      <Lists site={site} />
      <Contact site={site} />
    </main>
  </>
}
