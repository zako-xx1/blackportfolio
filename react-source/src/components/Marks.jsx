/* Chart labels. at = where the label sits in the 3D drawing (x, y, z); the scene moves it there. */
const MONTHS = [['January', -.924], ['June', -.084], ['December', .924]]
const MARKS = {
  table: ['Order', 'Date', 'Client', 'Product', 'Region', 'Total'].map((t, i) => ({ t, at: [(i - 2.5) * .335, .73, .07] })),
  chart: MONTHS.map(([t, x]) => ({ t, at: [x, -.7, .12] })),
  pipeline: [{ t: 'Raw files', at: [-.85, -.68, 0] }, { t: 'Checked and ready', at: [.68, -.42, 0] }],
  forecast: [{ t: 'Past sales', at: [-.3, -.42, .75] }, { t: 'Forecast', at: [.72, -.42, .75] }],
  bars: [{ t: 'Most returned', at: [-.917, -.7, .14] }, { t: 'Least returned', at: [.917, -.7, .14] }]
}

export default function Marks({ shape }) {
  return <div className="marks" aria-hidden="true">{(MARKS[shape] || []).map(m => <span key={m.t} data-at={m.at.join()}><i>{m.t}</i></span>)}</div>
}
