import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initPreferences, useHandedness, usePreferences } from '../src'
import './demo.scss'

initPreferences()

function App() {
  const [prefs, set] = usePreferences()
  const { hand, toggle } = useHandedness()
  return (
    <main>
      <h1>use-handedness</h1>
      <p>The floating button follows your thumb. Switch hands and watch it move.</p>
      <fieldset>
        <legend>Hand</legend>
        <button onClick={toggle}>I use my {hand === 'right' ? 'left' : 'right'} hand</button>
      </fieldset>
      <fieldset>
        <legend>Motion</legend>
        <button onClick={() => set({ motion: prefs.motion === 'full' ? 'reduce' : 'full' })}>motion: {prefs.motion}</button>
      </fieldset>
      <fieldset>
        <legend>Text</legend>
        <button onClick={() => set({ text: prefs.text === 'normal' ? 'large' : 'normal' })}>text: {prefs.text}</button>
      </fieldset>
      <pre>{JSON.stringify(prefs, null, 2)}</pre>
      <button className="fab" aria-label="Main action">+</button>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
