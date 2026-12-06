import { NextResponse } from "next/server";
import {
  addClientMessage,
  deleteClientMessage,
  readPortfolioData,
  updateClientMessage,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const data = await readPortfolioData();
  return NextResponse.json({ messages: data.messages });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      clientName?: string;
      clientEmail?: string;
      subject?: string;
      note?: string;
    };

    const email = (body.clientEmail ?? "").trim();
    const note = (body.note ?? "").trim();

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (!note || note.length < 3) {
      return NextResponse.json(
        { error: "Please enter a note before sending." },
        { status: 400 }
      );
    }

    const created = await addClientMessage({
      clientName: body.clientName ?? "",
      clientEmail: email,
      subject: body.subject ?? "",
      note,
    });

    return NextResponse.json({ message: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/messages error:", error);
    return NextResponse.json(
      { error: "Failed to submit your note." },
      { status: 400 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      id?: string;
      read?: boolean;
      starred?: boolean;
    };

    if (!body.id) {
      return NextResponse.json({ error: "Missing message id" }, { status: 400 });
    }

    const updated = await updateClientMessage(body.id, {
      ...(typeof body.read === "boolean" ? { read: body.read } : {}),
      ...(typeof body.starred === "boolean" ? { starred: body.starred } : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    return NextResponse.json({ message: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update message" },
      { status: 400 }
    );
  }
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing message id" }, { status: 400 });
  }

  const deleted = await deleteClientMessage(id);
  if (!deleted) {
    return NextResponse.json({ error: "Message not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
