import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const filePath = path.join(process.cwd(), "comentarios.json");

export async function GET() {
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return NextResponse.json({ success: true, comentarios: JSON.parse(data) });
  } catch (error) { return NextResponse.json({ success: false }, { status: 500 }); }
}

export async function POST(request) {
  try {
    const nuevo = await request.json();
    const data = fs.readFileSync(filePath, "utf-8");
    const comentarios = JSON.parse(data);
    comentarios.unshift(nuevo);
    fs.writeFileSync(filePath, JSON.stringify(comentarios, null, 2));
    return NextResponse.json({ success: true });
  } catch (error) { return NextResponse.json({ success: false }, { status: 500 }); }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const data = fs.readFileSync(filePath, "utf-8");
    let comentarios = JSON.parse(data);
    comentarios = comentarios.filter(c => c.id !== parseInt(id));
    fs.writeFileSync(filePath, JSON.stringify(comentarios, null, 2));
    return NextResponse.json({ success: true });
  } catch (error) { return NextResponse.json({ success: false }, { status: 500 }); }
}