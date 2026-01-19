"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminUsuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // 1. Proteger la página: Solo MASTER puede entrar
  useEffect(() => {
    const data = localStorage.getItem("usuarioNoticias");
    if (!data) {
      router.push("/login");
      return;
    }
    const usuario = JSON.parse(data);
    if (usuario.role !== "master") {
      alert("⛔ ACCESO DENEGADO: Solo el Master puede ver esto.");
      router.push("/");
    } else {
      cargarUsuarios();
    }
  }, []);

  // 2. Función para traer la lista de la API
  const cargarUsuarios = async () => {
    const res = await fetch("/api/users/list");
    const data = await res.json();
    setUsers(data);
    setLoading(false);
  };

  // 3. Función para cambiar el rol
  const cambiarRol = async (email, nuevoRol) => {
    // Optimismo visual: Cambiamos en pantalla primero para que se sienta rápido
    const backup = [...users];
    setUsers(users.map(u => u.email === email ? { ...u, role: nuevoRol } : u));

    try {
      const res = await fetch("/api/users/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, newRole: nuevoRol }),
      });

      if (!res.ok) throw new Error("Error al guardar");
      
      // Si todo sale bien, recargamos la lista real
      // alert(`Rol actualizado a: ${nuevoRol.toUpperCase()}`); // (Opcional)

    } catch (error) {
      alert("Hubo un error guardando el cambio");
      setUsers(backup); // Revertimos si falló
    }
  };

  if (loading) return <div className="p-10 text-center">Cargando personal...</div>;

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">👥 Gestión de Equipo</h1>
      <p className="text-gray-500 mb-8">Administra los permisos de acceso a la plataforma.</p>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 text-gray-600 uppercase text-xs font-bold tracking-wider">
              <th className="p-4">Nombre</th>
              <th className="p-4">Correo</th>
              <th className="p-4">Rol Actual</th>
              <th className="p-4 text-center">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
              <tr key={user.email} className="hover:bg-gray-50 transition">
                <td className="p-4 font-bold text-gray-800">
                  {user.firstName} {user.lastName}
                </td>
                <td className="p-4 text-gray-500 text-sm">{user.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                    user.role === 'master' ? 'bg-yellow-100 text-yellow-700' :
                    user.role === 'redactor' ? 'bg-blue-100 text-blue-700' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4 flex justify-center gap-2">
                  {/* BOTONES DE CAMBIO RÁPIDO */}
                  {user.role !== "master" && (
                    <>
                      {user.role !== "redactor" && (
                        <button 
                          onClick={() => cambiarRol(user.email, "redactor")}
                          className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 transition"
                          title="Ascender a Redactor"
                        >
                          ⬆ Redactor
                        </button>
                      )}
                      
                      {user.role !== "usuario" && (
                        <button 
                          onClick={() => cambiarRol(user.email, "usuario")}
                          className="px-3 py-1 bg-gray-200 text-gray-600 text-xs font-bold rounded hover:bg-gray-300 transition"
                          title="Degradar a Usuario"
                        >
                          ⬇ Usuario
                        </button>
                      )}
                    </>
                  )}
                  
                  {/* Si es Master, no se puede cambiar a sí mismo fácilmente para evitar accidentes */}
                  {user.role === "master" && (
                    <span className="text-xs text-gray-300 italic">Jefe Supremo</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}