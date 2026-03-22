import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const schedules = await prisma.worshipSchedule.findMany({
      orderBy: { order: "asc" },
    })
    return NextResponse.json(schedules)
  } catch (error) {
    console.error("[SCHEDULE_GET]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = await req.json()
    const { dayOfWeek, time, title, description, location, isActive, order } = body

    if (!dayOfWeek || !time || !title) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const schedule = await prisma.worshipSchedule.create({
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
    console.error("[SCHEDULE_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
