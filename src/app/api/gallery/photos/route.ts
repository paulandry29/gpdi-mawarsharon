import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = await req.json()
    const { imageUrl, albumId, caption } = body

    if (!imageUrl || !albumId) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const photo = await prisma.galleryPhoto.create({
      data: {
        imageUrl,
        albumId,
        caption: caption || null,
      },
    })

    return NextResponse.json(photo)
  } catch (error) {
    console.error("[PHOTOS_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
