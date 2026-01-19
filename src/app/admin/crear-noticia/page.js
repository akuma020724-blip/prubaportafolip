"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function EditorNoticiasDefinitivo() {
  const [titulo, setTitulo] = useState("");
  const [portada, setPortada] = useState({ src: null, pie: "" });
  const [usuario, setUsuario] = useState(null);
  const [etiquetasSeleccionadas, setEtiquetasSeleccionadas] = useState([]);
  const [metodoPublicacion, setMetodoPublicacion] = useState("ahora");
  const [fechaPub, setFechaPub] = useState(new Date().toISOString().split('T')[0]);
  const [horaPub, setHoraPub] = useState("12:00");
  const [mostrarToolbar, setMostrarToolbar] = useState(false);
  const [posicionToolbar, setPosicionToolbar] = useState({ top: 0, left: 0 });

  const editorRef = useRef(null);
  const fileInputRef = useRef(null);
  const router = useRouter();

  const tipografias = [
    { name: "Arial", value: "Arial, sans-serif" },
    { name: "Georgia", value: "Georgia, serif" },
    { name: "Courier New", value: "Courier New, monospace" },
    { name: "Times New Roman", value: "Times New Roman, serif" },
    { name: "Verdana", value: "Verdana, sans-serif" },
    { name: "Impact", value: "Impact, sans-serif" }
  ];

  const temas = ["Deportes", "Política", "Entretenimiento", "Tecnología", "Economía", "Salud", "Cultura", "Sociedad"];

  useEffect(() => {
    const data = localStorage.getItem("usuarioNoticias");
    if (!data) return router.push("/login");
    setUsuario(JSON.parse(data));

    const handleSelection = () => {
      const seleccion = window.getSelection();
      if (seleccion && seleccion.toString().length > 0 && editorRef.current?.contains(seleccion.anchorNode)) {
        const range = seleccion.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        setPosicionToolbar({
          top: rect.top + window.scrollY - 85,
          left: rect.left + window.scrollX + (rect.width / 2) - 190
        });
        setMostrarToolbar(true);
      } else {
        setMostrarToolbar(false);
      }
    };

    document.addEventListener("mouseup", handleSelection);
    return () => document.removeEventListener("mouseup", handleSelection);
  }, [router]);

  const ejecutar = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    if (editorRef.current) editorRef.current.focus();
  };

  const insertarHipervinculo = () => {
    const seleccion = window.getSelection().toString();
    if (!seleccion) return alert("Selecciona una palabra primero.");
    const url = prompt(`Vincular "${seleccion}" a:`, "https://");
    if (url) ejecutar("createLink", url);
  };

  const handlePublicar = async () => {
    const slug = titulo.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    const payload = {
      email: usuario.email,
      titulo,
      portada,
      contenidoHtml: editorRef.current.innerHTML,
      etiquetas: etiquetasSeleccionadas,
      fecha: metodoPublicacion === "ahora" ? new Date().toISOString() : `${fechaPub}T${horaPub}:00Z`,
      status: metodoPublicacion === "ahora" ? "publicado" : "programado",
      slug
    };

    const res = await fetch("/api/noticias/crear", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      alert("Publicación exitosa.");
      router.push("/admin/lista-noticias");
    } else {
      alert("Error al guardar: Verifica el tamaño de las imágenes.");
    }
  };

  const SelectorFuentes = () => (
    <select onChange={(e) => ejecutar("fontName", e.target.value)} className="text-[9px] font-black border p-2 rounded-lg bg-gray-50 uppercase outline-none cursor-pointer">
      {tipografias.map(f => (
        <option key={f.name} value={f.value} style={{ fontFamily: f.value }} className="text-black">
          {f.name}
        </option>
      ))}
    </select>
  );

  return (
    <div className="min-h-screen bg-[#f1f3f4] pt-16 flex flex-col font-sans italic relative">
      {mostrarToolbar && (
        <div 
          className="fixed z-[1000] bg-gray-900 text-white p-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/20 animate-in fade-in zoom-in duration-150"
          style={{ top: posicionToolbar.top, left: posicionToolbar.left }}
        >
          <SelectorFuentes />
          <select onChange={(e) => ejecutar("fontSize", e.target.value)} className="bg-transparent text-[8px] font-black outline-none cursor-pointer">
            <option value="3" className="text-black">Normal</option>
            <option value="5" className="text-black">Sub</option>
            <option value="7" className="text-black">Tit</option>
          </select>
          <div className="w-[1px] h-4 bg-white/20"></div>
          <button onClick={() => ejecutar("bold")} className="font-black px-1 hover:text-blue-400">B</button>
          <button onClick={() => ejecutar("italic")} className="italic px-1 hover:text-blue-400">I</button>
          <button onClick={insertarHipervinculo} className="px-1 hover:text-blue-400">🔗</button>
        </div>
      )}

      <div className="bg-white border-b border-gray-200 sticky top-16 z-40 p-3 flex flex-wrap items-center justify-between shadow-sm px-10 gap-4">
        <div className="flex items-center gap-3">
          <SelectorFuentes />
          <select onChange={(e) => ejecutar("fontSize", e.target.value)} className="text-[10px] font-black border p-2 rounded-lg bg-gray-50 outline-none">
            <option value="3">Tamaño Normal</option>
            <option value="5">Subtítulo</option>
            <option value="7">Gran Título</option>
          </select>
          <div className="w-[1px] h-6 bg-gray-200 mx-1"></div>
          <button onClick={() => ejecutar("bold")} className="p-2 font-black hover:bg-gray-100 rounded">B</button>
          <button onClick={() => ejecutar("italic")} className="p-2 italic hover:bg-gray-100 rounded">I</button>
          <button onClick={insertarHipervinculo} className="p-2 hover:bg-gray-100 rounded">🔗</button>
          <div className="w-[1px] h-6 bg-gray-200 mx-1"></div>
          <button onClick={() => fileInputRef.current.click()} className="text-xl p-2 hover:bg-gray-100 rounded">🖼️</button>
          <button onClick={() => {
            const id = prompt("ID YouTube:");
            if(id) ejecutar("insertHTML", `<iframe width="100%" height="450" src="https://www.youtube.com/embed/${id}" class="rounded-[40px] my-10 shadow-2xl"></iframe>`);
          }} className="text-xl p-2 hover:bg-gray-100 rounded">📹</button>
        </div>
        <div className="flex items-center gap-3">
          <select value={metodoPublicacion} onChange={(e) => setMetodoPublicacion(e.target.value)} className="text-[10px] font-black uppercase border-2 p-2 rounded-xl bg-gray-50">
            <option value="ahora">Publicar Ahorita</option>
            <option value="programar">Programar</option>
          </select>
          <button onClick={handlePublicar} className="bg-orange-600 text-white px-8 py-2.5 rounded-xl font-black uppercase text-[10px] shadow-xl hover:bg-black transition-all">Publicar</button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 p-10 overflow-y-auto bg-gray-100/30">
          <div className="max-w-4xl mx-auto bg-white min-h-[1200px] shadow-2xl p-20 rounded-sm border border-gray-200">
            <input 
              placeholder="TÍTULO DE LA NOTICIA" 
              value={titulo} 
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full text-6xl font-black text-blue-950 uppercase italic outline-none border-b-8 border-transparent focus:border-blue-50 mb-12"
            />
            <div className="mb-16 bg-blue-50/20 p-10 rounded-[50px] border-4 border-dashed border-blue-100 text-center">
              <input type="file" accept="image/*" onChange={(e) => {
                const reader = new FileReader();
                reader.onload = () => setPortada({...portada, src: reader.result});
                reader.readAsDataURL(e.target.files[0]);
              }} className="text-[10px] mb-6" />
              <input 
                placeholder="Créditos de la portada..." 
                value={portada.pie}
                onChange={(e) => setPortada({...portada, pie: e.target.value})}
                className="w-full p-4 text-[11px] font-black text-center uppercase outline-none bg-white rounded-2xl border-2 border-blue-50 shadow-inner"
              />
              {portada.src && <img src={portada.src} className="w-full h-[450px] object-cover mt-10 rounded-[40px] shadow-2xl border-8 border-white" />}
            </div>
            <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                    const pie = prompt("Pie de foto:");
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        ejecutar("insertHTML", `<figure class="my-10 flex flex-col items-center"><img src="${ev.target.result}" class="rounded-[40px] shadow-2xl w-full" /><figcaption class="text-[10px] font-black text-gray-400 uppercase mt-4 italic tracking-[0.3em] text-center">Foto: ${pie || 'Archivo'}</figcaption></figure><p><br></p>`);
                    };
                    reader.readAsDataURL(file);
                }
            }} />
            <div ref={editorRef} contentEditable className="outline-none text-2xl leading-relaxed text-gray-800 min-h-[600px] prose prose-blue max-w-none"></div>
          </div>
        </main>
        <aside className="w-80 bg-white border-l p-8 space-y-10 overflow-y-auto">
          <div>
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em] mb-6 border-b pb-2">Seleccionar Temas</h3>
            <div className="flex flex-wrap gap-2">
              {temas.map(t => (
                <button key={t} onClick={() => setEtiquetasSeleccionadas(prev => prev.includes(t) ? prev.filter(x => x!==t) : [...prev, t])} className={`px-3 py-2 rounded-full text-[9px] font-black uppercase border-2 transition-all ${etiquetasSeleccionadas.includes(t) ? 'bg-blue-600 text-white border-blue-600 shadow-lg scale-105' : 'bg-white border-gray-50 text-gray-500 hover:border-blue-200'}`}>{t}</button>
              ))}
            </div>
          </div>
          <div className={`pt-8 border-t ${metodoPublicacion === 'ahora' ? 'opacity-20 pointer-events-none' : ''}`}>
            <h3 className="text-[11px] font-black text-gray-700 uppercase italic mb-6">Programación</h3>
            <input type="date" value={fechaPub} onChange={(e) => setFechaPub(e.target.value)} className="w-full p-3 border rounded-xl text-xs font-black mb-3 shadow-inner" />
            <input type="time" value={horaPub} onChange={(e) => setHoraPub(e.target.value)} className="w-full p-3 border rounded-xl text-xs font-black shadow-inner" />
          </div>
        </aside>
      </div>
    </div>
  );
}