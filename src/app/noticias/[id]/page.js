"use client";
import { useEffect, useState } from "react";
import Comentarios from "@/components/Comentarios";

export default function PaginaNoticia({ params }) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const obtenerNoticia = async () => {
      const res = await fetch(`/api/noticias/${params.id}`);
      const data = await res.json();
      if (data.success) setDatos(data);
      setCargando(false);
    };
    obtenerNoticia();
  }, [params.id]);

  if (cargando) return <div className="min-h-screen flex items-center justify-center font-black uppercase italic text-blue-600">Cargando...</div>;
  if (!datos) return <div className="min-h-screen flex items-center justify-center font-black uppercase italic">Noticia no encontrada</div>;

  const { noticia, autor } = datos;

  return (
    <div className="min-h-screen bg-white pt-24 pb-20 font-sans italic">
      <article className="container mx-auto px-4 max-w-4xl">
        
        {/* Cabezal con Título y Autor */}
        <header className="mb-10">
          <h1 className="text-5xl md:text-6xl font-black text-blue-950 uppercase tracking-tighter leading-none mb-8 italic">
            {noticia.titulo}
          </h1>
          
          <div className="flex items-center gap-4 border-y border-gray-100 py-6">
            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-blue-600 shadow-xl bg-blue-50">
              {autor.avatar ? (
                <img src={autor.avatar} className="w-full h-full object-cover" alt={autor.nombre} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-blue-600 font-black text-2xl">{autor.nombre[0]}</div>
              )}
            </div>
            <div>
              <p className="text-lg font-black text-gray-900 uppercase leading-none">Por {autor.nombre}</p>
              <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mt-1">{autor.rol} • {noticia.fecha}</p>
            </div>
          </div>
        </header>

        {/* Imagen de la Noticia */}
        <div className="w-full h-[450px] rounded-[45px] overflow-hidden shadow-2xl mb-12 border border-gray-100">
          <img src={noticia.imagen || "/default-news.png"} className="w-full h-full object-cover" />
        </div>

        {/* Cuerpo del Texto */}
        <div className="prose prose-xl max-w-none text-gray-800 font-medium leading-relaxed mb-20 whitespace-pre-line">
          {noticia.contenido}
        </div>

        {/* Sección de Comentarios Integrada */}
        <div className="border-t pt-16">
          <Comentarios />
        </div>
      </article>
    </div>
  );
}