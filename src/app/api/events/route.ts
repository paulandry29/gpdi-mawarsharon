import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const events = await prisma.event.findMany({
      orderBy: { date: "desc" },
    })
    return NextResponse.json(events)
  } catch (error) {
    console.error("[EVENTS_GET]", error)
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
    const { title, description, imageUrl, date, time, isPublished } = body

    if (!title || !description || !date || !time) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const event = await prisma.event.create({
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
    console.error("[EVENTS_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
