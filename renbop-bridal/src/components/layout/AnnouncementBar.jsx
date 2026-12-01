import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const AnnouncementBar = () => {
    return (
        <div className="bg-[var(--gold-ink)] text-white py-2 px-4 text-center relative overflow-hidden z-50">
            <Link
                to="/pages/about"
                className="text-xs md:text-sm tracking-widest font-sans font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 uppercase"
            >
                <span>✨ ĐẶT LỊCH HẸN NGAY - TRẢI NGHIỆM KHÔNG GIAN VÁY CƯỚI THIẾT KẾ CAO CẤP</span>
                <ArrowRight size={14} />
            </Link>
        </div>
    );
};

export default AnnouncementBar;
