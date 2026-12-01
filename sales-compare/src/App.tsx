import { useEffect } from 'react'
import './App.css'
import { fetchSales } from './services/salesService.ts'

function App() {
  useEffect(()=> {
    fetchSales()
    .then((data) => console.log(data))
    .catch((err) => console.error(err))
  }, [])

  return <h1>Sales Compare</h1>
}

export default App
