import React from 'react'import React from 'react'

import { createRoot } from 'react-dom/client'import { createRoot } from 'react-dom/client'

import App from './App'import App from './App'

import './styles.css'

createRoot(document.getElementById('root')!).render(

const root = createRoot(document.getElementById('root')!)  <React.StrictMode>

root.render(    <App />

  <React.StrictMode>  </React.StrictMode>

    <App />)

  </React.StrictMode>
)
