import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    const { email, newRole } = await request.json(); // Recibimos a quién y qué rol

    const filePath = path.join(process.cwd(), "users.json");
    const fileData = fs.readFileSync(filePath, "utf-8");
    let users = JSON.parse(fileData);

    // Buscamos al usuario y le cambiamos el rol
    const userIndex = users.findIndex((u) => u.email === email);
    
    if (userIndex === -1) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 404 });
    }

    // ¡AQUÍ OCURRE EL CAMBIO!
    users[userIndex].role = newRole;

    // Guardamos en el archivo
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2));

    return NextResponse.json({ message: "Rol actualizado con éxito" });

  } catch (error) {
    return NextResponse.json({ message: "Error al actualizar" }, { status: 500 });
  }
}