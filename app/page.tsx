"use client"

import { useState } from "react"
import { OverlayEditor } from "@/components/overlay-editor"
import { Button } from "@/components/ui/button"

export default function Page() {
  const [showEditor, setShowEditor] = useState(true)

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-pretty">Livestream + Overlays</h1>
          <div className="flex items-center gap-2">
            <Button variant="default" onClick={() => setShowEditor((s) => !s)}>
              {showEditor ? "Hide Editor" : "Show Editor"}
            </Button>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <p className="text-sm text-muted-foreground mb-4">
          Provide an HLS (m3u8) URL converted from your RTSP stream. You can use services like RTSP.me or RTSP Stream to
          generate a temporary HLS link from an RTSP source. Then add logos or text as overlays, position/resize them,
          and save your overlay presets.
        </p>

        {showEditor && <OverlayEditor />}
      </section>

      <footer className="mt-10 border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted-foreground">
          © {new Date().getFullYear()} Livestream Overlay Demo
        </div>
      </footer>
    </main>
  )
}
