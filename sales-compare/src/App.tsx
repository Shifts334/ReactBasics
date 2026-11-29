import './App.css'

import { fetchSales } from './services/salesService.ts'

function App() {
  
  return (
    console.log(fetchSales())
  )
}

export default App
