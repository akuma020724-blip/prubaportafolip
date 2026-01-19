"use client";
import { useState, useEffect } from "react";

export default function Comentarios() {
  const [comentarios, setComentarios] = useState([]);
  const [texto, setTexto] = useState("");
  const [usuarioActivo, setUsuarioActivo] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("usuarioNoticias");
    if (data) setUsuarioActivo(JSON.parse(data));

    const cargarComentarios = async () => {
      const res = await fetch("/api/noticias/comentarios");
      const data = await res.json();
      if (data.success) setComentarios(data.comentarios);
    };
    cargarComentarios();
  }, []);

  const enviarComentario = async (e) => {
    e.preventDefault();
    if (!texto) return;

    const nuevo = {
      id: Date.now(),
      autor: usuarioActivo ? `${usuarioActivo.firstName} ${usuarioActivo.lastName}` : "Lector Anónimo",
      avatar: usuarioActivo?.image || null,
      mensaje: texto,
      fecha: new Date().toLocaleDateString(),
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const res = await fetch("/api/noticias/comentarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(nuevo)
    });

    if (res.ok) {
      setComentarios([nuevo, ...comentarios]);
      setTexto("");
    }
  };

  const eliminarComentario = async (id) => {
    if (!confirm("¿Eliminar este comentario?")) return;
    const res = await fetch(`/api/noticias/comentarios?id=${id}`, { method: "DELETE" });
    if (res.ok) setComentarios(comentarios.filter(c => c.id !== id));
  };

  return (
    <div className="italic">
      <h3 className="text-3xl font-black text-blue-950 uppercase italic mb-10 border-l-8 border-orange-500 pl-6">Escribir comentario</h3>
      <form onSubmit={enviarComentario} className="mb-16">
        <textarea 
          placeholder={usuarioActivo ? `Comentar como ${usuarioActivo.firstName}...` : "Escribe tu opinión aquí..."}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          className="w-full p-6 rounded-[30px] border-2 border-gray-100 bg-white text-lg font-medium outline-none focus:border-orange-500 h-40 shadow-inner transition-all"
        />
        <button className="mt-4 bg-black text-white px-12 py-4 rounded-2xl font-black uppercase text-xs shadow-xl hover:bg-orange-600 transition-all">Publicar ahora</button>
      </form>

      <div className="space-y-10">
        {comentarios.map(c => (
          <div key={c.id} className="relative bg-white p-8 rounded-[40px] border border-gray-100 shadow-sm">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-blue-600 border-2 border-white shadow-md">
                  {c.avatar ? <img src={c.avatar} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-white font-black">{c.autor[0]}</div>}
                </div>
                <div>
                  <span className="block font-black text-blue-950 text-base uppercase">{c.autor}</span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{c.fecha} • {c.hora}</span>
                </div>
              </div>
              {usuarioActivo?.role === "master" && (
                <button onClick={() => eliminarComentario(c.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-full transition-colors">
                  🗑️
                </button>
              )}
            </div>
            <p className="text-gray-700 text-base font-medium leading-relaxed pl-16 italic">{c.mensaje}</p>
          </div>
        ))}
      </div>
    </div>
  );
}