import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

// OJO: Aquí dice "export async function POST" (NO debe decir "default")
export async function POST(request) {
  try {
    const data = await request.json();

    const filePath = path.join(process.cwd(), "users.json");

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 400 });
    }

    const fileData = fs.readFileSync(filePath, "utf-8");
    const users = JSON.parse(fileData);

    const userFound = users.find((user) => user.email === data.email);

    if (!userFound) {
      return NextResponse.json({ message: "Correo no encontrado" }, { status: 400 });
    }

    const isMatch = await bcrypt.compare(data.password, userFound.password);

    if (!isMatch) {
      return NextResponse.json({ message: "Contraseña incorrecta" }, { status: 400 });
    }

    return NextResponse.json({
      message: "Login exitoso",
      user: {
        id: userFound.id,
        username: userFound.username,
        firstName: userFound.firstName,
        lastName: userFound.lastName,
        email: userFound.email,
        role: userFound.role || "usuario",
      },
    });

  } catch (error) {
    return NextResponse.json({ message: "Error en el servidor" }, { status: 500 });
  }
}