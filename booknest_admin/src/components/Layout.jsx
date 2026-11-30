import { Outlet } from 'react-router-dom';

export default function Layout() {
    return (
        <>
            <header className="app-header">BookNest Admin</header>
            <main className="container"><Outlet /></main>
        </>
    );
}