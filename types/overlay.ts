export type OverlayItem = {
  id: string
  type: "text" | "image"
  content: string
  x: number // 0..1
  y: number // 0..1
  w: number // 0..1
  h: number // 0..1
  color?: string
  opacity?: number // 0..1
  zIndex?: number
}

export type OverlayPreset = {
  _id: string
  name: string
  videoUrl?: string
  items: OverlayItem[]
  createdAt: string
  updatedAt: string
}
