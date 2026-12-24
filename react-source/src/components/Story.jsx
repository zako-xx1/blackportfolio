import Screen from './Screen.jsx'

const SHAPES = ['scatter', 'table', 'chart']

export default function Story({ steps }) {
  return steps.map((s, i) => <Screen key={s.title} shape={SHAPES[i]}><h2>{s.title}</h2><p>{s.text}</p></Screen>)
}
