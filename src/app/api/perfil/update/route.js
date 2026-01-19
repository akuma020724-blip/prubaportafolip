import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

// Se eliminó 'export const config' para corregir el error de la terminal

export async function POST(request) {
  try {
    const { email, newData } = await request.json();
    const filePath = path.join(process.cwd(), "users.json");
    const fileData = fs.readFileSync(filePath, "utf-8");
    let users = JSON.parse(fileData);

    const userIndex = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
    
    if (userIndex !== -1) {
      // Guardamos la información completa (incluyendo originales para re-ajuste) en el servidor
      users[userIndex] = { ...users[userIndex], ...newData };
      fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
      return NextResponse.json({ success: true, user: users[userIndex] });
    }
    return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });
  } catch (error) {
    return NextResponse.json({ error: "Error de servidor" }, { status: 500 });
  }
}