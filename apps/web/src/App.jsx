import HomePage from './home/HomePage.jsx';
import StorePage from './store/StorePage.jsx';

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return path === '/loja' || path.startsWith('/loja/')
    ? <StorePage />
    : <HomePage />;
}
