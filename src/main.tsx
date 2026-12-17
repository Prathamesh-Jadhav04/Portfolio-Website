import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './style.css'
import './v11.css'
import './motion.css'
import './gallery.css'
const root = document.getElementById('root')!
if(root.hasChildNodes()) hydrateRoot(root,<App/>)
else createRoot(root).render(<App/>)
if('serviceWorker' in navigator && location.protocol==='https:'){
 navigator.serviceWorker.register('/sw.js').catch(()=>{/* Private browsing can disable service workers. */})
}
