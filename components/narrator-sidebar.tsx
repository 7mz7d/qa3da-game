"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Settings, Music, Flame, Wind, Save, Download, Upload, Palette, Moon, Sun } from "lucide-react"

interface AudioSettings {
  backgroundMusic: {
    enabled: boolean
    volume: number
    track: string
  }
  fireEffects: {
    enabled: boolean
    volume: number
  }
  ambientSounds: {
    enabled: boolean
    volume: number
    track: string
  }
}

interface NarratorSidebarProps {
  isOpen: boolean
  onToggle: () => void
  audioSettings: AudioSettings
  onAudioSettingsChange: (settings: AudioSettings) => void
  onSaveGame: () => void
  onExportData: () => void
  onImportData: (file: File) => void
}

const musicTracks = [
  { id: "campfire-guitar", name: "جيتار هادئ", duration: "3:45" },
  { id: "night-nature", name: "أصوات الطبيعة الليلية", duration: "5:20" },
  { id: "desert-wind", name: "رياح الصحراء", duration: "4:15" },
  { id: "tribal-drums", name: "طبول قبلية", duration: "2:50" },
  { id: "peaceful-oud", name: "عود هادئ", duration: "4:30" },
]

const ambientTracks = [
  { id: "crackling-fire", name: "تكسير النار", duration: "∞" },
  { id: "night-insects", name: "حشرات ليلية", duration: "∞" },
  { id: "gentle-wind", name: "رياح خفيفة", duration: "∞" },
  { id: "distant-owls", name: "بوم بعيد", duration: "∞" },
]

