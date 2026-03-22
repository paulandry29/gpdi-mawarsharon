import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const album = await prisma.galleryAlbum.findUnique({
      where: { id },
      include: {
        photos: {
          orderBy: { id: "desc" }
        }
      }
    })

    if (!album) {
      return new NextResponse("Not Found", { status: 404 })
    }

    return NextResponse.json(album)
  } catch (error) {
    console.error("[ALBUM_GET]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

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
    const { title, description } = body

    if (!title) {
      return new NextResponse("Missing title", { status: 400 })
    }

    const album = await prisma.galleryAlbum.update({
      where: { id },
      data: {
        title,
        description: description || null,
      },
      include: {
        _count: {
          select: { photos: true }
        }
      }
    })

    const formattedAlbum = {
      ...album,
      photoCount: album._count.photos
    }

    return NextResponse.json(formattedAlbum)
  } catch (error) {
    console.error("[ALBUMS_PUT]", error)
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

    const album = await prisma.galleryAlbum.delete({
      where: { id },
    })

    return NextResponse.json(album)
  } catch (error) {
    console.error("[ALBUMS_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
