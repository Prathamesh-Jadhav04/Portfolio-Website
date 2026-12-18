import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './style.css'
import './v11.css'
import './motion.css'
import './gallery.css'
import './recruiter.css'
import './showcase.css'
import './hiring.css'
const recruiter=/^\/recruiter\/?$/.test(location.pathname)
const app=<App recruiter={recruiter}/>
const root = document.getElementById('root')!
if(root.hasChildNodes()) hydrateRoot(root,app)
else createRoot(root).render(app)
if('serviceWorker' in navigator && location.protocol==='https:'){
 navigator.serviceWorker.register('/sw.js').catch(()=>{/* Private browsing can disable service workers. */})
}
import './portfolio.css'
import './polish.css'
import './motion17.css'
import './coach.css'
import './lab.css'
import './premium.css'
import './refine.css'
import './feedback.css'

import './motion24.css'
