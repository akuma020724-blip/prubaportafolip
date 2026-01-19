"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Cropper from 'react-easy-crop';

// Procesador de recorte de imagen de alta calidad
async function getCroppedImg(imageSrc, pixelCrop) {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => { image.onload = resolve; });
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = pixelCrop.width;
  canvas.height = pixelCrop.height;
  ctx.drawImage(image, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, pixelCrop.width, pixelCrop.height);
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => resolve(reader.result);
    }, 'image/jpeg', 0.9); 
  });
}

export default function PerfilPage() {
  const [usuario, setUsuario] = useState(null);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState({});
  const [scrolled, setScrolled] = useState(false);
  
  // Estados de Recorte
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState(null);
  const [editingTarget, setEditingTarget] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const avatarInputRef = useRef(null);
  const bannerInputRef = useRef(null);
  const bgInputRef = useRef(null);
  const router = useRouter();

  // Función para procesar los links (Evita el ReferenceError)
  const generarEnlace = (input, plat) => {
    if (!input) return { texto: "No asignado", url: null };
    const clean = input.trim();
    if (plat === "fb") return clean.includes("http") ? { texto: clean.split("/").filter(Boolean).pop(), url: clean } : { texto: clean, url: null };
    let u = clean.includes("http") ? clean.split("/").filter(Boolean).pop() : clean.replace("@", "");
    let url = plat === "insta" ? `https://instagram.com/${u}` : plat === "link" ? `https://linkedin.com/in/${u}` : `https://wa.me/${u.replace(/[^0-9]/g, "")}`;
    return { texto: plat === "insta" ? `@${u}` : u, url };
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 120);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const data = localStorage.getItem("usuarioNoticias");
    if (!data) return router.push("/login");
    const user = JSON.parse(data);
    setUsuario(user);
    setFormData(user);
  }, [router]);

  const handleFileChange = (e, tipo) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (file.type.includes('video') || file.type.includes('gif')) {
          setFormData(prev => ({ ...prev, [tipo]: reader.result, [`${tipo}Orig`]: reader.result }));
        } else {
          setTempImageSrc(reader.result);
          setEditingTarget(tipo);
          setCropModalOpen(true);
          setFormData(prev => ({ ...prev, [`${tipo}Orig`]: reader.result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const reAjustar = (tipo) => {
    const original = formData[`${tipo}Orig`];
    if (original) {
      setTempImageSrc(original);
      setEditingTarget(tipo);
      setCropModalOpen(true);
    }
  };

  const handleSave = async () => {
    try {
      const res = await fetch("/api/perfil/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: usuario.email, newData: formData }),
      });
      const data = await res.json();
      if (data.success) {
        // Guardamos solo datos básicos en localStorage para evitar errores de memoria
        const simpleUser = { ...data.user };
        delete simpleUser.image; delete simpleUser.banner; delete simpleUser.pageBgImage;
        delete simpleUser.imageOrig; delete simpleUser.bannerOrig;

        setUsuario(data.user);
        setFormData(data.user);
        localStorage.setItem("usuarioNoticias", JSON.stringify(simpleUser));
        window.dispatchEvent(new Event("storage"));
        setEditando(false);
        alert("¡Perfil guardado con éxito!");
      }
    } catch (e) { alert("Error al subir archivos pesados (Límite 1GB)."); }
  };

  const renderMedia = (src, className) => {
    if (!src) return null;
    const isVideo = src.startsWith("data:video") || src.endsWith(".mp4") || src.includes("gif");
    return isVideo ? (
      <video src={src} className={`${className} object-cover`} autoPlay loop muted playsInline />
    ) : (
      <img src={src} className={`${className} object-cover`} alt="Media" />
    );
  };

  if (!usuario) return null;

  return (
    <>
      {/* MODAL DE RECORTE */}
      {cropModalOpen && (
        <div className="fixed inset-0 z-[200] bg-black/95 flex flex-col items-center justify-center p-4">
          <div className="bg-white p-10 rounded-[50px] w-full max-w-2xl shadow-2xl">
            <h3 className="text-center font-black uppercase text-2xl mb-6">Ajustar Recorte</h3>
            <div className="relative w-full h-96 bg-gray-100 rounded-2xl overflow-hidden">
              <Cropper image={tempImageSrc} crop={crop} zoom={zoom} aspect={editingTarget === 'image' ? 1 : 16 / 5} onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(a, p) => setCroppedAreaPixels(p)} cropShape={editingTarget === 'image' ? 'round' : 'rect'} />
            </div>
            <input type="range" min={1} max={3} step={0.1} value={zoom} onChange={(e) => setZoom(e.target.value)} className="w-full my-8" />
            <div className="flex gap-4">
              <button onClick={() => setCropModalOpen(false)} className="w-full py-4 bg-gray-100 rounded-2xl font-bold uppercase">Cerrar</button>
              <button onClick={async () => {
                const img = await getCroppedImg(tempImageSrc, croppedAreaPixels);
                setFormData(prev => ({ ...prev, [editingTarget]: img }));
                setCropModalOpen(false);
              }} className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase shadow-xl">Confirmar</button>
            </div>
          </div>
        </div>
      )}

      <div 
        className="min-h-screen transition-all duration-1000 font-sans italic"
        style={{ 
          backgroundColor: formData.pageBgColor || "#f3f4f6",
          backgroundImage: formData.pageBgImage ? `url(${formData.pageBgImage})` : 'none',
          backgroundSize: '100% 100%', 
          backgroundRepeat: 'no-repeat',
          backgroundAttachment: 'fixed'
        }}
      >
        {/* CABEZAL INTELIGENTE (STICKY) */}
        <header className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 flex items-center px-10 ${scrolled ? 'h-20 bg-white/95 shadow-xl opacity-100' : 'h-0 opacity-0 pointer-events-none'}`}>
          <div className="container mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-blue-700">
                {renderMedia(formData.image, "w-full h-full")}
              </div>
              <h2 className="text-xl font-black italic uppercase text-blue-950">{formData.firstName} {formData.lastName}</h2>
            </div>
            <button onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} className="bg-blue-700 text-white px-6 py-2 rounded-full font-black text-[10px] uppercase shadow-lg">Arriba</button>
          </div>
        </header>

        <div className="container mx-auto max-w-6xl pt-10">
          <div className="bg-white/80 backdrop-blur-2xl rounded-[60px] shadow-2xl overflow-hidden mb-12 border border-white relative">
            
            {/* Banner Ajustado */}
            <div className="h-80 w-full relative group" style={{ backgroundColor: formData.bannerColor || "#0f172a" }}>
              {renderMedia(formData.banner, "w-full h-full")}
              {editando && (
                <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-6">
                  <div className="flex gap-4">
                    <button onClick={() => bannerInputRef.current.click()} className="bg-white text-black px-8 py-2 rounded-full font-black text-[10px] uppercase shadow-xl">Cambiar</button>
                    {formData.bannerOrig && <button onClick={() => reAjustar('banner')} className="bg-blue-600 text-white px-8 py-2 rounded-full font-black text-[10px] uppercase shadow-xl">Re-ajustar</button>}
                  </div>
                  <div className="flex items-center gap-3 bg-black/60 p-3 rounded-2xl border border-white/20">
                    <span className="text-[10px] text-white font-black uppercase">Color Fondo:</span>
                    <input type="color" value={formData.bannerColor} onChange={(e) => setFormData({...formData, bannerColor: e.target.value, banner: null})} className="w-10 h-10 rounded-xl cursor-pointer" />
                  </div>
                </div>
              )}
              <input type="file" ref={bannerInputRef} onChange={(e) => handleFileChange(e, 'banner')} className="hidden" accept="image/*,video/*" />
            </div>

            <div className="px-16 pb-16 relative">
              {/* Avatar Gigante */}
              <div className="absolute -top-32 left-16 w-60 h-60 rounded-full border-[10px] border-white overflow-hidden shadow-2xl bg-blue-700">
                {formData.image ? renderMedia(formData.image, "w-full h-full") : <div className="w-full h-full flex items-center justify-center text-white text-8xl font-black italic">{usuario.firstName[0]}</div>}
                {editando && (
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-2">
                    <button onClick={() => avatarInputRef.current.click()} className="text-[10px] text-white font-black uppercase underline">Subir</button>
                    {formData.imageOrig && <button onClick={() => reAjustar('image')} className="text-[10px] text-white font-black uppercase underline">Ajustar</button>}
                    <input type="color" value={formData.avatarColor} onChange={(e) => setFormData({...formData, avatarColor: e.target.value, image: null})} className="w-8 h-8 rounded-2xl cursor-pointer border-2 border-white mt-2" />
                  </div>
                )}
                <input type="file" ref={avatarInputRef} onChange={(e) => handleFileChange(e, 'image')} className="hidden" accept="image/*,video/*" />
              </div>

              <div className="pt-32 flex flex-col md:flex-row justify-between items-end gap-10">
                <div>
                  <h1 className="text-6xl font-black italic uppercase text-blue-950 tracking-tighter leading-none">{formData.firstName} {formData.lastName}</h1>
                  <p className="text-gray-400 font-black mt-4 uppercase text-lg tracking-[0.4em]">@{usuario.username}</p>
                </div>
                
                <div className="flex flex-col gap-6">
                  {editando && (
                    <div className="bg-white/50 p-6 rounded-[40px] border border-white shadow-xl flex items-center gap-10">
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-[10px] font-black text-blue-600 uppercase">Fondo Img</span>
                            <button onClick={() => bgInputRef.current.click()} className="bg-blue-700 text-white px-8 py-3 rounded-2xl font-black shadow-lg uppercase text-xs">Subir Fondo</button>
                        </div>
                        <div className="flex flex-col items-center gap-2 border-l pl-10">
                            <span className="text-[10px] font-black text-blue-600 uppercase">Color Fondo</span>
                            <input type="color" value={formData.pageBgColor} onChange={(e) => setFormData({...formData, pageBgColor: e.target.value, pageBgImage: null})} className="w-14 h-14 rounded-2xl cursor-pointer border-4 border-white shadow-2xl" />
                        </div>
                    </div>
                  )}
                  <button onClick={() => editando ? handleSave() : setEditando(true)} className={`px-20 py-6 rounded-[35px] font-black shadow-2xl uppercase tracking-[0.3em] transition-all text-xl ${editando ? 'bg-green-500 text-white scale-110' : 'bg-blue-900 text-white hover:bg-black'}`}>
                    {editando ? "Confirmar Todo" : "Editar Perfil"}
                  </button>
                </div>
                <input type="file" ref={bgInputRef} onChange={(e) => {
                  const file = e.target.files[0];
                  if(file){
                    const reader = new FileReader();
                    reader.onloadend = () => setFormData({...formData, pageBgImage: reader.result});
                    reader.readAsDataURL(file);
                  }
                }} className="hidden" accept="image/*" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* CONTACTO */}
            <div className="bg-white/80 backdrop-blur-3xl p-10 rounded-[55px] shadow-2xl border border-white space-y-8 h-fit">
              <h2 className="text-[11px] font-black text-blue-700 uppercase tracking-[0.3em] border-b pb-4">Conectividad</h2>
              {[
                { label: "WhatsApp", key: "phone", icon: "🟢", plat: "wa" },
                { label: "Instagram", key: "instagram", icon: "📸", plat: "insta" },
                { label: "LinkedIn", key: "linkedin", icon: "💼", plat: "link" },
                { label: "Facebook", key: "facebook", icon: "🔵", plat: "fb" }
              ].map((item) => (
                <div key={item.key}>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{item.label}</label>
                  {editando ? (
                    <input type="text" value={formData[item.key] || ""} onChange={(e) => setFormData({...formData, [item.key]: e.target.value})} className="w-full p-4 bg-gray-50 border-2 rounded-2xl text-sm mt-1 font-bold outline-none focus:border-blue-700" />
                  ) : (
                    generarEnlace(usuario[item.key], item.plat).url ? (
                      <a href={generarEnlace(usuario[item.key], item.plat).url} target="_blank" className="text-base font-black text-gray-900 hover:text-blue-700 flex items-center gap-3 mt-1">
                        <span className="text-xl">{item.icon}</span> {generarEnlace(usuario[item.key], item.plat).texto} ↗
                      </a>
                    ) : <p className="text-base font-black text-gray-800 flex items-center gap-3 mt-1 opacity-40"><span>{item.icon}</span> {usuario[item.key] || "No asignado"}</p>
                  )}
                </div>
              ))}
            </div>

            {/* SECCIÓN DE NOTAS */}
            <div className="md:col-span-2 space-y-8">
                <h2 className="text-3xl font-black italic uppercase text-blue-950 tracking-tighter border-b-8 border-blue-600 inline-block px-2">Mis Publicaciones</h2>
                
                {usuario.notas && usuario.notas.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {usuario.notas.map((nota) => (
                            <div key={nota.id} className="bg-white rounded-[40px] overflow-hidden shadow-2xl border border-gray-100 group hover:scale-[1.03] transition-all">
                                <div className="h-52 bg-gray-200 overflow-hidden">
                                    {nota.imagen ? <img src={nota.imagen} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400 font-black uppercase">Sin Imagen</div>}
                                </div>
                                <div className="p-8">
                                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em]">{nota.fecha}</span>
                                    <h3 className="text-2xl font-black text-gray-900 mt-2 leading-tight uppercase italic">{nota.titulo}</h3>
                                    <p className="text-gray-500 text-sm mt-4 line-clamp-3 font-medium">{nota.contenido}</p>
                                    <button className="mt-6 text-[11px] font-black text-blue-800 uppercase tracking-widest group-hover:underline">Leer Completo ↗</button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-white/40 backdrop-blur-md p-24 rounded-[60px] border-4 border-dashed border-white/50 flex flex-col items-center justify-center text-center">
                        <div className="text-6xl mb-6">📰</div>
                        <p className="text-gray-400 font-black uppercase italic tracking-widest">Aún no has redactado ninguna noticia.</p>
                    </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}