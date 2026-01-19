import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "users.json");
    
    // Si el archivo no existe, devolvemos una lista vacía para evitar el error de fetch
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ success: true, noticias: [] });
    }

    const fileContent = fs.readFileSync(filePath, "utf-8");
    const users = JSON.parse(fileContent);
    let todasLasNotas = [];

    // Recorremos usuarios y extraemos sus notas vinculando su identidad
    users.forEach(user => {
      if (user.notas && Array.isArray(user.notas)) {
        const notasMapeadas = user.notas.map(nota => ({
          ...nota,
          autorNombre: `${user.firstName} ${user.lastName}`,
          autorAvatar: user.image, // Foto real para el panel
          autorEmail: user.email
        }));
        todasLasNotas = [...todasLasNotas, ...notasMapeadas];
      }
    });

    // Ordenar: Las más recientes (ID mayor) primero
    todasLasNotas.sort((a, b) => b.id - a.id);

    return NextResponse.json({ success: true, noticias: todasLasNotas });
  } catch (error) {
    console.error("Fallo crítico en API de noticias:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}