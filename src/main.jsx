import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { selectTower } from './engine';
import './style.css';

const FLOW = { cumphr: 'm³/hr', lpm: 'L/min', GPM: 'US GPM', IMGPM: 'Imp. GPM' };
const FIELDS = [['inlet', 'Hot water in'], ['outlet', 'Cooled water out'], ['wetBulb', 'Wet bulb']];
const n = (v, d = 1) => Number(v).toLocaleString('en', { maximumFractionDigits: d });

function App() {
  const [form, setForm] = useState({ flow: '100', flowUnit: 'cumphr', inlet: '37', outlet: '32', wetBulb: '28', tempUnit: 'C' });
  const [result, setResult] = useState(null);
  const set = (key) => (e) => { setForm({ ...form, [key]: e.target.value }); setResult(null); };
  const submit = (e) => { e.preventDefault(); setResult(selectTower(form)); };
  const t = (c) => `${n(form.tempUnit === 'F' ? c * 9 / 5 + 32 : c)} °${form.tempUnit}`;
  const dt = (c) => `${n(form.tempUnit === 'F' ? c * 9 / 5 : c)} °${form.tempUnit}`;

  return (
    <main>
      <header>
        <h1>VOLTMECH</h1>
        <p>Cooling Tower Selector</p>
      </header>
      <form onSubmit={submit}>
        <label>Water flow rate
          <span className="pair">
            <input type="number" step="any" min="0" required value={form.flow} onChange={set('flow')} />
            <select aria-label="Flow unit" value={form.flowUnit} onChange={set('flowUnit')}>
              {Object.entries(FLOW).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </span>
        </label>
        <label>Temperature unit
          <select value={form.tempUnit} onChange={set('tempUnit')}>
            <option value="C">Celsius</option><option value="F">Fahrenheit</option>
          </select>
        </label>
        {FIELDS.map(([key, name]) => (
          <label key={key} className={key}>{name} (°{form.tempUnit})
            <input type="number" step="any" required value={form[key]} onChange={set(key)} />
          </label>
        ))}
        <button>Calculate capacity</button>
        <small>Valid inlet 30 to 57 °C, wet bulb 24 to 31 °C.</small>
      </form>

      <section aria-live="polite">
        {!result && <p className="empty">Your selection will appear here.</p>}
        {result?.error && <p className="error">{result.error}</p>}
        {result && !result.error && (<>
          <h2>Required capacity</h2>
          <p className="big">{n(result.capacity)} <span>RT</span></p>
          <ol className="ladder">
            <li className="inlet"><b>{t(result.inlet)}</b> Hot water in</li>
            <li className="gap">Range {dt(result.inlet - result.outlet)}</li>
            <li className="outlet"><b>{t(result.outlet)}</b> Cooled water out</li>
            <li className="gap">Approach {dt(result.outlet - result.wetBulb)}</li>
            <li className="wetBulb"><b>{t(result.wetBulb)}</b> Wet bulb</li>
          </ol>
          <p>Heat load: {n(result.heatKW)} kW ({n(result.heatKW * 3412.1425, 0)} BTU/hr)</p>
          {result.options.length > 0 && (
            <table>
              <thead><tr><th>Cell size</th><th>Cells</th><th>Total</th></tr></thead>
              <tbody>{result.options.map((o) => (
                <tr key={`${o.size}-${o.cells}`}><td>{o.size} RT</td><td>{o.cells}</td><td>{o.total} RT</td></tr>
              ))}</tbody>
            </table>
          )}
        </>)}
      </section>
      <footer>Calculation method by Wanchai Asvapoositkul, Thai Cooling Tower Company.</footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
