import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentSession, isModeratorOrAuthority } from "@/lib/session";
import { sightingModerationSchema } from "@/lib/validation-schemas";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(req: NextRequest, context: RouteContext) {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const elevated = await isModeratorOrAuthority(session.user.id);
  if (!elevated) {
    return NextResponse.json(
      { error: "Moderator, authority, or admin access required." },
      { status: 403 }
    );
  }

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = sightingModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.sighting.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Sighting not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.sighting.update({
      where: { id },
      data: { status: parsed.data.status },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("Error moderating sighting:", error);
    return NextResponse.json(
      { error: "Failed to moderate sighting." },
      { status: 500 }
    );
  }
}
