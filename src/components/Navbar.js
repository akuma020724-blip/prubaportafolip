"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [usuario, setUsuario] = useState(null);
  const [menuAbierto, setMenuAbierto] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const cargarUsuario = () => {
    const data = localStorage.getItem("usuarioNoticias");
    if (data) {
      setUsuario(JSON.parse(data));
    } else {
      setUsuario(null);
    }
  };

  useEffect(() => {
    cargarUsuario();
    window.addEventListener("storage", cargarUsuario);
    setMenuAbierto(false);
    return () => window.removeEventListener("storage", cargarUsuario);
  }, [pathname]);

  const cerrarSesion = () => {
    localStorage.removeItem("usuarioNoticias");
    setUsuario(null);
    setMenuAbierto(false);
    window.dispatchEvent(new Event("storage"));
    router.push("/");
  };

  // Renderizado de la foto de perfil real o inicial
  const renderAvatar = () => {
    if (!usuario?.image) {
      return usuario?.firstName?.charAt(0).toUpperCase();
    }
    const isVideo = usuario.image.startsWith("data:video") || usuario.image.endsWith(".mp4") || usuario.image.includes("gif");
    
    if (isVideo) {
      return (
        <video src={usuario.image} className="w-full h-full object-cover" autoPlay loop muted playsInline />
      );
    }
    return (
      <img src={usuario.image} className="w-full h-full object-cover" alt="Perfil" />
    );
  };

  if (pathname === "/login" || pathname === "/register") return null;

  return (
    <nav className="bg-white border-b border-gray-200 fixed top-0 w-full z-50 shadow-sm h-16 flex items-center font-sans italic">
      <div className="container mx-auto px-4 flex justify-between items-center">
        
        <Link href="/" className="text-2xl font-extrabold text-blue-800 tracking-tighter hover:opacity-80 transition">
          Noticias 24
        </Link>

        <div className="flex items-center gap-4">
          {!usuario ? (
            <div className="space-x-3">
              <Link href="/login" className="text-sm font-bold text-gray-600 hover:text-blue-600">Entrar</Link>
              <Link href="/register" className="px-5 py-2 text-sm font-bold text-white bg-blue-600 rounded-full hover:bg-blue-700 transition shadow-md">Crear Cuenta</Link>
            </div>
          ) : (
            <div className="relative">
              <button 
                onClick={() => setMenuAbierto(!menuAbierto)}
                className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-xl transition border border-transparent hover:border-gray-100"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-gray-900 leading-none">{usuario.firstName}</p>
                  <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 ${usuario.role === 'usuario' ? 'text-gray-400' : 'text-blue-600'}`}>
                    {usuario.role === 'usuario' ? 'Lector' : 'Redactor'}
                  </p>
                </div>
                
                {/* Avatar con foto real integrada */}
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-md overflow-hidden border border-gray-100">
                  {renderAvatar()}
                </div>
              </button>

              <AnimatePresence>
                {menuAbierto && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
                  >
                    <div className="px-5 py-4 bg-gray-50/50 border-b border-gray-100">
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-tighter">Cuenta activa</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{usuario.email}</p>
                    </div>

                    {(usuario.role === "master" || usuario.role === "redactor") && (
                      <div className="py-2">
                        <p className="px-5 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Estudio</p>
                        
                        {/* NUEVO APARTADO: Vista de todas las noticias (Estilo Blogger) */}
                        <Link href="/admin/lista-noticias" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition border-l-4 border-transparent hover:border-orange-500">
                          <span className="text-lg">📋</span> Gestionar Entradas
                        </Link>

                        <Link href="/perfil" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition">
                          <span className="text-lg">👤</span> Perfil Profesional
                        </Link>
                        <Link href="/admin/crear-noticia" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition">
                          <span className="text-lg">📰</span> Publicar Noticia
                        </Link>
                        <Link href="/admin/carrusel" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition">
                          <span className="text-lg">🖼️</span> Subir Carrusel
                        </Link>
                        <Link href="/admin/video" className="flex items-center gap-3 px-5 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition">
                          <span className="text-lg">📹</span> Subir Video
                        </Link>
                      </div>
                    )}

                    {usuario.role === "master" && (
                      <div className="border-t border-gray-100 bg-yellow-50/30 py-2">
                        <Link href="/admin/usuarios" className="flex items-center gap-3 px-5 py-2.5 text-sm font-bold text-yellow-700 hover:bg-yellow-100 transition">
                          <span className="text-lg">👥</span> Gestionar Equipo
                        </Link>
                      </div>
                    )}

                    <div className="border-t border-gray-100 py-2">
                      <button onClick={cerrarSesion} className="w-full text-left flex items-center gap-3 px-5 py-3 text-sm text-red-600 hover:bg-red-50 transition font-bold">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
                        </svg>
                        Cerrar Sesión
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}