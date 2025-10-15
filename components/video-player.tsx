"use client"

import { useEffect, useRef, useState } from "react"
import Hls from "hls.js"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"

type VideoPlayerProps = {
  src?: string
  autoPlay?: boolean
  poster?: string
  className?: string
}

export function VideoPlayer({ src, autoPlay = false, poster, className }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const hlsRef = useRef<Hls | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.8)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return

    // Cleanup previous instance
    if (hlsRef.current) {
      hlsRef.current.destroy()
      hlsRef.current = null
    }

    const isHls = src.toLowerCase().includes(".m3u8")

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true })
      hlsRef.current = hls
      hls.loadSource(src)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (autoPlay) {
          video.play().catch(() => {})
        }
      })
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      // Safari
      video.src = src
      if (autoPlay) {
        video.play().catch(() => {})
      }
    } else {
      // fallback to native (e.g., MP4)
      video.src = src
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [src, autoPlay])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.volume = volume
  }, [volume])

  const handlePlayPause = async () => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      await video.play().catch(() => {})
      setIsPlaying(true)
    } else {
      video.pause()
      setIsPlaying(false)
    }
  }

  return (
    <div className={className}>
      <div className="relative w-full bg-black rounded-lg overflow-hidden border border-border">
        <video
          ref={videoRef}
          poster={poster}
          controls={false}
          preload="metadata"
          playsInline
          className="w-full h-auto block"
        />
        <div className="absolute inset-x-0 bottom-0 bg-black/50 backdrop-blur-sm p-3 flex items-center gap-3">
          <Button variant="secondary" onClick={handlePlayPause}>
            {isPlaying ? "Pause" : "Play"}
          </Button>
          <div className="flex items-center gap-2 w-40">
            <span className="text-xs text-white/80">Vol</span>
            <Slider min={0} max={1} step={0.05} defaultValue={[volume]} onValueChange={(v) => setVolume(v[0] ?? 0.8)} />
          </div>
          <div className="ml-auto text-xs text-white/80">{src ? "Live" : "No source"}</div>
        </div>
      </div>
    </div>
  )
}
