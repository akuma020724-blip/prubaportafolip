"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function LoginPage() {
  const [info, setInfo] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(info),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message);
        return;
      }

      // Guardamos datos
      localStorage.setItem("usuarioNoticias", JSON.stringify(data.user));
      window.dispatchEvent(new Event("storage"));

      // ELIMINAMOS EL ALERT Y REDIRIGIMOS DIRECTO
      router.push("/"); 

    } catch (error) {
      setError("Error al conectar con el servidor");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 py-10">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-xl w-[400px]">
        <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">Iniciar Sesión</h1>
        {error && <div className="bg-red-100 text-red-700 p-3 mb-4 text-sm font-bold text-center">{error}</div>}
        
        <div className="mb-4">
          <label className="text-xs font-bold text-gray-600 uppercase">Correo</label>
          <input type="email" name="email" onChange={handleChange} required className="w-full p-2 border rounded mt-1 text-black" />
        </div>

        <div className="mb-6 relative">
          <label className="text-xs font-bold text-gray-600 uppercase">Contraseña</label>
          <input type={showPass ? "text" : "password"} name="password" onChange={handleChange} required className="w-full p-2 border rounded mt-1 text-black pr-10" />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-8 text-gray-400">👁️</button>
        </div>

        <button className="w-full bg-blue-600 text-white p-3 rounded-lg font-bold hover:bg-blue-800">Ingresar</button>
        <p className="mt-6 text-center text-sm"><Link href="/register" className="text-blue-600 font-bold hover:underline">Regístrate aquí</Link></p>
      </form>
    </div>
  );
}

export default LoginPage;