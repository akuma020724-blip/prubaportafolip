import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    const { email, titulo, contenido, imagen } = await request.json();
    const filePath = path.join(process.cwd(), "users.json");
    const fileData = fs.readFileSync(filePath, "utf-8");
    let users = JSON.parse(fileData);

    const userIndex = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
    
    if (userIndex !== -1) {
      // Creamos la nueva nota con un ID único y fecha
      const nuevaNota = {
        id: Date.now(),
        titulo,
        contenido,
        imagen,
        fecha: new Date().toLocaleDateString()
      };

      // Inicializamos el array de notas si no existe y añadimos la nueva
      if (!users[userIndex].notas) users[userIndex].notas = [];
      users[userIndex].notas.unshift(nuevaNota); // La más reciente primero

      fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
      return NextResponse.json({ success: true, notas: users[userIndex].notas });
    }
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: "Error al publicar la nota" }, { status: 500 });
  }
}