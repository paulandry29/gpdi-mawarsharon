import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const session = await auth()
    if (!session) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const members = await prisma.member.findMany({
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(members)
  } catch (error) {
    console.error("[MEMBERS_GET]", error)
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
    const { name, dateOfBirth, baptismalName, dateOfBaptism, baptismCertUrl, phone, email, address, maritalStatus } = body

    if (!name || !dateOfBirth || !phone || !address || !maritalStatus) {
      return new NextResponse("Missing required fields", { status: 400 })
    }

    const member = await prisma.member.create({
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
    console.error("[MEMBERS_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
