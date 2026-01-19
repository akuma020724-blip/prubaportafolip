import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Noticias 24",
  description: "Tu portal de noticias",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-50 text-gray-900 antialiased`}>
        <Navbar />
        
        {/* Sin animaciones: carga directa e instantánea */}
        <main className="pt-16 min-h-screen">
          {children}
        </main>

      </body>
    </html>
  );
}