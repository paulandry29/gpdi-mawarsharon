import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const albums = await prisma.galleryAlbum.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { photos: true }
        },
        photos: {
          take: 5,
          select: { id: true, imageUrl: true, caption: true }
        }
      }
    })
    
    const formattedAlbums = albums.map((album: any) => ({
      ...album,
      photoCount: album._count.photos,
      coverPhotos: album.photos.map((p: any) => p.imageUrl),
    }))

    return NextResponse.json(formattedAlbums)
  } catch (error) {
    console.error("[ALBUMS_GET]", error)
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
    const { title, description } = body

    if (!title) {
      return new NextResponse("Missing title", { status: 400 })
    }

    const album = await prisma.galleryAlbum.create({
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
    console.error("[ALBUMS_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
