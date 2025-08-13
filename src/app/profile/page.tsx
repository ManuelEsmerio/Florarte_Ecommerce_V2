
'use client';

import Header from '@/components/Header';
import { Footer } from '@/components/Footer';
import ProfilePageContent from '@/app/admin/profile/page';

export default function ProfilePage() {
    return (
        <div className="flex flex-col min-h-screen bg-secondary">
            <Header />
            <main className="flex-grow">
                <ProfilePageContent />
            </main>
            <Footer />
        </div>
    );
}
