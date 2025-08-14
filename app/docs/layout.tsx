import type React from "react"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "SkyDB Developer Documentation",
  description: "Complete guide to building applications with SkyDB - the modern JSON database",
}

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
