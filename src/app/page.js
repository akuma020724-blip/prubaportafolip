"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Comentarios from "@/components/Comentarios";

export default function HomePage() {
  const [noticias, setNoticias] = useState([]);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("usuarioNoticias");
    if (data) setUsuario(JSON.parse(data));

    const fetchNoticias = async () => {
      const res = await fetch("/api/noticias/publicas");
      const data = await res.json();
      if (data.success) setNoticias(data.noticias);
    };
    fetchNoticias();
  }, []);

  const noticiasPrincipales = noticias.slice(0, 3);
  const noticiasAnteriores = noticias.slice(3, 8);

  return (
    <div className="min-h-screen bg-gray-50 pt-24 font-sans italic relative">
      
      {/* BOTÓN FLOTANTE PERSISTENTE (Solo Editores/Master) */}
      {usuario && (usuario.role === "master" || usuario.role === "redactor") && (
        <div className="fixed bottom-10 right-10 z-[100] transition-transform hover:scale-110 active:scale-95">
          <Link 
            href="/admin/crear-noticia"
            className="flex items-center gap-3 bg-orange-600 text-white px-8 py-5 rounded-[30px] font-black uppercase tracking-widest shadow-[0_20px_50px_rgba(234,88,12,0.4)] border-2 border-white/20"
          >
            <span className="text-3xl">＋</span> 
            <span className="hidden md:block">Crear Entrada</span>
          </Link>
        </div>
      )}

      <div className="container mx-auto px-4 md:px-8">
        {/* CABEZAL: TOP 3 */}
        <section className="mb-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {noticiasPrincipales.map((nota) => (
            <article key={nota.id} className="group bg-white rounded-[40px] overflow-hidden shadow-xl border border-white/50">
              <div className="h-60 overflow-hidden relative">
                <img src={nota.imagen || "/default-news.png"} className="w-full h-full object-cover group-hover:scale-110 transition-duration-700" />
                <div className="absolute bottom-4 left-4">
                  <span className="bg-blue-600 text-white text-[9px] font-black px-3 py-1 rounded-full uppercase shadow-lg">Nuevo</span>
                </div>
              </div>
              <div className="p-6">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{nota.autorNombre} • {nota.fecha}</span>
                <h2 className="text-xl font-black text-blue-950 leading-tight uppercase mt-2 group-hover:text-blue-600 transition-colors">{nota.titulo}</h2>
              </div>
            </article>
          ))}
        </section>

        {/* LISTADO: 5 ANTERIORES */}
        <section className="max-w-5xl mx-auto space-y-8 mb-20">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] border-b pb-4">Publicaciones Anteriores</h3>
          {noticiasAnteriores.map((nota) => (
            <article key={nota.id} className="flex flex-col md:flex-row gap-6 bg-white p-4 rounded-[30px] shadow-md border border-gray-100 group">
              <div className="w-full md:w-64 h-40 rounded-[20px] overflow-hidden flex-shrink-0">
                <img src={nota.imagen || "/default-news.png"} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">{nota.fecha}</span>
                <h2 className="text-2xl font-black text-blue-950 uppercase italic leading-tight group-hover:text-blue-600">{nota.titulo}</h2>
                <p className="text-gray-500 text-sm mt-3 line-clamp-2 font-medium">{nota.contenido.substring(0, 150)}...</p>
              </div>
            </article>
          ))}
        </section>
      </div>

      <section className="bg-white border-t border-gray-200 py-20">
        <div className="container mx-auto px-4 max-w-4xl">
          <Comentarios />
        </div>
      </section>
    </div>
  );
}