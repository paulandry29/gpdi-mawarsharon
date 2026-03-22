import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"

export async function GET() {
  try {
    const configs = await prisma.siteConfig.findMany()
    
    // Transform array of {key, value} into a single object
    const configObject = configs.reduce((acc: any, curr: any) => {
      acc[curr.key] = curr.value
      return acc
    }, {})

    return NextResponse.json(configObject)
  } catch (error) {
    console.error("[SITE_CONFIG_GET]", error)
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
    
    // We expect an object where keys match what we want to save
    const promises = Object.entries(body).map(([key, value]) => {
      return prisma.siteConfig.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    })

    await Promise.all(promises)

    return new NextResponse("Success", { status: 200 })
  } catch (error) {
    console.error("[SITE_CONFIG_POST]", error)
    return new NextResponse("Internal Error", { status: 500 })
  }
}
