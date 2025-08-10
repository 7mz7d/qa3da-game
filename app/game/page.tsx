"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, Settings, Home, RefreshCw } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { ThemeToggle } from "@/components/theme-toggle"
import { QuestionDialog } from "@/components/question-dialog"
import { GameBottomBar } from "@/components/game-bottom-bar"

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

interface Team {
  id: string
  name: string
  avatar: string
  score: number
  powerUps: {
    callFriend: number
    doubleAnswer: number
    trap: number
  }
  color: string
  backgroundColor: string
  players: string[]
}

interface Category {
  id: string
  name: string
  version: string
  image: string
  color: string
  selected: boolean
}

interface QuestionPackage {
  id: string
  name: string
  categoryId: string
  questions: Question[]
  selectedColor?: string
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

const pointLevels = [200, 400, 600]

export default function GamePage() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [packages, setPackages] = useState<QuestionPackage[]>([])
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)
  const [showQuestionDialog, setShowQuestionDialog] = useState(false)
  const [gameStarted, setGameStarted] = useState(false)
  const [currentTurn, setCurrentTurn] = useState(0)
  const [isNarratorMode, setIsNarratorMode] = useState(isNarratorModeState())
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
    // تحميل بيانات اللعبة من localStorage
    const savedGameQuestions = localStorage.getItem("qa3da-game-questions")
    const savedSelectedCategories = localStorage.getItem("qa3da-selected-categories")
    const savedGameTeams = localStorage.getItem("qa3da-game-teams")
    const savedSelectedPackages = localStorage.getItem("qa3da-selected-packages")
    const savedThemeSettings = localStorage.getItem("qa3da-theme-settings")
    const narratorMode = localStorage.getItem("qa3da-narrator-mode")

    if (!savedSelectedCategories || !savedGameTeams || !savedGameQuestions) {
      toast({
        title: "لم يتم إعداد اللعبة",
        description: "يرجى العودة للصفحة الرئيسية لإعداد اللعبة",
        variant: "destructive",
      })
      router.push("/")
      return
    }

    if (savedGameQuestions) {
      const gameQuestions = JSON.parse(savedGameQuestions)
      const resetQuestions = gameQuestions.map((q: Question) => ({ ...q, used: false }))
      setQuestions(resetQuestions)
    }

    if (savedSelectedCategories) {
      setCategories(JSON.parse(savedSelectedCategories))
    }

    if (savedGameTeams) {
      const gameTeams = JSON.parse(savedGameTeams)
      const resetTeams = gameTeams.map((team: Team) => ({
        ...team,
        score: 0,
        powerUps: { callFriend: 2, doubleAnswer: 2, trap: 1 },
      }))
      setTeams(resetTeams)
    }

    if (savedSelectedPackages) {
      setPackages(JSON.parse(savedSelectedPackages))
    }

    if (savedThemeSettings) {
      setThemeSettings(JSON.parse(savedThemeSettings))
    }

    if (narratorMode === "true") {
      setIsNarratorMode(true)
    }

    setGameStarted(true)
  }, [router, toast])

  // حفظ حالة اللعبة عند التغيير
  useEffect(() => {
    if (gameStarted) {
      localStorage.setItem("qa3da-game-questions", JSON.stringify(questions))
      localStorage.setItem("qa3da-game-teams", JSON.stringify(teams))
    }
  }, [questions, teams, gameStarted])

  const getQuestionsForCategoryAndPoints = (categoryId: string, points: number) => {
    return questions.filter((q) => q.category === categoryId && q.points === points && !q.used)
  }

  // دالة للتحقق من وجود صورة حقيقية للفئة
  const categoryHasImage = (category: Category) => {
    return (
      category.image &&
      !category.image.includes("placeholder.svg") &&
      category.image.trim() !== "" &&
      category.image !== "/placeholder.svg"
    )
  }

  // دالة للحصول على لون الباقة المحدد
  const getPackageColor = (categoryId: string) => {
    const pkg = packages.find((p) => p.categoryId === categoryId)
    if (pkg?.selectedColor) {
      const colorMap: { [key: string]: string } = {
        "bg-red-500": "#ef4444",
        "bg-blue-500": "#3b82f6",
        "bg-green-500": "#22c55e",
        "bg-yellow-500": "#eab308",
        "bg-purple-500": "#a855f7",
        "bg-pink-500": "#ec4899",
        "bg-indigo-500": "#6366f1",
        "bg-orange-500": "#f97316",
        "bg-teal-500": "#14b8a6",
        "bg-cyan-500": "#06b6d4",
        "bg-lime-500": "#84cc16",
        "bg-emerald-500": "#10b981",
        "bg-violet-500": "#8b5cf6",
        "bg-fuchsia-500": "#d946ef",
        "bg-rose-500": "#f43f5e",
        "bg-sky-500": "#0ea5e9",
        "bg-amber-500": "#f59e0b",
        "bg-slate-500": "#64748b",
        "bg-gray-500": "#6b7280",
        "bg-zinc-500": "#71717a",
        "bg-neutral-500": "#737373",
        "bg-stone-500": "#78716c",
      }
      return colorMap[pkg.selectedColor] || themeSettings.ui.primaryColor
    }
    return themeSettings.ui.primaryColor
  }

  // دالة للحصول على لون الفئة من الكلاس
  const getCategoryColorValue = (colorClass: string) => {
    const colorMap: { [key: string]: string } = {
      "bg-red-500": "#ef4444",
      "bg-blue-500": "#3b82f6",
      "bg-green-500": "#22c55e",
      "bg-yellow-500": "#eab308",
      "bg-purple-500": "#a855f7",
      "bg-pink-500": "#ec4899",
      "bg-indigo-500": "#6366f1",
      "bg-orange-500": "#f97316",
      "bg-teal-500": "#14b8a6",
      "bg-cyan-500": "#06b6d4",
      "bg-lime-500": "#84cc16",
      "bg-emerald-500": "#10b981",
      "bg-violet-500": "#8b5cf6",
      "bg-fuchsia-500": "#d946ef",
      "bg-rose-500": "#f43f5e",
      "bg-sky-500": "#0ea5e9",
      "bg-amber-500": "#f59e0b",
      "bg-slate-500": "#64748b",
      "bg-gray-500": "#6b7280",
      "bg-zinc-500": "#71717a",
      "bg-neutral-500": "#737373",
      "bg-stone-500": "#78716c",
    }
    return colorMap[colorClass] || "#6b7280"
  }

  const handleQuestionClick = (categoryId: string, points: number) => {
    const availableQuestions = getQuestionsForCategoryAndPoints(categoryId, points)
    if (availableQuestions.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableQuestions.length)
      const question = availableQuestions[randomIndex]
      setSelectedQuestion(question)
      setShowQuestionDialog(true)
    } else {
      toast({
        title: "سؤال مستخدم",
        description: "هذا السؤال تم استخدامه مسبقاً",
        variant: "destructive",
      })
    }
  }

  const markQuestionAsUsed = () => {
    if (selectedQuestion) {
      setQuestions((prev) => prev.map((q) => (q.id === selectedQuestion.id ? { ...q, used: true } : q)))
      setShowQuestionDialog(false)
      setSelectedQuestion(null)
      setCurrentTurn((prev) => (prev + 1) % teams.length)
      setTimeout(() => checkGameEnd(), 500)
    }
  }

  const resetGame = () => {
    const savedGameQuestions = localStorage.getItem("qa3da-game-questions")
    if (savedGameQuestions) {
      const gameQuestions = JSON.parse(savedGameQuestions)
      const resetQuestions = gameQuestions.map((q: Question) => ({ ...q, used: false }))
      setQuestions(resetQuestions)
    }

    setTeams((prev) =>
      prev.map((team) => ({
        ...team,
        score: 0,
        powerUps: { callFriend: 2, doubleAnswer: 2, trap: 1 },
      })),
    )

    setCurrentTurn(0)
    toast({
      title: "تم إعادة تعيين اللعبة",
      description: "تم إعادة تعيين جميع النقاط والأسئلة",
    })
  }

  const awardPoints = (teamId: string) => {
    if (selectedQuestion) {
      const updatedTeams = teams.map((team) =>
        team.id === teamId ? { ...team, score: team.score + selectedQuestion.points } : team,
      )
      setTeams(updatedTeams)
      toast({
        title: "تم منح النقاط",
        description: `تم منح ${selectedQuestion.points} نقطة للفريق`,
      })
      markQuestionAsUsed()
    }
  }

  const checkGameEnd = () => {
    const allQuestionsUsed = questions.every((q) => q.used)
    if (allQuestionsUsed && questions.length > 0) {
      const sortedTeams = [...teams].sort((a, b) => b.score - a.score)
      const winner = sortedTeams[0]
      toast({
        title: "انتهت اللعبة! 🎉",
        description: `الفائز: ${winner.name} بـ ${winner.score} نقطة`,
      })
    }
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

  const getTextSizeClass = () => {
    switch (themeSettings.ui.textSize) {
      case "small":
        return "text-sm"
      case "large":
        return "text-lg"
      default:
        return "text-base"
    }
  }

  if (!gameStarted) {
    return (
      <div className="min-h-screen relative" style={getBackgroundStyle()}>
        {themeSettings.backgroundType === "video" && themeSettings.backgroundVideo && (
          <video autoPlay loop muted className="absolute inset-0 w-full h-full object-cover" style={{ zIndex: -1 }}>
            <source src={themeSettings.backgroundVideo} type="video/mp4" />
          </video>
        )}
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <div className="text-center text-foreground">
            <Brain className="w-16 h-16 mx-auto mb-4 text-primary animate-pulse" />
            <h1 className="text-2xl font-bold">جاري تحميل اللعبة...</h1>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative pb-32" style={getBackgroundStyle()} dir="rtl">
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
                <div className="flex items-center gap-3">
                  <img
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Image_fx-removebg-preview-ULTDKkNcRBrcldKCTk62SFt0Jh3NcU.png"
                    alt="قعدة - G3da Logo"
                    className="h-16 w-auto drop-shadow-lg"
                  />
                  <Badge variant="secondary" style={{ backgroundColor: `${themeSettings.ui.primaryColor}20` }}>
                    لعبة ثقافية تفاعلية
                  </Badge>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Button onClick={() => router.push("/")} variant="outline">
                  <Home className="w-4 h-4 ml-2" />
                  الصفحة الرئيسية
                </Button>
                <Button onClick={() => router.push("/admin")} variant="outline">
                  <Settings className="w-4 h-4 ml-2" />
                  لوحة الراوي
                </Button>
                <Button onClick={resetGame} variant="outline">
                  <RefreshCw className="w-4 h-4 ml-2" />
                  إعادة تعيين
                </Button>
              </div>
            </div>

            {/* Game Board - التصميم الجديد مع دعم الألوان للفئات بدون صور */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {categories.map((category) => {
                const hasImage = categoryHasImage(category)
                const categoryColor = getCategoryColorValue(category.color)
                const packageColor = getPackageColor(category.id)

                return (
                  <div key={category.id} className="flex flex-col items-center">
                    {/* بطاقة الفئة */}
                    <Card
                      className="w-72 h-96 overflow-hidden hover:shadow-2xl transition-all duration-300 mb-4 relative group"
                      style={{
                        backgroundColor: hasImage
                          ? `rgba(255, 255, 255, ${themeSettings.ui.cardOpacity / 100})`
                          : categoryColor,
                        backdropFilter: hasImage ? "blur(10px)" : "none",
                      }}
                    >
                      <CardContent className="p-0 h-full relative">
                        {/* الصورة أو الخلفية الملونة */}
                        {hasImage ? (
                          <div className="absolute inset-0 overflow-hidden">
                            <img
                              src={category.image || "/placeholder.svg"}
                              alt={category.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                              onLoad={() => {
                                console.log("Image loaded successfully for:", category.name)
                              }}
                              onError={(e) => {
                                console.error("Image failed to load for category:", category.name)
                                e.currentTarget.src = `/placeholder.svg?height=384&width=288&query=${encodeURIComponent(category.name)}`
                              }}
                            />
                            {/* طبقة تدرج للنص */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                          </div>
                        ) : (
                          /* خلفية ملونة بدلاً من الصورة */
                          <div
                            className="absolute inset-0"
                            style={{
                              background: `linear-gradient(135deg, ${categoryColor}, ${categoryColor}dd)`,
                            }}
                          >
                            {/* طبقة تدرج خفيفة للنص */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20"></div>
                          </div>
                        )}

                        {/* محتوى البطاقة */}
                        <div className="absolute inset-0 flex flex-col">
                          {/* الجزء العلوي - اسم الفئة والإصدار */}
                          <div className="p-4 text-white z-10">
                            <div className="flex items-center justify-between mb-2">
                              <Badge
                                variant="outline"
                                className="bg-white/20 text-white border-white/30 font-mono text-xs backdrop-blur-sm"
                              >
                                {category.version}
                              </Badge>
                              <div
                                className={`w-3 h-3 rounded-full border-2 border-white/50`}
                                style={{ backgroundColor: hasImage ? categoryColor : "white" }}
                              ></div>
                            </div>
                            <h3 className="font-bold text-xl text-white drop-shadow-lg">{category.name}</h3>
                          </div>

                          {/* الجزء السفلي - شبكة الأسئلة مع عرض النقاط */}
                          <div className="mt-auto p-4 z-10">
                            <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3">
                              <div className="space-y-3">
                                {pointLevels.map((points) => {
                                  const availableQuestions = getQuestionsForCategoryAndPoints(category.id, points)
                                  return (
                                    <div key={points} className="space-y-2">
                                      {/* عنوان مستوى النقاط */}
                                      <div className="text-center text-white text-sm font-medium">{points} نقطة</div>
                                      <div className="flex gap-2">
                                        {/* السؤال الأول */}
                                        <Button
                                          className={`flex-1 h-12 font-bold text-lg transition-all duration-300 ${
                                            themeSettings.ui.animations ? "hover:scale-105 hover:shadow-lg" : ""
                                          }`}
                                          style={{
                                            backgroundColor: availableQuestions.length > 0 ? packageColor : "#6b7280",
                                            color: "white",
                                            border:
                                              availableQuestions.length > 0
                                                ? "2px solid rgba(255,255,255,0.3)"
                                                : "2px solid rgba(255,255,255,0.1)",
                                          }}
                                          disabled={availableQuestions.length === 0}
                                          onClick={() => handleQuestionClick(category.id, points)}
                                        >
                                          {availableQuestions.length > 0 ? points : "×"}
                                        </Button>

                                        {/* السؤال الثاني */}
                                        <Button
                                          className={`flex-1 h-12 font-bold text-lg transition-all duration-300 ${
                                            themeSettings.ui.animations ? "hover:scale-105 hover:shadow-lg" : ""
                                          }`}
                                          style={{
                                            backgroundColor: availableQuestions.length > 1 ? packageColor : "#6b7280",
                                            color: "white",
                                            border:
                                              availableQuestions.length > 1
                                                ? "2px solid rgba(255,255,255,0.3)"
                                                : "2px solid rgba(255,255,255,0.1)",
                                          }}
                                          disabled={availableQuestions.length <= 1}
                                          onClick={() => handleQuestionClick(category.id, points)}
                                        >
                                          {availableQuestions.length > 1 ? points : "×"}
                                        </Button>
                                      </div>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* تأثير الهوفر */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-primary/20 to-transparent pointer-events-none"></div>
                      </CardContent>
                    </Card>
                  </div>
                )
              })}
            </div>

            {/* اسم المطور */}
            <div className="fixed bottom-4 left-4 z-20">
              <Badge
                variant="outline"
                className="bg-black/20 backdrop-blur-sm text-white border-white/30 text-xs px-3 py-1 bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse font-bold"
              >
                تطوير: KunAii-1800 @7mz7d
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* شريط النقاط السفلي */}
      <GameBottomBar
        teams={teams}
        currentTurn={currentTurn}
        onTeamsChange={setTeams}
        onCurrentTurnChange={setCurrentTurn}
        isNarratorMode={isNarratorMode}
      />

      {/* Question Dialog */}
      <QuestionDialog
        question={selectedQuestion}
        teams={teams}
        isOpen={showQuestionDialog}
        onClose={() => {
          setShowQuestionDialog(false)
          setSelectedQuestion(null)
        }}
        onAwardPoints={awardPoints}
        onMarkAsUsed={markQuestionAsUsed}
        isNarratorMode={isNarratorMode}
      />
    </div>
  )

  function isNarratorModeState(): boolean {
    if (typeof window !== "undefined") {
      const narratorMode = localStorage.getItem("qa3da-narrator-mode")
      return narratorMode === "true"
    }
    return false
  }
}
