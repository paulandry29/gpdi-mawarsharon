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
    const { title, content, imageUrl, isPublished } = body

    if (!title || !content) {
      return new NextResponse("Missing title or content", { status: 400 })
    }

    const news = await prisma.news.update({
      where: { id },
      data: {
        title,
        content,
        imageUrl: imageUrl || null,
        isPublished: isPublished ?? false,
      },
    })

    return NextResponse.json(news)
  } catch (error) {
    console.error("[NEWS_PUT]", error)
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

    const news = await prisma.news.delete({
      where: { id },
    })

    return NextResponse.json(news)
  } catch (error) {
    console.error("[NEWS_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
