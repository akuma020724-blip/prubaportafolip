"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; // ERROR CORREGIDO: Importación de Link añadida

export default function ListaNoticiasAdmin() {
  const [noticias, setNoticias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchNoticias = async () => {
      try {
        const res = await fetch("/api/admin/noticias/todas");
        
        // Verificamos si la respuesta es correcta antes de parsear
        if (!res.ok) throw new Error(`Error HTTP: ${res.status}`);
        
        const data = await res.json();
        if (data.success) {
          setNoticias(data.noticias);
        } else {
          console.error("El servidor no devolvió éxito:", data.error);
        }
      } catch (e) {
        // ERROR CORREGIDO: Ahora el log te dirá el fallo real en la consola
        console.error("Error al cargar la lista:", e.message);
      } finally {
        setCargando(false);
      }
    };
    fetchNoticias();
  }, []);

  if (cargando) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 italic">
      <p className="font-black uppercase text-blue-600 animate-pulse text-2xl tracking-tighter">Sincronizando Entradas...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f1f3f4] flex font-sans italic">
      {/* Sidebar estilo Blogger */}
      <aside className="w-72 bg-white border-r border-gray-200 hidden lg:block pt-24 shadow-sm">
        <button 
          onClick={() => router.push("/admin/crear-noticia")}
          className="mx-6 mb-10 flex items-center gap-4 bg-white border border-gray-200 hover:shadow-lg px-8 py-4 rounded-full font-black text-orange-600 shadow-sm transition-all active:scale-95"
        >
          <span className="text-3xl">＋</span> <span className="text-sm">CREAR ENTRADA</span>
        </button>
        <nav className="space-y-1">
          <div className="px-8 py-4 text-orange-600 bg-orange-50 border-r-4 border-orange-600 font-black text-sm uppercase tracking-tighter">Entradas</div>
          <div className="px-8 py-4 text-gray-500 hover:bg-gray-100 text-sm font-bold cursor-pointer transition-colors">Configuración</div>
          {/* LINK CORREGIDO: Ya no marcará ReferenceError */}
          <Link href="/" className="block px-8 py-4 text-gray-500 hover:bg-gray-100 text-sm font-bold border-t border-gray-50 mt-4">
            ← Ver el blog
          </Link>
        </nav>
      </aside>

      {/* Lista Principal de Noticias */}
      <main className="flex-1 pt-24 px-10 pb-12">
        <div className="bg-white rounded-[35px] shadow-2xl border border-gray-200 overflow-hidden">
          <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 className="font-black text-blue-950 uppercase tracking-tighter text-xl italic">
              Gestión de Entradas <span className="text-gray-400 ml-3 text-sm font-bold">({noticias.length} publicadas)</span>
            </h2>
            <button className="text-[10px] font-black text-blue-700 bg-blue-50 px-6 py-2.5 rounded-xl uppercase tracking-[0.2em] hover:bg-blue-100 transition-colors">Administrar</button>
          </div>

          <div className="divide-y divide-gray-100">
            {noticias.length > 0 ? noticias.map((nota) => (
              <div key={nota.id} className="p-6 hover:bg-blue-50/20 flex items-center gap-8 group transition-all duration-300">
                {/* Portada Miniatura */}
                <div className="w-28 h-18 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0 shadow-inner border border-gray-100">
                  {nota.imagen ? (
                    <img src={nota.imagen} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="Vista" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] font-black text-gray-300 uppercase italic">N24</div>
                  )}
                </div>

                {/* Info Principal */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-black text-blue-900 truncate group-hover:text-orange-600 transition-colors uppercase leading-none tracking-tighter">
                    {nota.titulo}
                  </h3>
                  <div className="flex items-center gap-4 mt-3">
                    <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-lg ${nota.status === 'borrador' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                      {nota.status || 'Publicado'}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{nota.fecha}</span>
                    <div className="flex gap-2">
                      {nota.etiquetas?.map(tag => (
                        <span key={tag} className="text-[9px] font-black text-blue-500 border border-blue-50 px-3 py-1 rounded-full uppercase italic bg-blue-50/30">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Autor y Moderación */}
                <div className="flex items-center gap-8">
                  <div className="text-right flex items-center gap-4 border-l pl-8 border-gray-100">
                    <div className="hidden sm:block">
                      <p className="text-[11px] font-black text-gray-900 uppercase leading-none">{nota.autorNombre}</p>
                      <p className="text-[9px] font-bold text-gray-400 mt-1 lowercase">{nota.autorEmail}</p>
                    </div>
                    {/* Foto Real del Redactor */}
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-xl bg-blue-700">
                      {nota.autorAvatar ? (
                        <img src={nota.autorAvatar} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white text-sm font-black italic">{nota.autorNombre[0]}</div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => router.push(`/admin/editar/${nota.id}`)} className="p-3 bg-white border border-gray-100 hover:bg-blue-600 hover:text-white rounded-xl shadow-sm transition-all text-blue-600">✎</button>
                    <button className="p-3 bg-white border border-gray-100 hover:bg-red-600 hover:text-white rounded-xl shadow-sm transition-all text-red-500">🗑</button>
                  </div>
                </div>
              </div>
            )) : (
              <div className="py-24 text-center">
                <p className="text-gray-300 font-black uppercase tracking-[0.5em] text-sm">Sin registros en la base de datos</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}