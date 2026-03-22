import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = await req.json()
    const { dayOfWeek, time, title, description, location, isActive, order } = body

    if (!dayOfWeek || !time || !title) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const schedule = await prisma.worshipSchedule.update({
      where: { id },
      data: {
        dayOfWeek,
        time,
        title,
        description: description || null,
        location: location || null,
        isActive: isActive ?? true,
        order: order || 0,
      },
    })

    return NextResponse.json(schedule)
  } catch (error) {
    console.error("[SCHEDULE_PUT]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const schedule = await prisma.worshipSchedule.delete({
      where: { id },
    })

    return NextResponse.json(schedule)
  } catch (error) {
    console.error("[SCHEDULE_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