export function NarratorSidebar({
  isOpen,
  onToggle,
  audioSettings,
  onAudioSettingsChange,
  onSaveGame,
  onExportData,
  onImportData,
}: NarratorSidebarProps) {
  const [previewTrack, setPreviewTrack] = useState<string | null>(null)

  const updateAudioSettings = (category: keyof AudioSettings, updates: any) => {
    onAudioSettingsChange({
      ...audioSettings,
      [category]: {
        ...audioSettings[category],
        ...updates,
      },
    })
  }

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      onImportData(file)
    }
  }

  const previewAudio = (trackId: string) => {
    if (previewTrack === trackId) {
      setPreviewTrack(null)
    } else {
      setPreviewTrack(trackId)
      // في التطبيق الحقيقي، سيتم تشغيل المعاينة هنا
      setTimeout(() => setPreviewTrack(null), 3000) // إيقاف المعاينة بعد 3 ثوان
    }
  }

  return (
    <>
      {/* Sidebar Toggle Button */}
      <Button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 bg-orange-600 hover:bg-orange-700 text-white shadow-lg"
        size="lg"
      >
        <Settings className="w-5 h-5" />
        {isOpen ? "إخفاء" : "لوحة الراوي"}
      </Button>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-80 bg-gradient-to-b from-orange-900/95 to-red-900/95 backdrop-blur-sm border-r border-orange-500/30 transform transition-transform duration-300 z-40 overflow-y-auto ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="text-center border-b border-orange-500/30 pb-4">
            <h2 className="text-2xl font-bold text-orange-100 mb-2">🔥 لوحة الراوي</h2>
            <p className="text-orange-300 text-sm">التحكم الكامل في اللعبة</p>
          </div>

          {/* Audio Controls */}
          <Card className="bg-orange-800/50 border-orange-500/30">
            <CardHeader>
              <CardTitle className="text-orange-100 flex items-center gap-2">
                <Music className="w-5 h-5" />
                إعدادات الصوت
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Background Music */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-orange-200">الموسيقى الخلفية</Label>
                  <Switch
                    checked={audioSettings.backgroundMusic.enabled}
                    onCheckedChange={(enabled) => updateAudioSettings("backgroundMusic", { enabled })}
                  />
                </div>

                {audioSettings.backgroundMusic.enabled && (
                  <>
                    <Select
                      value={audioSettings.backgroundMusic.track}
                      onValueChange={(track) => updateAudioSettings("backgroundMusic", { track })}
                    >
                      <SelectTrigger className="bg-orange-700/50 border-orange-500/50 text-orange-100">
                        <SelectValue placeholder="اختر المسار" />
                      </SelectTrigger>
                      <SelectContent>
                        {musicTracks.map((track) => (
                          <SelectItem key={track.id} value={track.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{track.name}</span>
                              <Badge variant="outline" className="ml-2">
                                {track.duration}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-orange-200 text-sm">مستوى الصوت</Label>
                        <span className="text-orange-300 text-sm">{audioSettings.backgroundMusic.volume}%</span>
                      </div>
                      <Slider
                        value={[audioSettings.backgroundMusic.volume]}
                        onValueChange={([volume]) => updateAudioSettings("backgroundMusic", { volume })}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => previewAudio(audioSettings.backgroundMusic.track)}
                      className="w-full bg-orange-700/30 border-orange-500/50 text-orange-200 hover:bg-orange-600/50"
                    >
                      {previewTrack === audioSettings.backgroundMusic.track ? "جاري التشغيل..." : "معاينة"}
                    </Button>
                  </>
                )}
              </div>

              {/* Fire Effects */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-orange-200 flex items-center gap-2">
                    <Flame className="w-4 h-4" />
                    مؤثرات النار
                  </Label>
                  <Switch
                    checked={audioSettings.fireEffects.enabled}
                    onCheckedChange={(enabled) => updateAudioSettings("fireEffects", { enabled })}
                  />
                </div>

                {audioSettings.fireEffects.enabled && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-orange-200 text-sm">مستوى الصوت</Label>
                      <span className="text-orange-300 text-sm">{audioSettings.fireEffects.volume}%</span>
                    </div>
                    <Slider
                      value={[audioSettings.fireEffects.volume]}
                      onValueChange={([volume]) => updateAudioSettings("fireEffects", { volume })}
                      max={100}
                      step={5}
                      className="w-full"
                    />
                  </div>
                )}
              </div>

              {/* Ambient Sounds */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-orange-200 flex items-center gap-2">
                    <Wind className="w-4 h-4" />
                    أصوات البيئة
                  </Label>
                  <Switch
                    checked={audioSettings.ambientSounds.enabled}
                    onCheckedChange={(enabled) => updateAudioSettings("ambientSounds", { enabled })}
                  />
                </div>

                {audioSettings.ambientSounds.enabled && (
                  <>
                    <Select
                      value={audioSettings.ambientSounds.track}
                      onValueChange={(track) => updateAudioSettings("ambientSounds", { track })}
                    >
                      <SelectTrigger className="bg-orange-700/50 border-orange-500/50 text-orange-100">
                        <SelectValue placeholder="اختر الصوت" />
                      </SelectTrigger>
                      <SelectContent>
                        {ambientTracks.map((track) => (
                          <SelectItem key={track.id} value={track.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{track.name}</span>
                              <Badge variant="outline" className="ml-2">
                                {track.duration}
                              </Badge>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-orange-200 text-sm">مستوى الصوت</Label>
                        <span className="text-orange-300 text-sm">{audioSettings.ambientSounds.volume}%</span>
                      </div>
                      <Slider
                        value={[audioSettings.ambientSounds.volume]}
                        onValueChange={([volume]) => updateAudioSettings("ambientSounds", { volume })}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Game Controls */}
          <Card className="bg-orange-800/50 border-orange-500/30">
            <CardHeader>
              <CardTitle className="text-orange-100 flex items-center gap-2">
                <Save className="w-5 h-5" />
                إدارة اللعبة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button onClick={onSaveGame} className="w-full bg-green-600 hover:bg-green-700 text-white" size="sm">
                <Save className="w-4 h-4 ml-2" />
                حفظ الحالة الحالية
              </Button>

              <Button onClick={onExportData} className="w-full bg-blue-600 hover:bg-blue-700 text-white" size="sm">
                <Download className="w-4 h-4 ml-2" />
                تصدير البيانات
              </Button>

              <div>
                <input type="file" accept=".json" onChange={handleFileImport} className="hidden" id="import-file" />
                <Button asChild className="w-full bg-purple-600 hover:bg-purple-700 text-white" size="sm">
                  <label htmlFor="import-file" className="cursor-pointer">
                    <Upload className="w-4 h-4 ml-2" />
                    استيراد البيانات
                  </label>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Theme Controls */}
          <Card className="bg-orange-800/50 border-orange-500/30">
            <CardHeader>
              <CardTitle className="text-orange-100 flex items-center gap-2">
                <Palette className="w-5 h-5" />
                إعدادات المظهر
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-orange-200">وضع النهار/الليل</Label>
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-orange-300" />
                  <Switch defaultChecked />
                  <Moon className="w-4 h-4 text-orange-300" />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-orange-200 text-sm">شدة النار</Label>
                <Slider defaultValue={[75]} max={100} step={5} className="w-full" />
              </div>

              <div className="space-y-2">
                <Label className="text-orange-200 text-sm">سرعة الحركة</Label>
                <Slider defaultValue={[50]} max={100} step={10} className="w-full" />
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="bg-orange-800/50 border-orange-500/30">
            <CardHeader>
              <CardTitle className="text-orange-100 text-sm">إحصائيات سريعة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between text-orange-200">
                <span>الفئات المتاحة:</span>
                <Badge variant="outline">12</Badge>
              </div>
              <div className="flex justify-between text-orange-200">
                <span>الباقات المكتملة:</span>
                <Badge variant="outline">8</Badge>
              </div>
              <div className="flex justify-between text-orange-200">
                <span>إجمالي الأسئلة:</span>
                <Badge variant="outline">48</Badge>
              </div>
              <div className="flex justify-between text-orange-200">
                <span>الأسئلة المستخدمة:</span>
                <Badge variant="outline">12</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Overlay */}
      {isOpen && <div className="fixed inset-0 bg-black/50 z-30" onClick={onToggle} />}
    </>
  )
}
