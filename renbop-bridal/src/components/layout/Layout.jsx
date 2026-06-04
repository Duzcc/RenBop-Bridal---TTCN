import React from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children }) => {
    const location = useLocation();
    // Pages with fullscreen hero layouts that should bleed behind the transparent header
    const isHeroPage = location.pathname === '/' || location.pathname === '/pages/about' || location.pathname === '/pages/contact';

    return (
        <div className="flex flex-col min-h-screen bg-ivory text-charcoal font-sans selection:bg-champagne/30 selection:text-charcoal">
            <Header />
            <main className={`flex-grow ${isHeroPage ? 'pt-0' : 'pt-24 lg:pt-28'}`}>
                {children}
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
