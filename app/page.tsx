"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Settings, Users, Play, Plus, Minus, AlertTriangle, Upload, User, Package, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/components/theme-toggle"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface Question {
  id: string
  text: string
  image?: string
  video?: string
  answer: string
  points: number
  category: string
  packageId: string
  used: boolean
}

interface QuestionPackage {
  id: string
  name: string
  categoryId: string
  questions: Question[]
  selectedColor?: string // إضافة لون الباقة
}

interface Team {
  id: string
  name: string
  avatar: string
  color: string
  backgroundColor: string
  players: string[]
  score: number
  powerUps: {
    callFriend: number
    doubleAnswer: number
    trap: number
  }
}

interface Category {
  id: string
  name: string
  image: string
  color: string
  selected: boolean
  selectedPackage?: string
  version?: string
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

const defaultCategories: Category[] = [
  {
    id: "1",
    name: "سيارات",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-red-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "2",
    name: "منتجات",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-blue-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "3",
    name: "طب عام",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-green-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "4",
    name: "طب أسنان",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-yellow-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "5",
    name: "صوت المشهور",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-purple-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "6",
    name: "عطور عربية",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-pink-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "7",
    name: "تاريخ",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-orange-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "8",
    name: "جغرافيا",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-teal-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "9",
    name: "رياضة",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-indigo-500",
    selected: false,
    version: "1.0",
  },
  {
    id: "10",
    name: "تكنولوجيا",
    image: "/placeholder.svg?height=120&width=120",
    color: "bg-cyan-500",
    selected: false,
    version: "1.0",
  },
]

const backgroundColors = [
  { value: "bg-red-500", label: "أحمر", color: "bg-red-500" },
  { value: "bg-blue-500", label: "أزرق", color: "bg-blue-500" },
  { value: "bg-green-500", label: "أخضر", color: "bg-green-500" },
  { value: "bg-yellow-500", label: "أصفر", color: "bg-yellow-500" },
  { value: "bg-purple-500", label: "بنفسجي", color: "bg-purple-500" },
  { value: "bg-pink-500", label: "وردي", color: "bg-pink-500" },
  { value: "bg-orange-500", label: "برتقالي", color: "bg-orange-500" },
  { value: "bg-teal-500", label: "تركوازي", color: "bg-teal-500" },
  { value: "bg-indigo-500", label: "نيلي", color: "bg-indigo-500" },
  { value: "bg-gray-500", label: "رمادي", color: "bg-gray-500" },
]

export default function HomePage() {
  const [teams, setTeams] = useState<Team[]>([
    {
      id: "1",
      name: "الفريق الأول",
      avatar: "/placeholder.svg?height=60&width=60",
      color: "text-white",
      backgroundColor: "bg-blue-500",
      players: [],
      score: 0,
      powerUps: { callFriend: 2, doubleAnswer: 2, trap: 1 },
    },
    {
      id: "2",
      name: "الفريق الثاني",
      avatar: "/placeholder.svg?height=60&width=60",
      color: "text-white",
      backgroundColor: "bg-red-500",
      players: [],
      score: 0,
      powerUps: { callFriend: 2, doubleAnswer: 2, trap: 1 },
    },
  ])
  const [categories, setCategories] = useState<Category[]>(defaultCategories)
  const [packages, setPackages] = useState<QuestionPackage[]>([])
  const [selectedCategoriesCount, setSelectedCategoriesCount] = useState(0)
  const [currentStep, setCurrentStep] = useState<"teams" | "categories">("teams")
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>({
    backgroundType: "gradient",
    backgroundColor: "#1e293b",
    gradientColors: ["#1e3a8a", "#1e40af"], // تدرج أزرق داكن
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
  const backgroundVideoRef = useRef<HTMLVideoElement>(null)
  const backgroundAudioRef = useRef<HTMLAudioElement>(null)
  const { toast } = useToast()
  const router = useRouter()

  useEffect(() => {
    // Load saved categories from localStorage
    const savedCategories = localStorage.getItem("qa3da-all-categories")
    if (savedCategories) {
      setCategories(JSON.parse(savedCategories))
    }

    // Load saved packages from localStorage
    const savedPackages = localStorage.getItem("qa3da-packages")
    if (savedPackages) {
      setPackages(JSON.parse(savedPackages))
    }

    // Load saved teams from localStorage
    const savedTeams = localStorage.getItem("qa3da-setup-teams")
    if (savedTeams) {
      const loadedTeams = JSON.parse(savedTeams)
      // Ensure each team has a players array
      const teamsWithPlayers = loadedTeams.map((team: Team) => ({
        ...team,
        players: team.players || [],
      }))
      setTeams(teamsWithPlayers)
    }

    // Load theme settings
    const savedThemeSettings = localStorage.getItem("qa3da-theme-settings")
    if (savedThemeSettings) {
      setThemeSettings(JSON.parse(savedThemeSettings))
    }
  }, [])

  useEffect(() => {
    const count = categories.filter((cat) => cat.selected).length
    setSelectedCategoriesCount(count)
  }, [categories])

  useEffect(() => {
    localStorage.setItem("qa3da-setup-teams", JSON.stringify(teams))
  }, [teams])

  // تطبيق الثيم والموسيقى
  useEffect(() => {
    // تطبيق فيديو الخلفية
    if (themeSettings.backgroundType === "video" && themeSettings.backgroundVideo) {
      if (backgroundVideoRef.current) {
        backgroundVideoRef.current.src = themeSettings.backgroundVideo
        backgroundVideoRef.current.load()
        backgroundVideoRef.current.muted = true // كتم الصوت لتجنب مشاكل التشغيل التلقائي
        backgroundVideoRef.current.play().catch((error) => {
          console.error("Failed to play background video:", error)
        })
      }
    } else if (backgroundVideoRef.current) {
      backgroundVideoRef.current.pause()
    }

    // تطبيق الموسيقى
    if (themeSettings.music.enabled && backgroundAudioRef.current) {
      const audioSrc =
        themeSettings.music.track === "custom" && themeSettings.music.customTrack
          ? themeSettings.music.customTrack
          : `/audio/${themeSettings.music.track}.mp3`

      backgroundAudioRef.current.src = audioSrc
      backgroundAudioRef.current.volume = themeSettings.music.volume / 100
      backgroundAudioRef.current.loop = true

      // محاولة تشغيل الموسيقى
      backgroundAudioRef.current.play().catch(() => {
        // في حالة فشل التشغيل التلقائي، سيتم تشغيلها عند أول تفاعل
        console.log("Auto-play prevented, music will start on user interaction")
      })
    } else if (backgroundAudioRef.current) {
      backgroundAudioRef.current.pause()
    }

    return () => {
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.pause()
      }
      if (backgroundVideoRef.current) {
        backgroundVideoRef.current.pause()
      }
    }
  }, [themeSettings])

  const addTeam = () => {
    if (teams.length >= 6) {
      toast({
        title: "الحد الأقصى للفرق",
        description: "لا يمكن إضافة أكثر من 6 فرق",
        variant: "destructive",
      })
      return
    }

    const newTeam: Team = {
      id: Date.now().toString(),
      name: `الفريق ${teams.length + 1}`,
      avatar: "/placeholder.svg?height=60&width=60",
      color: "text-white",
      backgroundColor: backgroundColors[teams.length % backgroundColors.length].value,
      players: [],
      score: 0,
      powerUps: { callFriend: 2, doubleAnswer: 2, trap: 1 },
    }
    setTeams([...teams, newTeam])
  }

  const removeTeam = (teamId: string) => {
    if (teams.length <= 2) {
      toast({
        title: "الحد الأدنى للفرق",
        description: "يجب أن يكون هناك فريقان على الأقل",
        variant: "destructive",
      })
      return
    }
    setTeams(teams.filter((team) => team.id !== teamId))
  }

  const updateTeam = (teamId: string, updates: Partial<Team>) => {
    setTeams(teams.map((team) => (team.id === teamId ? { ...team, ...updates } : team)))
  }

  const handleImageUpload = (teamId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        updateTeam(teamId, { avatar: result })
      }
      reader.readAsDataURL(file)
    }
  }

