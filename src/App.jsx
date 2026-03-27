import { useEffect, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
const [count,setCount] = useState(null)
function handleCount(){
setCount(count+1)

}

  return (
    <div>
      <h1>Count : {count}</h1>
      <button onClick={handleCount}>add</button>
    </div>
  )
}

export default App
