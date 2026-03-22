import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const news = await prisma.news.findMany({
      orderBy: { createdAt: "desc" },
    })
    return NextResponse.json(news)
  } catch (error) {
    console.error("[NEWS_GET]", error)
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
    const { title, content, imageUrl, isPublished } = body

    if (!title || !content) {
      return new NextResponse("Missing title or content", { status: 400 })
    }

    const news = await prisma.news.create({
      data: {
        title,
        content,
        imageUrl: imageUrl || null,
        isPublished: isPublished ?? false,
      },
    })

    return NextResponse.json(news)
  } catch (error) {
    console.error("[NEWS_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
