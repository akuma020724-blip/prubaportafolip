import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), "users.json");

    if (!fs.existsSync(filePath)) {
      return NextResponse.json([]); // Si no hay archivo, devolvemos lista vacía
    }

    const fileData = fs.readFileSync(filePath, "utf-8");
    const users = JSON.parse(fileData);

    // IMPORTANTE: Quitamos las contraseñas antes de enviarlas por seguridad
    const safeUsers = users.map(user => ({
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role || "usuario" // Si no tiene rol, es usuario
    }));

    return NextResponse.json(safeUsers);

  } catch (error) {
    return NextResponse.json({ message: "Error al leer usuarios" }, { status: 500 });
  }
}