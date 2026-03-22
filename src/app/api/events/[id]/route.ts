import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params
    const body = await req.json()
    const { title, description, imageUrl, date, time, isPublished } = body

    if (!title || !description || !date || !time) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        description,
        imageUrl: imageUrl || null,
        date: new Date(date),
        time,
        isPublished: isPublished ?? false,
      },
    })

    return NextResponse.json(event)
  } catch (error) {
    console.error("[EVENTS_PUT]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { id } = await params

    const event = await prisma.event.delete({
      where: { id },
    })

    return NextResponse.json(event)
  } catch (error) {
    console.error("[EVENTS_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
