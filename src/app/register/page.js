"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function RegisterPage() {
  const [info, setInfo] = useState({
    firstName: "", lastName: "", username: "", email: "", confirmEmail: "", password: "", confirmPassword: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [showRequirements, setShowRequirements] = useState(false);
  const [validations, setValidations] = useState({ length: false, number: false, upper: false, lower: false });
  const [emailStatus, setEmailStatus] = useState({ error: "", isRegistered: false, loading: false });
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!info.email) {
        setEmailStatus({ error: "", isRegistered: false, loading: false });
        return;
      }

      setEmailStatus(prev => ({ ...prev, loading: true }));

      try {
        const res = await fetch("/api/auth/check-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: info.email }),
        });

        const data = await res.json();
        
        if (data.exists) {
          setEmailStatus({ error: "Este correo ya está registrado, inicia sesión aquí", isRegistered: true, loading: false });
          return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(info.email)) {
          setEmailStatus({ error: "Pon un correo correcto", isRegistered: false, loading: false });
        } else {
          setEmailStatus({ error: "", isRegistered: false, loading: false });
        }
      } catch (e) {
        console.log("Error de conexión");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [info.email]);

  useEffect(() => {
    const { password } = info;
    setValidations({
      length: password.length >= 8,
      number: /[0-9]/.test(password),
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
    });
  }, [info.password]);

  const handleChange = (e) => setInfo({ ...info, [e.target.name]: e.target.value });
  const validateName = (name) => /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(name);

  // El botón solo se activa si no hay errores y la carga terminó
  const isFormValid = validateName(info.firstName) && validateName(info.lastName) && 
    info.username.length >= 3 && !emailStatus.error && !emailStatus.loading && info.email === info.confirmEmail &&
    Object.values(validations).every(Boolean) && info.password === info.confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(info),
    });
    if (res.ok) router.push("/login");
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 py-10 text-black">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-xl w-[450px] flex flex-col gap-4">
        <h1 className="text-3xl font-bold text-center text-blue-700 font-sans uppercase tracking-tight">Crear Cuenta</h1>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Nombre(s)</label>
          <input type="text" name="firstName" placeholder="Ej: Juan" onChange={handleChange} 
            className={`p-2 border rounded-lg outline-none transition-all ${info.firstName && !validateName(info.firstName) ? 'border-red-500 bg-red-50' : info.firstName ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase ml-1">Apellido(s)</label>
          <input type="text" name="lastName" placeholder="Ej: Pérez" onChange={handleChange} 
            className={`p-2 border rounded-lg outline-none transition-all ${info.lastName && !validateName(info.lastName) ? 'border-red-500 bg-red-50' : info.lastName ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />
        </div>

        <input type="text" name="username" placeholder="Usuario (Apodo)" onChange={handleChange}
          className={`p-2 border rounded-lg outline-none transition-all ${info.username.length >= 3 ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />

        <div className="flex flex-col gap-1">
          <input type="email" name="email" placeholder="Correo electrónico" onChange={handleChange}
            className={`p-2 border rounded-lg outline-none transition-all ${emailStatus.error ? 'border-red-500 bg-red-50' : (info.email && !emailStatus.loading) ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />
          {emailStatus.error && (
            <div className="mt-1">
              {emailStatus.isRegistered ? (
                <Link href="/login" className="text-[10px] text-red-600 font-bold hover:underline">⚠️ {emailStatus.error}</Link>
              ) : <p className="text-[10px] text-red-600 font-bold ml-1">{emailStatus.error}</p>}
            </div>
          )}
        </div>

        <input type="email" name="confirmEmail" placeholder="Confirmar Correo" onChange={handleChange}
          className={`p-2 border rounded-lg outline-none transition-all ${info.confirmEmail && info.confirmEmail !== info.email ? 'border-red-500 bg-red-50' : (info.confirmEmail && info.confirmEmail === info.email) ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />

        <div className="flex flex-col gap-1 relative">
          <input type={showPass ? "text" : "password"} name="password" placeholder="Contraseña" onChange={handleChange} 
            onFocus={() => setShowRequirements(true)} onBlur={() => setShowRequirements(false)}
            className={`p-2 border rounded-lg outline-none pr-20 ${Object.values(validations).every(Boolean) ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />
          <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-2 top-2 border border-gray-300 rounded px-2 py-1 text-[10px] font-bold text-gray-500 hover:bg-gray-100 uppercase">
            {showPass ? "OCULTAR" : "MOSTRAR"}
          </button>
        </div>

        {showRequirements && (
          <div className="p-3 bg-gray-50 rounded-lg text-[10px] space-y-1 border border-gray-100">
            <p className={validations.length ? "text-green-600 font-bold" : "text-gray-400"}>○ 8+ caracteres</p>
            <p className={validations.upper ? "text-green-600 font-bold" : "text-gray-400"}>○ Una Mayúscula</p>
            <p className={validations.lower ? "text-green-600 font-bold" : "text-gray-400"}>○ Una minúscula</p>
            <p className={validations.number ? "text-green-600 font-bold" : "text-gray-400"}>○ Un número</p>
          </div>
        )}

        <div className="flex flex-col gap-1 relative">
          <input type={showConfirmPass ? "text" : "password"} name="confirmPassword" placeholder="Confirmar Contraseña" onChange={handleChange}
            className={`p-2 border rounded-lg outline-none pr-20 ${info.confirmPassword && info.confirmPassword !== info.password ? 'border-red-500 bg-red-50' : (info.confirmPassword && info.confirmPassword === info.password) ? 'border-green-500 bg-green-50' : 'border-gray-200'}`} />
          <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-2 top-2 border border-gray-300 rounded px-2 py-1 text-[10px] font-bold text-gray-500 hover:bg-gray-100 uppercase">
            {showConfirmPass ? "OCULTAR" : "MOSTRAR"}
          </button>
        </div>

        <button type="submit" disabled={!isFormValid} className="w-full bg-blue-600 text-white p-3 rounded-xl font-bold hover:bg-blue-800 disabled:bg-gray-200 shadow-lg mt-2 transition-all">
          Crear Cuenta
        </button>
        <p className="text-center text-gray-600 text-sm">¿Ya tienes cuenta? <Link href="/login" className="text-blue-600 font-bold hover:underline">Inicia Sesión</Link></p>
      </form>
    </div>
  );
}

export default RegisterPage;