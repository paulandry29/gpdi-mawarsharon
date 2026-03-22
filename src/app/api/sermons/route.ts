import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const sermons = await prisma.sermon.findMany({
      orderBy: { date: "desc" },
    })
    return NextResponse.json(sermons)
  } catch (error) {
    console.error("[SERMONS_GET]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized - no session" }, { status: 401 })
    }

    const body = await req.json()
    const { title, speaker, summary, youtubeUrl, date, isPublished } = body

    if (!title || !speaker || !youtubeUrl || !date) {
      return NextResponse.json(
        { error: "Missing required fields", received: { title: !!title, speaker: !!speaker, youtubeUrl: !!youtubeUrl, date: !!date } },
        { status: 400 }
      )
    }

    const sermon = await prisma.sermon.create({
      data: {
        title,
        speaker,
        summary: summary || null,
        youtubeUrl,
        date: new Date(date),
        isPublished: isPublished ?? false,
      },
    })

    return NextResponse.json(sermon)
  } catch (error: any) {
    console.error("[SERMONS_POST]", error)
    return NextResponse.json({ error: "Internal Error", message: error?.message }, { status: 500 })
  }
}
