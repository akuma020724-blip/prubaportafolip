import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(request) {
  try {
    const { email } = await request.json();
    const cleanEmail = email.trim().toLowerCase();
    const filePath = path.join(process.cwd(), "users.json");

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ exists: false });
    }

    const fileData = fs.readFileSync(filePath, "utf-8");
    const users = JSON.parse(fileData);

    // Verificación real y estricta en el JSON
    const userFound = users.find((u) => u.email.trim().toLowerCase() === cleanEmail);

    return NextResponse.json({ exists: !!userFound });
  } catch (error) {
    return NextResponse.json({ error: "Error de servidor" }, { status: 500 });
  }
}