import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import './polish.css';
document.documentElement.dataset.theme = localStorage.getItem('theme') || 'dark';

createRoot(document.getElementById('root')).render(<App />);
