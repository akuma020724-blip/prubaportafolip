import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const data = await request.json();

    // 1. Definir dónde guardaremos los usuarios
    const filePath = path.join(process.cwd(), "users.json");

    // 2. Leer usuarios existentes
    let users = [];
    if (fs.existsSync(filePath)) {
      const fileData = fs.readFileSync(filePath, "utf-8");
      if (fileData) {
        users = JSON.parse(fileData);
      }
    }

    // 3. Verificar si el correo ya existe
    const userFound = users.find((user) => user.email === data.email);
    if (userFound) {
      return NextResponse.json(
        { message: "El correo ya existe" },
        { status: 400 }
      );
    }

    // 4. Encriptar contraseña
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // 5. Crear el nuevo usuario CON EL ROL POR DEFECTO
    const newUser = {
      id: Date.now().toString(),
      firstName: data.firstName,
      lastName: data.lastName,
      username: data.username,
      email: data.email,
      password: hashedPassword,
      role: "usuario", // <--- ¡AQUÍ ESTÁ EL CAMBIO IMPORTANTE!
      createdAt: new Date().toISOString(),
    };

    // 6. Guardar en el archivo
    users.push(newUser);
    fs.writeFileSync(filePath, JSON.stringify(users, null, 2));

    return NextResponse.json({
      message: "Usuario registrado correctamente",
      user: newUser,
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}