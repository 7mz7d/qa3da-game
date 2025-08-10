"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Home, Shield, Play } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { NarratorDashboard } from "@/components/narrator-dashboard"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { SaveSystem } from "@/components/save-system"

interface Category {
  id: string
  name: string
  version: string
  image: string
  color: string
  selected: boolean
}

interface Question {
  id: string
  text: string
  image?: string
  video?: string
  audio?: string
  answer: string
  points: number
  category: string
  used: boolean
  type: "direct" | "staged"
  stages?: any
}

interface QuestionPackage {
  id: string
  name: string
  categoryId: string
  questions: Question[]
  isComplete: boolean
}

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

export default function AdminPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [packages, setPackages] = useState<QuestionPackage[]>([])
  const [isNarratorMode, setIsNarratorMode] = useState(false)
  const [narratorPassword, setNarratorPassword] = useState("")
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>({
    backgroundType: "gradient",
    backgroundColor: "#1e293b",
    gradientColors: ["#667eea", "#764ba2"],
    music: {
      enabled: true,
      volume: 50,
      track: "ambient-1",
    },
    ui: {
      primaryColor: "#3b82f6",
      cardOpacity: 90,
      textSize: "medium",
      animations: true,
    },
  })

  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    loadGameData()
    const narratorMode = localStorage.getItem("qa3da-narrator-mode")
    if (narratorMode === "true") {
      setIsNarratorMode(true)
    }
  }, [])

  const loadGameData = () => {
    try {
      const savedCategories = localStorage.getItem("qa3da-all-categories")
      const savedPackages = localStorage.getItem("qa3da-packages")
      const savedThemeSettings = localStorage.getItem("qa3da-theme-settings")

      if (savedCategories) {
        setCategories(JSON.parse(savedCategories))
      }
      if (savedPackages) {
        setPackages(JSON.parse(savedPackages))
      }
      if (savedThemeSettings) {
        setThemeSettings(JSON.parse(savedThemeSettings))
      }
    } catch (error) {
      toast({
        title: "خطأ في تحميل البيانات",
        description: "فشل في تحميل البيانات المحفوظة",
        variant: "destructive",
      })
    }
  }

  const saveGameData = () => {
    try {
      localStorage.setItem("qa3da-all-categories", JSON.stringify(categories))
      localStorage.setItem("qa3da-packages", JSON.stringify(packages))
      localStorage.setItem("qa3da-theme-settings", JSON.stringify(themeSettings))

      const currentState = {
        categories,
        packages,
        themeSettings,
        timestamp: new Date().toISOString(),
        version: "1.0.0",
      }
      localStorage.setItem("qa3da-current-state", JSON.stringify(currentState))

      toast({
        title: "تم الحفظ بنجاح",
        description: "تم حفظ جميع البيانات والإعدادات",
      })
    } catch (error) {
      toast({
        title: "خطأ في الحفظ",
        description: "فشل في حفظ البيانات",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    localStorage.setItem("qa3da-all-categories", JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem("qa3da-packages", JSON.stringify(packages))
  }, [packages])

  useEffect(() => {
    localStorage.setItem("qa3da-theme-settings", JSON.stringify(themeSettings))
  }, [themeSettings])

  const exportData = () => {
    try {
      const exportData = {
        categories,
        packages,
        themeSettings,
        exportDate: new Date().toISOString(),
        version: "1.0.0",
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `qa3da-complete-export-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast({
        title: "تم التصدير بنجاح",
        description: "تم تصدير جميع البيانات والإعدادات",
      })
    } catch (error) {
      toast({
        title: "خطأ في التصدير",
        description: "فشل في تصدير البيانات",
        variant: "destructive",
      })
    }
  }

  const importData = async (file: File, mode: "merge" | "replace") => {
    try {
      const text = await file.text()
      const importedData = JSON.parse(text)

      if (mode === "replace") {
        setCategories(importedData.categories || [])
        setPackages(importedData.packages || [])
        if (importedData.themeSettings) {
          setThemeSettings(importedData.themeSettings)
        }
      } else {
        const existingCategoryIds = new Set(categories.map((cat) => cat.id))
        const newCategories = importedData.categories?.filter((cat: Category) => !existingCategoryIds.has(cat.id)) || []

        setCategories((prev) => [...prev, ...newCategories])
        setPackages((prev) => [...prev, ...(importedData.packages || [])])
      }

      toast({
        title: "تم الاستيراد بنجاح",
        description: `تم ${mode === "merge" ? "دمج" : "استبدال"} البيانات`,
      })
    } catch (error) {
      toast({
        title: "خطأ في الاستيراد",
        description: "فشل في استيراد البيانات",
        variant: "destructive",
      })
    }
  }

  const enableNarratorMode = () => {
    if (narratorPassword === "narrator2024") {
      setIsNarratorMode(true)
      localStorage.setItem("qa3da-narrator-mode", "true")
      toast({
        title: "تم تفعيل وضع الراوي",
        description: "مرحباً بك في وضع الراوي المتقدم",
      })
    } else {
      toast({
        title: "كلمة مرور خاطئة",
        description: "يرجى إدخال كلمة المرور الصحيحة",
        variant: "destructive",
      })
    }
  }

  const disableNarratorMode = () => {
    setIsNarratorMode(false)
    localStorage.removeItem("qa3da-narrator-mode")
    toast({
      title: "تم إلغاء وضع الراوي",
      description: "تم العودة للوضع العادي",
    })
  }

  // تطبيق الثيم المخصص
  const getBackgroundStyle = () => {
    if (themeSettings.backgroundType === "video" && themeSettings.backgroundVideo) {
      return {}
    } else if (themeSettings.backgroundType === "color") {
      return { backgroundColor: themeSettings.backgroundColor }
    } else if (themeSettings.backgroundType === "gradient") {
      return {
        background: `linear-gradient(135deg, ${themeSettings.gradientColors[0]}, ${themeSettings.gradientColors[1]})`,
      }
    }
    return {}
  }

  if (!isNarratorMode) {
    return (
      <div className="min-h-screen relative" style={getBackgroundStyle()}>
        {/* فيديو الخلفية */}
        {themeSettings.backgroundType === "video" && themeSettings.backgroundVideo && (
          <video autoPlay loop muted className="absolute inset-0 w-full h-full object-cover" style={{ zIndex: -1 }}>
            <source src={themeSettings.backgroundVideo} type="video/mp4" />
          </video>
        )}

        <div className="relative z-10 flex items-center justify-center min-h-screen p-6">
          <Card className="w-full max-w-md bg-background/90 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <div className="mb-6">
                <Shield className="w-16 h-16 mx-auto text-primary mb-4" />
                <h1 className="text-2xl font-bold mb-2">وضع الراوي المحمي</h1>
                <p className="text-muted-foreground">يرجى إدخال كلمة المرور للوصول لأدوات الراوي المتقدمة</p>
              </div>

              <div className="space-y-4">
                <input
                  type="password"
                  value={narratorPassword}
                  onChange={(e) => setNarratorPassword(e.target.value)}
                  placeholder="كلمة مرور الراوي"
                  className="w-full p-3 rounded-lg border bg-background"
                  onKeyPress={(e) => e.key === "Enter" && enableNarratorMode()}
                />

                <Button onClick={enableNarratorMode} className="w-full" size="lg">
                  دخول وضع الراوي
                </Button>

                <Button onClick={() => router.push("/")} variant="outline" className="w-full">
                  <Home className="w-4 h-4 ml-2" />
                  العودة للصفحة الرئيسية
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative" style={getBackgroundStyle()}>
      {/* فيديو الخلفية */}
      {themeSettings.backgroundType === "video" && themeSettings.backgroundVideo && (
        <video autoPlay loop muted className="absolute inset-0 w-full h-full object-cover" style={{ zIndex: -1 }}>
          <source src={themeSettings.backgroundVideo} type="video/mp4" />
        </video>
      )}

      <div className="relative z-10">
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <img
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Image_fx-removebg-preview-ULTDKkNcRBrcldKCTk62SFt0Jh3NcU.png"
                  alt="قعدة - G3da Logo"
                  className="h-20 w-auto drop-shadow-lg"
                />
                <div>
                  <h1 className="text-4xl font-bold">لوحة تحكم الراوي</h1>
                  <p className="text-muted-foreground">إدارة شاملة للعبة قعدة مع تخصيص كامل</p>
                </div>
              </div>

              <div className="flex gap-2">
                <ThemeToggle />
                <Button onClick={() => router.push("/game")} className="bg-green-600 hover:bg-green-700">
                  <Play className="w-4 h-4 ml-2" />
                  بدء اللعبة
                </Button>
                <Button onClick={() => router.push("/")} variant="outline">
                  <Home className="w-4 h-4 ml-2" />
                  الصفحة الرئيسية
                </Button>
                <Button onClick={disableNarratorMode} variant="destructive" size="sm">
                  <Shield className="w-4 h-4 ml-2" />
                  إنهاء وضع الراوي
                </Button>
              </div>
            </div>

            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-8">
                <TabsTrigger value="content" className="text-lg">
                  إدارة المحتوى
                </TabsTrigger>
                <TabsTrigger value="theme" className="text-lg">
                  تخصيص المظهر
                </TabsTrigger>
                <TabsTrigger value="system" className="text-lg">
                  نظام الحفظ
                </TabsTrigger>
              </TabsList>

              <TabsContent value="content" className="space-y-6">
                <NarratorDashboard
                  categories={categories}
                  packages={packages}
                  onCategoriesChange={setCategories}
                  onPackagesChange={setPackages}
                />
              </TabsContent>

              <TabsContent value="theme" className="space-y-6">
                <ThemeCustomizer settings={themeSettings} onSettingsChange={setThemeSettings} />
              </TabsContent>

              <TabsContent value="system" className="space-y-6">
                <SaveSystem
                  currentData={{
                    categories,
                    packages,
                    themeSettings,
                    timestamp: new Date().toISOString(),
                    version: "1.0.0",
                  }}
                  onSave={saveGameData}
                  onLoad={(data) => {
                    setCategories(data.categories || [])
                    setPackages(data.packages || [])
                    if (data.themeSettings) {
                      setThemeSettings(data.themeSettings)
                    }
                  }}
                  onExport={exportData}
                  onImport={importData}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
