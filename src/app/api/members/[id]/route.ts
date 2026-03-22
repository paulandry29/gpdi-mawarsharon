import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = await req.json()
    const { name, dateOfBirth, baptismalName, dateOfBaptism, baptismCertUrl, phone, email, address, maritalStatus } = body

    if (!name || !dateOfBirth || !phone || !address || !maritalStatus) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const member = await prisma.member.update({
      where: { id },
      data: {
        name,
        dateOfBirth: new Date(dateOfBirth),
        baptismalName: baptismalName || null,
        dateOfBaptism: dateOfBaptism ? new Date(dateOfBaptism) : null,
        baptismCertUrl: baptismCertUrl || null,
        phone,
        email: email || null,
        address,
        maritalStatus,
      },
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error("[MEMBER_PUT]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const member = await prisma.member.delete({
      where: { id },
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error("[MEMBER_DELETE]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
