"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Upload, Play, Pause, Palette, Monitor, Music } from "lucide-react"

interface ThemeSettings {
  backgroundType: "video" | "color" | "gradient"
  backgroundVideo?: string
  backgroundColor: string
  gradientColors: string[]
  music: {
    enabled: boolean
    volume: number
    track: string
    customTrack?: string
  }
  ui: {
    primaryColor: string
    cardOpacity: number
    textSize: "small" | "medium" | "large"
    animations: boolean
  }
}

interface ThemeCustomizerProps {
  settings: ThemeSettings
  onSettingsChange: (settings: ThemeSettings) => void
}

const predefinedTracks = [
  { id: "ambient-1", name: "أجواء هادئة 1", url: "/audio/ambient-1.mp3" },
  { id: "ambient-2", name: "أجواء هادئة 2", url: "/audio/ambient-2.mp3" },
  { id: "upbeat-1", name: "موسيقى حماسية 1", url: "/audio/upbeat-1.mp3" },
  { id: "upbeat-2", name: "موسيقى حماسية 2", url: "/audio/upbeat-2.mp3" },
  { id: "classical-1", name: "كلاسيكية 1", url: "/audio/classical-1.mp3" },
  { id: "electronic-1", name: "إلكترونية 1", url: "/audio/electronic-1.mp3" },
]

const predefinedVideos = [
  { id: "nature-1", name: "طبيعة 1", url: "/videos/nature-1.mp4" },
  { id: "abstract-1", name: "مجرد 1", url: "/videos/abstract-1.mp4" },
  { id: "space-1", name: "فضاء 1", url: "/videos/space-1.mp4" },
  { id: "fire-1", name: "نار 1", url: "/videos/fire-1.mp4" },
]

const colorPresets = [
  { name: "أزرق", colors: ["#3b82f6", "#1e40af"] },
  { name: "أخضر", colors: ["#10b981", "#047857"] },
  { name: "بنفسجي", colors: ["#8b5cf6", "#5b21b6"] },
  { name: "وردي", colors: ["#ec4899", "#be185d"] },
  { name: "برتقالي", colors: ["#f59e0b", "#d97706"] },
  { name: "أحمر", colors: ["#ef4444", "#dc2626"] },
]

