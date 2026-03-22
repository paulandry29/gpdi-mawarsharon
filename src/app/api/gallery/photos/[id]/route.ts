import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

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

    const photo = await prisma.galleryPhoto.delete({
      where: { id },
    })

    return NextResponse.json(photo)
  } catch (error) {
    console.error("[PHOTOS_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
