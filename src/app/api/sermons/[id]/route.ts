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
    const { title, speaker, summary, youtubeUrl, date, isPublished } = body

    if (!title || !speaker || !youtubeUrl || !date) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const sermon = await prisma.sermon.update({
      where: { id },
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
  } catch (error) {
    console.error("[SERMONS_PUT]", error)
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

    const sermon = await prisma.sermon.delete({
      where: { id },
    })

    return NextResponse.json(sermon)
  } catch (error) {
    console.error("[SERMONS_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
