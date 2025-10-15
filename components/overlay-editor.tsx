"use client"

import { useCallback, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import { Rnd } from "react-rnd"
import { VideoPlayer } from "./video-player"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { OverlayItem, OverlayPreset } from "@/types/overlay"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || ""
const fetcher = async (url: string) => {
  const res = await fetch(`${API_BASE}${url}`)
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`)
  }
  return res.json()
}

export function OverlayEditor() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [videoUrl, setVideoUrl] = useState<string>("")
  const [name, setName] = useState<string>("My Overlay")
  const [items, setItems] = useState<OverlayItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { data: presets, mutate } = useSWR<OverlayPreset[]>("/api/overlays", fetcher)
  const presetList = Array.isArray(presets) ? presets : []

  const selectedItem = useMemo(() => items.find((i) => i.id === selectedId) || null, [items, selectedId])

  const addText = () => {
    const id = crypto.randomUUID()
    setItems((prev) => [
      ...prev,
      {
        id,
        type: "text",
        content: "New Text",
        x: 0.1,
        y: 0.1,
        w: 0.3,
        h: 0.1,
        color: "#ffffff",
        opacity: 1,
        zIndex: prev.length + 1,
      },
    ])
    setSelectedId(id)
  }

  const addImage = () => {
    const id = crypto.randomUUID()
    setItems((prev) => [
      ...prev,
      {
        id,
        type: "image",
        content: "https://placehold.co/200x80?text=Your+Logo",
        x: 0.6,
        y: 0.05,
        w: 0.3,
        h: 0.15,
        opacity: 1,
        zIndex: prev.length + 1,
      },
    ])
    setSelectedId(id)
  }

  const updateItem = (id: string, patch: Partial<OverlayItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
    if (selectedId === id) setSelectedId(null)
  }

  const onDragResize = useCallback(
    (id: string, px: number, py: number, pw: number, ph: number) => {
      const el = containerRef.current
      if (!el) return
      const { width, height } = el.getBoundingClientRect()
      updateItem(id, {
        x: Math.min(Math.max(px / width, 0), 1),
        y: Math.min(Math.max(py / height, 0), 1),
        w: Math.min(Math.max(pw / width, 0.02), 1),
        h: Math.min(Math.max(ph / height, 0.02), 1),
      })
    },
    [containerRef],
  )

  const savePreset = async (asNew = false) => {
    const payload: Omit<OverlayPreset, "_id"> = {
      name,
      videoUrl,
      items,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    // If asNew or no matching preset selected, create; else update by name match
    const existing = presetList.find((p) => p.name === name)
    const method = asNew || !existing ? "POST" : "PUT"
    const url = asNew || !existing ? `${API_BASE}/api/overlays` : `${API_BASE}/api/overlays/${existing._id}`

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      await mutate()
    }
  }

  const loadPreset = (preset: OverlayPreset) => {
    setName(preset.name)
    setVideoUrl(preset.videoUrl || "")
    setItems(preset.items || [])
    setSelectedId(null)
  }

  const deletePreset = async (id: string) => {
    await fetch(`${API_BASE}/api/overlays/${id}`, { method: "DELETE" })
    await mutate()
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-pretty">Player & Overlays</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-3 items-end">
            <div>
              <Label htmlFor="streamUrl">HLS Stream URL (.m3u8)</Label>
              <Input
                id="streamUrl"
                placeholder="https://example.com/live/stream.m3u8"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
              />
            </div>
            <Button
              variant="default"
              onClick={() => {
                /* trigger re-render only */ setVideoUrl((u) => u.trim())
              }}
            >
              Load
            </Button>
            <Button variant="secondary" onClick={addText}>
              Add Text
            </Button>
          </div>
          <div className="mb-4">
            <Button variant="secondary" onClick={addImage}>
              Add Logo
            </Button>
          </div>

          <div className="relative">
            <div ref={containerRef} className="relative">
              <VideoPlayer src={videoUrl} autoPlay className="mb-2" />
              {/* Overlay Layer */}
              <div className="pointer-events-none absolute inset-0">
                {containerRef.current &&
                  items.map((item) => {
                    const { width, height } = containerRef.current.getBoundingClientRect()
                    const px = item.x * width
                    const py = item.y * height
                    const pw = item.w * width
                    const ph = item.h * height
                    return (
                      <Rnd
                        key={item.id}
                        default={{ x: px, y: py, width: pw, height: ph }}
                        position={{ x: px, y: py }}
                        size={{ width: pw, height: ph }}
                        onDragStop={(_, d) => onDragResize(item.id, d.x, d.y, pw, ph)}
                        onResizeStop={(_, __, ref, ___, pos) =>
                          onDragResize(item.id, pos.x, pos.y, ref.offsetWidth, ref.offsetHeight)
                        }
                        enableUserSelectHack={false}
                        bounds="parent"
                        style={{ zIndex: item.zIndex || 1, pointerEvents: "auto" }}
                        className={cn(
                          "border border-border rounded-md overflow-hidden",
                          selectedId === item.id ? "ring-2 ring-primary" : "ring-0",
                        )}
                        onMouseDown={() => setSelectedId(item.id)}
                      >
                        <div
                          className="w-full h-full"
                          style={{ opacity: item.opacity ?? 1, background: "transparent" }}
                        >
                          {item.type === "text" ? (
                            <div
                              className="w-full h-full flex items-center justify-center p-2 text-center"
                              style={{ color: item.color || "#fff", textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}
                            >
                              <span className="text-balance">{item.content}</span>
                            </div>
                          ) : (
                            <img
                              src={item.content || "/placeholder.svg"}
                              alt="Overlay logo"
                              crossOrigin="anonymous"
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                      </Rnd>
                    )
                  })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-pretty">Overlay Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <Label htmlFor="presetName">Preset Name</Label>
            <Input id="presetName" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          {selectedItem && (
            <div className="space-y-3">
              <div className="text-sm font-medium">Selected Item</div>
              <div className="grid grid-cols-1 gap-2">
                <div className="text-xs text-muted-foreground">Type: {selectedItem.type}</div>
                <div>
                  <Label htmlFor="content">{selectedItem.type === "text" ? "Text" : "Image URL"}</Label>
                  {selectedItem.type === "text" ? (
                    <Textarea
                      id="content"
                      value={selectedItem.content}
                      onChange={(e) => updateItem(selectedItem.id, { content: e.target.value })}
                    />
                  ) : (
                    <Input
                      id="content"
                      value={selectedItem.content}
                      onChange={(e) => updateItem(selectedItem.id, { content: e.target.value })}
                    />
                  )}
                </div>

                {selectedItem.type === "text" && (
                  <div>
                    <Label htmlFor="color">Text Color</Label>
                    <Input
                      id="color"
                      type="color"
                      value={selectedItem.color ?? "#ffffff"}
                      onChange={(e) => updateItem(selectedItem.id, { color: e.target.value })}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="opacity">Opacity</Label>
                  <Input
                    id="opacity"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={selectedItem.opacity ?? 1}
                    onChange={(e) => updateItem(selectedItem.id, { opacity: Number.parseFloat(e.target.value) })}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="destructive" onClick={() => removeItem(selectedItem.id)}>
                    Remove
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="text-sm font-medium">Presets</div>
            <Select
              onValueChange={(v) => {
                const p = presetList.find((pr) => pr._id === v)
                if (p) loadPreset(p)
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Load a preset..." />
              </SelectTrigger>
              <SelectContent>
                {presetList.map((p) => (
                  <SelectItem key={p._id} value={p._id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex items-center gap-2">
              <Button onClick={() => savePreset(false)}>Save</Button>
              <Button variant="secondary" onClick={() => savePreset(true)}>
                Save As New
              </Button>
            </div>

            {presetList.length ? (
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground">Manage</div>
                <div className="grid grid-cols-1 gap-2">
                  {presetList.map((p) => (
                    <div
                      key={p._id}
                      className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                    >
                      <div className="text-sm">{p.name}</div>
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" onClick={() => loadPreset(p)}>
                          Load
                        </Button>
                        <Button variant="destructive" onClick={() => deletePreset(p._id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
