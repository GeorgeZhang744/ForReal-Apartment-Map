import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

import MapView from './components/MapView'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <MapView />
    </>
  )
}

export default App
