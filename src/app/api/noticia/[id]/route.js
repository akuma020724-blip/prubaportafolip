import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const filePath = path.join(process.cwd(), "users.json");
    const users = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    let noticiaEncontrada = null;
    let autorInfo = null;

    // Buscamos en todos los usuarios quién escribió esta nota
    users.forEach(user => {
      const nota = user.notas?.find(n => n.id === parseInt(id));
      if (nota) {
        noticiaEncontrada = nota;
        autorInfo = {
          nombre: `${user.firstName} ${user.lastName}`,
          avatar: user.image,
          rol: user.role
        };
      }
    });

    if (!noticiaEncontrada) return NextResponse.json({ error: "No encontrada" }, { status: 404 });

    return NextResponse.json({ success: true, noticia: noticiaEncontrada, autor: autorInfo });
  } catch (error) {
    return NextResponse.json({ error: "Error de servidor" }, { status: 500 });
  }
}