export function ThemeCustomizer({ settings, onSettingsChange }: ThemeCustomizerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentAudio, setCurrentAudio] = useState<HTMLAudioElement | null>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)
  const audioInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  const handleVideoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // التحقق من نوع الملف
    if (!file.type.startsWith("video/")) {
      toast({
        title: "خطأ في الملف",
        description: "يرجى اختيار ملف فيديو صحيح",
        variant: "destructive",
      })
      return
    }

    // التحقق من حجم الملف (50MB كحد أقصى)
    if (file.size > 50 * 1024 * 1024) {
      toast({
        title: "الملف كبير جداً",
        description: "يرجى اختيار ملف أصغر من 50 ميجابايت",
        variant: "destructive",
      })
      return
    }

    try {
      const videoUrl = URL.createObjectURL(file)
      onSettingsChange({
        ...settings,
        backgroundType: "video",
        backgroundVideo: videoUrl,
      })

      toast({
        title: "تم رفع الفيديو",
        description: "تم تطبيق فيديو الخلفية بنجاح",
      })
    } catch (error) {
      toast({
        title: "خطأ في رفع الفيديو",
        description: "حدث خطأ أثناء معالجة الفيديو",
        variant: "destructive",
      })
    }
  }

  const handleAudioUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // التحقق من نوع الملف
    if (!file.type.startsWith("audio/")) {
      toast({
        title: "خطأ في الملف",
        description: "يرجى اختيار ملف صوتي صحيح",
        variant: "destructive",
      })
      return
    }

    // التحقق من حجم الملف (20MB كحد أقصى)
    if (file.size > 20 * 1024 * 1024) {
      toast({
        title: "الملف كبير جداً",
        description: "يرجى اختيار ملف أصغر من 20 ميجابايت",
        variant: "destructive",
      })
      return
    }

    try {
      const audioUrl = URL.createObjectURL(file)
      onSettingsChange({
        ...settings,
        music: {
          ...settings.music,
          customTrack: audioUrl,
          track: "custom",
        },
      })

      toast({
        title: "تم رفع الموسيقى",
        description: "تم إضافة الموسيقى المخصصة بنجاح",
      })
    } catch (error) {
      toast({
        title: "خطأ في رفع الموسيقى",
        description: "حدث خطأ أثناء معالجة الملف الصوتي",
        variant: "destructive",
      })
    }
  }

  const playPreview = (trackId: string) => {
    if (currentAudio) {
      currentAudio.pause()
      setCurrentAudio(null)
      setIsPlaying(false)
    }

    let audioSrc = ""
    if (trackId === "custom" && settings.music.customTrack) {
      audioSrc = settings.music.customTrack
    } else {
      const track = predefinedTracks.find((t) => t.id === trackId)
      if (track) {
        audioSrc = track.url
      }
    }

    if (audioSrc) {
      const audio = new Audio(audioSrc)
      audio.volume = settings.music.volume / 100
      audio
        .play()
        .then(() => {
          setCurrentAudio(audio)
          setIsPlaying(true)

          audio.onended = () => {
            setIsPlaying(false)
            setCurrentAudio(null)
          }
        })
        .catch(() => {
          // في حالة فشل التشغيل، عرض رسالة
          const trackName =
            trackId === "custom"
              ? "الموسيقى المخصصة"
              : predefinedTracks.find((t) => t.id === trackId)?.name || "المقطع المحدد"

          toast({
            title: "معاينة الصوت",
            description: `تشغيل: ${trackName}`,
          })
          setIsPlaying(false)
          setCurrentAudio(null)
        })
    }
  }

  const stopPreview = () => {
    if (currentAudio) {
      currentAudio.pause()
      setCurrentAudio(null)
      setIsPlaying(false)
    }
  }

  const selectPredefinedVideo = (videoUrl: string) => {
    onSettingsChange({
      ...settings,
      backgroundType: "video",
      backgroundVideo: videoUrl,
    })

    toast({
      title: "تم تطبيق الفيديو",
      description: "تم تطبيق فيديو الخلفية المحدد",
    })
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="w-5 h-5" />
          تخصيص المظهر والثيم
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="background" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="background" className="flex items-center gap-2">
              <Monitor className="w-4 h-4" />
              الخلفية
            </TabsTrigger>
            <TabsTrigger value="music" className="flex items-center gap-2">
              <Music className="w-4 h-4" />
              الموسيقى
            </TabsTrigger>
            <TabsTrigger value="ui" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              واجهة المستخدم
            </TabsTrigger>
          </TabsList>

          <TabsContent value="background" className="space-y-6">
            <div>
              <Label className="text-base font-medium">نوع الخلفية</Label>
              <Select
                value={settings.backgroundType}
                onValueChange={(value: "video" | "color" | "gradient") =>
                  onSettingsChange({ ...settings, backgroundType: value })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gradient">تدرج لوني</SelectItem>
                  <SelectItem value="color">لون واحد</SelectItem>
                  <SelectItem value="video">فيديو</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {settings.backgroundType === "video" && (
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-medium">فيديوهات جاهزة</Label>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    {predefinedVideos.map((video) => (
                      <Button
                        key={video.id}
                        variant={settings.backgroundVideo === video.url ? "default" : "outline"}
                        className="h-auto p-3 text-right"
                        onClick={() => selectPredefinedVideo(video.url)}
                      >
                        {video.name}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">رفع فيديو مخصص</Label>
                  <div className="mt-2">
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/*"
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                    <Button onClick={() => videoInputRef.current?.click()} variant="outline" className="w-full">
                      <Upload className="w-4 h-4 ml-2" />
                      اختيار فيديو (حد أقصى 50MB)
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {settings.backgroundType === "color" && (
              <div>
                <Label className="text-base font-medium">لون الخلفية</Label>
                <Input
                  type="color"
                  value={settings.backgroundColor}
                  onChange={(e) =>
                    onSettingsChange({
                      ...settings,
                      backgroundColor: e.target.value,
                    })
                  }
                  className="mt-2 h-12"
                />
              </div>
            )}

            {settings.backgroundType === "gradient" && (
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-medium">تدرجات جاهزة</Label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {colorPresets.map((preset) => (
                      <Button
                        key={preset.name}
                        variant="outline"
                        className="h-12 p-2 bg-transparent"
                        style={{
                          background: `linear-gradient(135deg, ${preset.colors[0]}, ${preset.colors[1]})`,
                          color: "white",
                        }}
                        onClick={() =>
                          onSettingsChange({
                            ...settings,
                            gradientColors: preset.colors,
                          })
                        }
                      >
                        {preset.name}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>اللون الأول</Label>
                    <Input
                      type="color"
                      value={settings.gradientColors[0]}
                      onChange={(e) =>
                        onSettingsChange({
                          ...settings,
                          gradientColors: [e.target.value, settings.gradientColors[1]],
                        })
                      }
                      className="mt-2 h-12"
                    />
                  </div>
                  <div>
                    <Label>اللون الثاني</Label>
                    <Input
                      type="color"
                      value={settings.gradientColors[1]}
                      onChange={(e) =>
                        onSettingsChange({
                          ...settings,
                          gradientColors: [settings.gradientColors[0], e.target.value],
                        })
                      }
                      className="mt-2 h-12"
                    />
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="music" className="space-y-6">
            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">تفعيل الموسيقى</Label>
              <Switch
                checked={settings.music.enabled}
                onCheckedChange={(enabled) =>
                  onSettingsChange({
                    ...settings,
                    music: { ...settings.music, enabled },
                  })
                }
              />
            </div>

            {settings.music.enabled && (
              <>
                <div>
                  <Label className="text-base font-medium">مستوى الصوت: {settings.music.volume}%</Label>
                  <Slider
                    value={[settings.music.volume]}
                    onValueChange={([volume]) =>
                      onSettingsChange({
                        ...settings,
                        music: { ...settings.music, volume },
                      })
                    }
                    max={100}
                    step={5}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label className="text-base font-medium">المقاطع الموسيقية</Label>
                  <div className="grid grid-cols-1 gap-3 mt-2">
                    {predefinedTracks.map((track) => (
                      <div
                        key={track.id}
                        className={`flex items-center justify-between p-3 border rounded-lg ${
                          settings.music.track === track.id ? "border-primary bg-primary/5" : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              onSettingsChange({
                                ...settings,
                                music: { ...settings.music, track: track.id },
                              })
                            }
                          >
                            اختيار
                          </Button>
                          <span className="font-medium">{track.name}</span>
                          {settings.music.track === track.id && <Badge variant="default">محدد</Badge>}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => playPreview(track.id)} disabled={isPlaying}>
                            <Play className="w-4 h-4" />
                          </Button>
                          {isPlaying && (
                            <Button size="sm" variant="ghost" onClick={stopPreview}>
                              <Pause className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">رفع موسيقى مخصصة</Label>
                  <div className="mt-2">
                    <input
                      ref={audioInputRef}
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioUpload}
                      className="hidden"
                    />
                    <Button onClick={() => audioInputRef.current?.click()} variant="outline" className="w-full">
                      <Upload className="w-4 h-4 ml-2" />
                      اختيار ملف صوتي (حد أقصى 20MB)
                    </Button>
                    {settings.music.track === "custom" && settings.music.customTrack && (
                      <div className="mt-2 space-y-2">
                        <Badge variant="secondary">تم رفع موسيقى مخصصة</Badge>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => playPreview("custom")} disabled={isPlaying}>
                            <Play className="w-4 h-4" />
                            تشغيل
                          </Button>
                          {isPlaying && (
                            <Button size="sm" variant="ghost" onClick={stopPreview}>
                              <Pause className="w-4 h-4" />
                              إيقاف
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="ui" className="space-y-6">
            <div>
              <Label className="text-base font-medium">اللون الأساسي</Label>
              <Input
                type="color"
                value={settings.ui.primaryColor}
                onChange={(e) =>
                  onSettingsChange({
                    ...settings,
                    ui: { ...settings.ui, primaryColor: e.target.value },
                  })
                }
                className="mt-2 h-12"
              />
            </div>

            <div>
              <Label className="text-base font-medium">شفافية البطاقات: {settings.ui.cardOpacity}%</Label>
              <Slider
                value={[settings.ui.cardOpacity]}
                onValueChange={([cardOpacity]) =>
                  onSettingsChange({
                    ...settings,
                    ui: { ...settings.ui, cardOpacity },
                  })
                }
                min={50}
                max={100}
                step={5}
                className="mt-2"
              />
            </div>

            <div>
              <Label className="text-base font-medium">حجم النص</Label>
              <Select
                value={settings.ui.textSize}
                onValueChange={(value: "small" | "medium" | "large") =>
                  onSettingsChange({
                    ...settings,
                    ui: { ...settings.ui, textSize: value },
                  })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">صغير</SelectItem>
                  <SelectItem value="medium">متوسط</SelectItem>
                  <SelectItem value="large">كبير</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <Label className="text-base font-medium">تفعيل الحركات</Label>
              <Switch
                checked={settings.ui.animations}
                onCheckedChange={(animations) =>
                  onSettingsChange({
                    ...settings,
                    ui: { ...settings.ui, animations },
                  })
                }
              />
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