  const updateTeamPlayers = (teamId: string, playersText: string) => {
    const players = playersText.split("\n").filter((player) => player.trim() !== "")
    updateTeam(teamId, { players })
  }

  const toggleCategory = (categoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId)
    if (!category) return

    if (!category.selected && selectedCategoriesCount >= 10) {
      toast({
        title: "الحد الأقصى للفئات",
        description: "يمكنك اختيار 10 فئات كحد أقصى",
        variant: "destructive",
      })
      return
    }

    setCategories(categories.map((cat) => (cat.id === categoryId ? { ...cat, selected: !cat.selected } : cat)))
  }

  const selectPackageForCategory = (categoryId: string, packageId: string) => {
    setCategories(categories.map((cat) => (cat.id === categoryId ? { ...cat, selectedPackage: packageId } : cat)))
  }

  // دالة لاختيار لون الباقة
  const selectPackageColor = (packageId: string, color: string) => {
    setPackages(packages.map((pkg) => (pkg.id === packageId ? { ...pkg, selectedColor: color } : pkg)))

    toast({
      title: "تم تحديد لون الباقة",
      description: "تم حفظ لون الباقة بنجاح",
    })
  }

  const getCategoryPackages = (categoryId: string) => {
    return packages.filter((pkg) => pkg.categoryId === categoryId)
  }

  // الحصول على الألوان المتاحة من الفرق الحالية
  const getAvailableTeamColors = () => {
    return teams.map((team) => {
      const colorOption = backgroundColors.find((color) => color.value === team.backgroundColor)
      return colorOption || { value: team.backgroundColor, label: "لون مخصص", color: team.backgroundColor }
    })
  }

  const startGame = () => {
    if (selectedCategoriesCount === 0 || selectedCategoriesCount % 2 !== 0) {
      toast({
        title: "اختر عدد زوجي من الفئات",
        description: "يجب اختيار عدد زوجي من الفئات لبدء اللعبة",
        variant: "destructive",
      })
      return
    }

    const selectedCategories = categories.filter((cat) => cat.selected)

    // Check if all selected categories have packages selected
    const categoriesWithoutPackages = selectedCategories.filter((cat) => !cat.selectedPackage)
    if (categoriesWithoutPackages.length > 0) {
      toast({
        title: "اختر باقة لكل فئة",
        description: "يجب اختيار باقة أسئلة لكل فئة محددة",
        variant: "destructive",
      })
      return
    }

    // Check if all selected packages have colors selected
    const packagesWithoutColors = selectedCategories.filter((cat) => {
      const pkg = packages.find((p) => p.id === cat.selectedPackage)
      return pkg && !pkg.selectedColor
    })

    if (packagesWithoutColors.length > 0) {
      toast({
        title: "اختر لون لكل باقة",
        description: "يجب اختيار لون لكل باقة محددة",
        variant: "destructive",
      })
      return
    }

    // Get questions from selected packages
    const gameQuestions: Question[] = []
    selectedCategories.forEach((category) => {
      if (category.selectedPackage) {
        const selectedPackage = packages.find((pkg) => pkg.id === category.selectedPackage)
        if (selectedPackage) {
          const resetQuestions = selectedPackage.questions.map((q: Question) => ({ ...q, used: false }))
          gameQuestions.push(...resetQuestions)
        }
      }
    })

    if (gameQuestions.length === 0) {
      toast({
        title: "لا توجد أسئلة",
        description: "الباقات المحددة لا تحتوي على أسئلة",
        variant: "destructive",
      })
      return
    }

    // Save selected categories, teams, packages, and game questions to localStorage
    localStorage.setItem("qa3da-selected-categories", JSON.stringify(selectedCategories))
    localStorage.setItem("qa3da-game-teams", JSON.stringify(teams))
    localStorage.setItem("qa3da-game-questions", JSON.stringify(gameQuestions))
    localStorage.setItem(
      "qa3da-selected-packages",
      JSON.stringify(packages.filter((pkg) => selectedCategories.some((cat) => cat.selectedPackage === pkg.id))),
    )
    localStorage.setItem("qa3da-theme-settings", JSON.stringify(themeSettings))

    toast({
      title: "تم إعداد اللعبة",
      description: `تم اختيار ${gameQuestions.length} سؤال للعبة`,
    })

    // Navigate to game page
    router.push("/game")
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
    return { background: "linear-gradient(135deg, #1e3a8a, #1e40af)" } // تدرج أزرق داكن افتراضي
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 text-white relative"
      dir="rtl"
      style={getBackgroundStyle()}
    >
      {/* فيديو الخلفية */}
      {themeSettings.backgroundType === "video" && themeSettings.backgroundVideo && (
        <video
          ref={backgroundVideoRef}
          autoPlay
          loop
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ zIndex: -1 }}
        >
          <source src={themeSettings.backgroundVideo} type="video/mp4" />
        </video>
      )}

      {/* الموسيقى */}
      {themeSettings.music.enabled && <audio ref={backgroundAudioRef} />}

      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-10 opacity-50">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
          <div className="absolute top-3/4 right-1/4 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/2 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"></div>
        </div>
      </div>

      <div className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-between mb-8">
              <div></div>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Button
                  onClick={() => router.push("/admin")}
                  variant="outline"
                  size="lg"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  <Settings className="w-5 h-5" />
                  لوحة الراوي
                </Button>
              </div>
            </div>

            <div className="flex flex-col items-center mb-4">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Image_fx-removebg-preview-ULTDKkNcRBrcldKCTk62SFt0Jh3NcU.png"
                alt="قعدة - G3da Logo"
                className="h-40 w-auto mb-2 drop-shadow-2xl"
              />
            </div>
            <p className="text-3xl text-blue-200 mb-2">لعبة ثقافية جماعية تفاعلية</p>
            <p className="text-xl bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse font-bold">
              تطوير: KunAii-1800 @7mz7d
            </p>
          </div>

          {/* Step Navigation */}
          <div className="flex justify-center mb-8">
            <div className="flex bg-white/10 backdrop-blur-sm rounded-full p-2">
              <Button
                onClick={() => setCurrentStep("teams")}
                variant={currentStep === "teams" ? "default" : "ghost"}
                className={`rounded-full px-8 py-3 text-lg font-medium transition-all ${
                  currentStep === "teams" ? "bg-white text-blue-900 shadow-lg" : "text-white hover:bg-white/20"
                }`}
              >
                <Users className="w-5 h-5 ml-2" />
                إعداد الفرق ({teams.length})
              </Button>
              <Button
                onClick={() => setCurrentStep("categories")}
                variant={currentStep === "categories" ? "default" : "ghost"}
                className={`rounded-full px-8 py-3 text-lg font-medium transition-all ${
                  currentStep === "categories" ? "bg-white text-blue-900 shadow-lg" : "text-white hover:bg-white/20"
                }`}
              >
                <Package className="w-5 h-5 ml-2" />
                اختيار الفئات ({selectedCategoriesCount})
              </Button>
            </div>
          </div>

          {/* Teams Setup */}
          {currentStep === "teams" && (
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  إعداد الفرق المتنافسة
                </h2>
                <p className="text-xl text-blue-200">قم بإعداد الفرق وإضافة أسماء اللاعبين</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {teams.map((team, index) => (
                  <Card
                    key={team.id}
                    className="bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-300 group"
                  >
                    <CardContent className="p-6">
                      {/* Team Header */}
                      <div className="text-center mb-6">
                        <div
                          className={`${team.backgroundColor} p-6 rounded-2xl inline-block mb-4 group-hover:scale-105 transition-transform`}
                        >
                          <img
                            src={team.avatar || "/placeholder.svg"}
                            alt={`صورة ${team.name}`}
                            className="w-24 h-24 rounded-full mx-auto bg-white/20 p-2"
                          />
                        </div>
                        <div className="space-y-3">
                          <Input
                            value={team.name}
                            onChange={(e) => updateTeam(team.id, { name: e.target.value })}
                            placeholder={`اسم الفريق ${index + 1}`}
                            className="text-center text-lg font-bold bg-white/10 border-white/20 text-white placeholder:text-white/60"
                          />
                          <div>
                            <Input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(team.id, e)}
                              className="hidden"
                              id={`team-image-${team.id}`}
                            />
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                            >
                              <label htmlFor={`team-image-${team.id}`} className="cursor-pointer">
                                <Upload className="w-4 h-4 ml-2" />
                                تغيير الصورة
                              </label>
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Color Selection */}
                      <div className="mb-6">
                        <Label className="text-white font-medium mb-3 block">اختر لون الفريق:</Label>
                        <div className="grid grid-cols-5 gap-2">
                          {backgroundColors.map((colorOption) => (
                            <button
                              key={colorOption.value}
                              onClick={() => updateTeam(team.id, { backgroundColor: colorOption.value })}
                              className={`w-10 h-10 rounded-xl border-2 transition-all hover:scale-110 ${colorOption.color} ${
                                team.backgroundColor === colorOption.value
                                  ? "border-white scale-110 ring-2 ring-white/50"
                                  : "border-white/30"
                              }`}
                              title={colorOption.label}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Players */}
                      <div className="mb-6">
                        <Label className="text-white font-medium mb-3 block flex items-center gap-2">
                          <User className="w-4 h-4" />
                          أسماء اللاعبين (اختياري):
                        </Label>
                        <Textarea
                          value={(team.players || []).join("\n")}
                          onChange={(e) => updateTeamPlayers(team.id, e.target.value)}
                          placeholder="اكتب اسم كل لاعب في سطر منفصل..."
                          rows={4}
                          className="resize-none bg-white/10 border-white/20 text-white placeholder:text-white/60"
                        />
                        <p className="text-xs text-white/60 mt-2">{(team.players || []).length} لاعب</p>
                      </div>

                      {/* Remove Team Button */}
                      {teams.length > 2 && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => removeTeam(team.id)}
                          className="w-full bg-red-500/20 border-red-500/50 text-red-200 hover:bg-red-500/30"
                        >
                          <Minus className="w-4 h-4 ml-2" />
                          حذف الفريق
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ))}

                {/* Add Team Card */}
                {teams.length < 6 && (
                  <Card
                    className="bg-white/5 backdrop-blur-sm border-white/20 border-dashed hover:bg-white/10 transition-all duration-300 cursor-pointer group"
                    onClick={addTeam}
                  >
                    <CardContent className="p-6 h-full flex flex-col items-center justify-center text-center">
                      <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Plus className="w-12 h-12 text-white/60" />
                      </div>
                      <h3 className="text-xl font-bold text-white/80 mb-2">إضافة فريق جديد</h3>
                      <p className="text-white/60">انقر لإضافة فريق آخر</p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Next Step Button */}
              <div className="text-center">
                <Button
                  onClick={() => setCurrentStep("categories")}
                  size="lg"
                  className="px-12 py-4 text-xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 shadow-lg"
                >
                  التالي: اختيار الفئات
                  <Sparkles className="w-6 h-6 mr-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Categories Selection */}
          {currentStep === "categories" && (
            <div className="space-y-8">
              <div className="text-center">
                <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  اختيار الفئات والباقات
                </h2>
                <p className="text-xl text-blue-200">اختر عدد زوجي من الفئات وباقة أسئلة لكل فئة</p>
                <Badge variant="secondary" className="text-2xl px-6 py-2 mt-4 bg-white/20 text-white">
                  {selectedCategoriesCount}/10 فئات محددة
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {categories.map((category) => {
                  const categoryPackages = getCategoryPackages(category.id)
                  const selectedPackage = packages.find((pkg) => pkg.id === category.selectedPackage)
                  const availableColors = getAvailableTeamColors()

                  return (
                    <Card
                      key={category.id}
                      className={`cursor-pointer transition-all duration-300 bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 group overflow-hidden ${
                        category.selected ? "ring-2 ring-cyan-400 shadow-lg shadow-cyan-400/25" : ""
                      }`}
                    >
                      <CardContent className="p-0 h-full relative">
                        {/* Category Header مع صورة كاملة */}
                        <div
                          onClick={() => toggleCategory(category.id)}
                          className="relative h-48 overflow-hidden group-hover:scale-105 transition-transform cursor-pointer"
                        >
                          {/* الصورة الكاملة */}
                          <img
                            src={
                              category.image && category.image !== "/placeholder.svg?height=120&width=120"
                                ? category.image
                                : `/placeholder.svg?height=192&width=256&query=${encodeURIComponent(category.name)}`
                            }
                            alt={category.name}
                            className="w-full h-full object-cover"
                            onLoad={() => {
                              console.log("Category image loaded:", category.name)
                            }}
                            onError={(e) => {
                              console.error("Image failed to load for category:", category.name)
                              e.currentTarget.src = `/placeholder.svg?height=192&width=256&query=${encodeURIComponent(category.name)}`
                            }}
                          />

                          {/* طبقة التدرج */}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40"></div>

                          {/* المحتوى */}
                          <div className="absolute inset-0 flex flex-col justify-between p-4 text-white">
                            {/* الجزء العلوي */}
                            <div className="flex items-center justify-between">
                              <Badge
                                variant="outline"
                                className="bg-white/20 text-white border-white/30 font-mono text-xs backdrop-blur-sm"
                              >
                                {category.version || "1.0"}
                              </Badge>
                              {category.selected && (
                                <div className="w-8 h-8 bg-cyan-400 rounded-full flex items-center justify-center backdrop-blur-sm">
                                  <span className="text-white font-bold text-sm">✓</span>
                                </div>
                              )}
                            </div>

                            {/* الجزء السفلي */}
                            <div>
                              <h3 className="font-bold text-xl leading-tight mb-2 drop-shadow-lg">{category.name}</h3>
                              <Badge
                                variant="outline"
                                className="bg-white/20 text-white border-white/30 backdrop-blur-sm"
                              >
                                {categoryPackages.length} باقة
                              </Badge>
                            </div>
                          </div>

                          {/* مؤشر اللون */}
                          <div
                            className={`absolute top-2 left-2 w-4 h-4 rounded-full ${category.color} border-2 border-white/70`}
                          ></div>
                        </div>

                        {/* Package Selection */}
                        <div className="p-4 bg-black/20 backdrop-blur-sm space-y-3">
                          {category.selected && categoryPackages.length > 0 && (
                            <>
                              <div>
                                <Label className="text-white font-medium mb-2 block flex items-center gap-2">
                                  <Package className="w-4 h-4" />
                                  اختر الباقة:
                                </Label>
                                <Select
                                  value={category.selectedPackage || ""}
                                  onValueChange={(value) => selectPackageForCategory(category.id, value)}
                                >
                                  <SelectTrigger className="bg-white/10 border-white/20 text-white backdrop-blur-sm">
                                    <SelectValue placeholder="اختر باقة..." />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {categoryPackages.map((pkg) => (
                                      <SelectItem key={pkg.id} value={pkg.id}>
                                        {pkg.name} ({pkg.questions.length} سؤال)
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>

                              {/* اختيار لون الباقة */}
                              {category.selectedPackage && (
                                <div>
                                  <Label className="text-white font-medium mb-2 block">اختر لون الباقة:</Label>
                                  <div className="grid grid-cols-5 gap-2">
                                    {availableColors.map((colorOption) => (
                                      <button
                                        key={colorOption.value}
                                        onClick={() => selectPackageColor(category.selectedPackage!, colorOption.value)}
                                        className={`w-8 h-8 rounded-lg border-2 transition-all hover:scale-110 ${colorOption.color} ${
                                          selectedPackage?.selectedColor === colorOption.value
                                            ? "border-white scale-110 ring-2 ring-white/50"
                                            : "border-white/30"
                                        }`}
                                        title={colorOption.label}
                                      />
                                    ))}
                                  </div>
                                  {selectedPackage?.selectedColor && (
                                    <Badge
                                      variant="outline"
                                      className="mt-2 bg-white/20 text-white border-white/30 text-xs"
                                    >
                                      تم اختيار اللون
                                    </Badge>
                                  )}
                                </div>
                              )}
                            </>
                          )}

                          {category.selected && categoryPackages.length === 0 && (
                            <div className="text-center text-red-300">
                              <AlertTriangle className="w-5 h-5 mx-auto mb-2" />
                              <p className="text-sm">لا توجد باقات لهذه الفئة</p>
                            </div>
                          )}

                          {!category.selected && (
                            <div className="text-center text-white/60">
                              <p className="text-sm">انقر لاختيار هذه الفئة</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center gap-4">
                <Button
                  onClick={() => setCurrentStep("teams")}
                  variant="outline"
                  size="lg"
                  className="px-8 py-4 text-lg bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  السابق: إعداد الفرق
                </Button>
                <Button
                  onClick={startGame}
                  size="lg"
                  className="px-12 py-4 text-xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg"
                  disabled={selectedCategoriesCount === 0 || selectedCategoriesCount % 2 !== 0}
                >
                  <Play className="w-6 h-6 ml-2" />
                  ابدأ اللعب
                </Button>
              </div>

              {(selectedCategoriesCount === 0 || selectedCategoriesCount % 2 !== 0) && (
                <div className="text-center">
                  <p className="text-red-300 bg-red-500/20 px-6 py-3 rounded-lg inline-block">
                    يجب اختيار عدد زوجي من الفئات وباقة ولون لكل فئة لبدء اللعبة
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
