import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CookieBanner from '@/components/CookieBanner';
import { getSiteSettings } from '@/lib/dataStore';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Élodie — Rencontres Privées',
  description: 'Site personnel d’Élodie. Découvrez mon univers, ma galerie, mes disponibilités et réservez un moment privilégié en toute discrétion.',
  keywords: ['rencontre privée', 'dîner privé', 'Paris', 'Bruxelles', 'Genève', 'Europe'],
  openGraph: {
    title: 'Élodie — Rencontres Privées',
    description: 'Rencontres privées, élégance et discrétion en Europe.',
    type: 'website'
  }
};

export const dynamic = 'force-dynamic';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

  return (
    <html lang="fr" className={`scroll-smooth ${jakarta.variable} ${cormorant.variable}`}>
      <body className="bg-white text-zinc-900 min-h-screen flex flex-col font-sans antialiased selection:bg-rose-100 selection:text-rose-900">
        <Navbar 
          pseudo={settings.pseudo} 
          whatsappNumber={settings.whatsapp_number} 
        />
        
        <main className="flex-1 pt-[72px]">
          {children}
        </main>

        <Footer 
          pseudo={settings.pseudo} 
          whatsappNumber={settings.whatsapp_number}
          contactEmail={settings.contact_email}
        />

        <CookieBanner />
      </body>
    </html>
  );
}
