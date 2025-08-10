"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"
import { Clock, CheckCircle, X, Volume2, VolumeX, Timer, Play, Pause, RotateCcw, Eye, EyeOff } from "lucide-react"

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
  stages?: {
    preparation: { duration: number; message: string }
    display: { duration: number; message: string }
    discussion: { duration: number; message: string }
  }
  narratorControlled?: boolean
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

interface QuestionDialogProps {
  question: Question | null
  teams: Team[]
  isOpen: boolean
  onClose: () => void
  onAwardPoints: (teamId: string) => void
  onMarkAsUsed: () => void
  isNarratorMode?: boolean
}

type StagedPhase = "preparation" | "controls" | "finished"

export function QuestionDialog({
  question,
  teams,
  isOpen,
  onClose,
  onAwardPoints,
  onMarkAsUsed,
  isNarratorMode = false,
}: QuestionDialogProps) {
  const [elapsedTime, setElapsedTime] = useState(0) // موقت يعد للأعلى
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const [currentPhase, setCurrentPhase] = useState<StagedPhase>("preparation")
  const [isMuted, setIsMuted] = useState(false)
  const [showAttachment, setShowAttachment] = useState(false)
  const [showQuestionText, setShowQuestionText] = useState(false)
  const [preparationTimeLeft, setPreparationTimeLeft] = useState(0)
  const [isPreparationActive, setIsPreparationActive] = useState(false)

  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const preparationTimerRef = useRef<NodeJS.Timeout | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (isOpen && question) {
      resetQuestion()
      if (question.type === "staged") {
        startPreparationPhase()
      } else {
        // للأسئلة المباشرة، ابدأ الموقت فوراً
        setIsTimerRunning(true)
        toast({
          title: "بدأ المؤقت تلقائياً",
          description: "تم بدء عد الوقت للسؤال المباشر",
        })
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
      if (preparationTimerRef.current) {
        clearInterval(preparationTimerRef.current)
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
      if (videoRef.current) {
        videoRef.current.pause()
      }
    }
  }, [isOpen, question])

  // موقت العد للأعلى
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => {
        setElapsedTime((prev) => prev + 1)
      }, 1000)
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [isTimerRunning])

  // موقت مرحلة الاستعداد
  useEffect(() => {
    if (isPreparationActive && preparationTimeLeft > 0) {
      preparationTimerRef.current = setInterval(() => {
        setPreparationTimeLeft((prev) => {
          if (prev <= 1) {
            setIsPreparationActive(false)
            setCurrentPhase("controls")
            toast({
              title: "انتهت مرحلة الاستعداد",
              description: "يمكنك الآن التحكم في عرض السؤال",
            })
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (preparationTimerRef.current) {
        clearInterval(preparationTimerRef.current)
      }
    }

    return () => {
      if (preparationTimerRef.current) {
        clearInterval(preparationTimerRef.current)
      }
    }
  }, [isPreparationActive, preparationTimeLeft])

  const resetQuestion = () => {
    setShowAnswer(false)
    setIsTimerRunning(false)
    setElapsedTime(0)
    setCurrentPhase("preparation")
    setShowAttachment(false)
    setShowQuestionText(false)
    setIsPreparationActive(false)
    setPreparationTimeLeft(0)

    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    if (preparationTimerRef.current) {
      clearInterval(preparationTimerRef.current)
    }
  }

  const startPreparationPhase = () => {
    if (question?.stages?.preparation.duration) {
      setPreparationTimeLeft(question.stages.preparation.duration)
      setIsPreparationActive(true)
      toast({
        title: "مرحلة الاستعداد",
        description: `${question.stages.preparation.duration} ثانية للاستعداد`,
      })
    } else {
      setCurrentPhase("controls")
    }
  }

  const startTimer = () => {
    setIsTimerRunning(true)
    toast({
      title: "بدأ المؤقت",
      description: "بدأ عد الوقت",
    })
  }

  const pauseTimer = () => {
    setIsTimerRunning(false)
    toast({
      title: "توقف المؤقت",
      description: "تم إيقاف عد الوقت مؤقتاً",
    })
  }

  const resetTimer = () => {
    setIsTimerRunning(false)
    setElapsedTime(0)
    toast({
      title: "تم إعادة تعيين المؤقت",
      description: "تم إعادة المؤقت إلى 00:00",
    })
  }

  const toggleAttachment = () => {
    setShowAttachment(!showAttachment)
    if (!showAttachment && !isTimerRunning) {
      startTimer()
    }
    toast({
      title: showAttachment ? "إخفاء الملحق" : "عرض الملحق",
      description: showAttachment ? "تم إخفاء الملحق" : "تم عرض الملحق",
    })
  }

  const toggleQuestionText = () => {
    setShowQuestionText(!showQuestionText)
    if (!showQuestionText && !isTimerRunning) {
      startTimer()
    }
    toast({
      title: showQuestionText ? "إخفاء السؤال" : "عرض السؤال",
      description: showQuestionText ? "تم إخفاء نص السؤال" : "تم عرض نص السؤال",
    })
  }

  const showAnswerHandler = () => {
    setShowAnswer(true)
    setCurrentPhase("finished")
    toast({
      title: "تم عرض الإجابة",
      description: "يمكنك الآن منح النقاط للفرق",
    })
  }

  const toggleAudio = () => {
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.play()
        setIsMuted(false)
      } else {
        audioRef.current.pause()
        setIsMuted(true)
      }
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  if (!question) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto p-0" dir="rtl">
        <div className="relative">
          {/* Header */}
          <DialogHeader className="p-6 pb-4 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <DialogTitle className="text-3xl font-bold">سؤال بـ {question.points} نقطة</DialogTitle>
                <Badge variant={question.type === "direct" ? "default" : "secondary"} className="text-lg px-3 py-1">
                  {question.type === "direct" ? "سؤال مباشر" : "سؤال مرحلي"}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>
          </DialogHeader>

          {/* Sticky Timer - يتبع التمرير لجميع الأسئلة */}
          <div className="sticky top-0 z-10 p-4 bg-background/95 backdrop-blur-sm border-b text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <Clock className="w-6 h-6 text-primary" />
              <span className="text-4xl font-bold font-mono text-primary">{formatTime(elapsedTime)}</span>
              {question.type === "direct" && isTimerRunning && (
                <Badge
                  variant="outline"
                  className="text-sm px-2 py-1 bg-green-100 text-green-800 border-green-300 dark:bg-green-900 dark:text-green-200 dark:border-green-700"
                >
                  يعمل تلقائياً
                </Badge>
              )}
            </div>

            {/* مرحلة الاستعداد */}
            {question.type === "staged" && isPreparationActive && (
              <div className="text-lg text-center mb-3">
                <div className="text-yellow-600 dark:text-yellow-400 font-bold mb-1">
                  {question.stages?.preparation.message || "استعدوا للسؤال..."}
                </div>
                <div className="text-base">وقت الاستعداد المتبقي: {formatTime(preparationTimeLeft)}</div>
              </div>
            )}

            {/* أزرار التحكم في المؤقت للراوي - لجميع الأسئلة */}
            {isNarratorMode && (question.type === "direct" || currentPhase !== "preparation") && (
              <div className="flex items-center justify-center gap-2 mb-2">
                <Button
                  size="sm"
                  onClick={startTimer}
                  disabled={isTimerRunning}
                  className="bg-green-600 hover:bg-green-700 text-white border-2 border-green-600 hover:border-green-700 w-10 h-10 p-0 disabled:bg-gray-500 disabled:border-gray-500 disabled:text-gray-300 dark:disabled:bg-gray-600 dark:disabled:border-gray-600"
                  title="تشغيل المؤقت"
                >
                  <Play className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={pauseTimer}
                  disabled={!isTimerRunning}
                  className="bg-orange-500 hover:bg-orange-600 text-white border-2 border-orange-500 hover:border-orange-600 w-10 h-10 p-0 disabled:bg-gray-500 disabled:border-gray-500 disabled:text-gray-300 dark:disabled:bg-gray-600 dark:disabled:border-gray-600"
                  title="إيقاف مؤقت"
                >
                  <Pause className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  onClick={resetTimer}
                  className="bg-blue-600 hover:bg-blue-700 text-white border-2 border-blue-600 hover:border-blue-700 w-10 h-10 p-0 dark:bg-blue-500 dark:hover:bg-blue-600 dark:border-blue-500 dark:hover:border-blue-600"
                  title="إعادة تعيين"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Content Area */}
          <div className="p-8">
            <div className="max-w-4xl mx-auto space-y-8">
              {/* للأسئلة المباشرة - عرض المحتوى مباشرة */}
              {question.type === "direct" && (
                <>
                  <Card className="p-8">
                    <CardContent className="p-0">
                      <h2 className="text-4xl font-bold mb-6 leading-relaxed text-center">{question.text}</h2>
                    </CardContent>
                  </Card>

                  {/* الوسائط للأسئلة المباشرة */}
                  {(question.image || question.video || question.audio) && (
                    <Card className="p-6">
                      <CardContent className="p-0 space-y-4">
                        {question.image && (
                          <img
                            src={question.image || "/placeholder.svg"}
                            alt="صورة السؤال"
                            className="w-full max-h-96 object-contain rounded border mx-auto"
                          />
                        )}

                        {question.video && (
                          <video
                            ref={videoRef}
                            src={question.video}
                            controls
                            className="w-full max-h-96 rounded border mx-auto"
                          />
                        )}

                        {question.audio && (
                          <div className="flex items-center justify-center gap-3">
                            <audio ref={audioRef} src={question.audio} />
                            <Button variant="outline" size="lg" onClick={toggleAudio}>
                              {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                              {isMuted ? "تشغيل الصوت" : "إيقاف الصوت"}
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </>
              )}

              {/* للأسئلة المرحلية - أزرار التحكم */}
              {question.type === "staged" && currentPhase === "controls" && isNarratorMode && (
                <div className="space-y-6">
                  <h3 className="text-2xl font-bold text-center">اختر ما تريد عرضه:</h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* خيار عرض الملحق */}
                    {(question.image || question.video || question.audio) && (
                      <Card className="p-4 hover:shadow-lg transition-all cursor-pointer">
                        <CardContent className="p-0 text-center">
                          <Button
                            onClick={toggleAttachment}
                            variant={showAttachment ? "destructive" : "default"}
                            size="lg"
                            className="w-full mb-3"
                          >
                            {showAttachment ? <EyeOff className="w-5 h-5 ml-2" /> : <Eye className="w-5 h-5 ml-2" />}
                            {showAttachment ? "إخفاء الملحق" : "عرض الملحق"}
                          </Button>
                          <p className="text-sm text-muted-foreground">
                            {question.image && "صورة"}
                            {question.video && "فيديو"}
                            {question.audio && "ملف صوتي"}
                          </p>
                        </CardContent>
                      </Card>
                    )}

                    {/* خيار عرض السؤال */}
                    <Card className="p-4 hover:shadow-lg transition-all cursor-pointer">
                      <CardContent className="p-0 text-center">
                        <Button
                          onClick={toggleQuestionText}
                          variant={showQuestionText ? "destructive" : "default"}
                          size="lg"
                          className="w-full mb-3"
                        >
                          {showQuestionText ? <EyeOff className="w-5 h-5 ml-2" /> : <Eye className="w-5 h-5 ml-2" />}
                          {showQuestionText ? "إخفاء السؤال" : "عرض السؤال"}
                        </Button>
                        <p className="text-sm text-muted-foreground">نص السؤال المرحلي</p>
                      </CardContent>
                    </Card>

                    {/* خيار إظهار الإجابة */}
                    <Card className="p-4 hover:shadow-lg transition-all cursor-pointer">
                      <CardContent className="p-0 text-center">
                        <Button
                          onClick={showAnswerHandler}
                          variant="secondary"
                          size="lg"
                          className="w-full mb-3 bg-green-600 hover:bg-green-700 text-white"
                          disabled={showAnswer}
                        >
                          <CheckCircle className="w-5 h-5 ml-2" />
                          {showAnswer ? "تم عرض الإجابة" : "إظهار الإجابة"}
                        </Button>
                        <p className="text-sm text-muted-foreground">عرض الإجابة ومنح النقاط</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* عرض الملحق للسؤال المرحلي */}
              {question.type === "staged" && showAttachment && (question.image || question.video || question.audio) && (
                <Card className="p-6 border-blue-500">
                  <CardContent className="p-0 space-y-4">
                    <h3 className="text-xl font-bold text-center text-blue-600">الملحق</h3>

                    {question.image && (
                      <img
                        src={question.image || "/placeholder.svg"}
                        alt="صورة السؤال"
                        className="w-full max-h-96 object-contain rounded border mx-auto"
                      />
                    )}

                    {question.video && (
                      <video
                        ref={videoRef}
                        src={question.video}
                        controls
                        className="w-full max-h-96 rounded border mx-auto"
                      />
                    )}

                    {question.audio && (
                      <div className="flex items-center justify-center gap-3">
                        <audio ref={audioRef} src={question.audio} />
                        <Button variant="outline" size="lg" onClick={toggleAudio}>
                          {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                          {isMuted ? "تشغيل الصوت" : "إيقاف الصوت"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* عرض نص السؤال المرحلي */}
              {question.type === "staged" && showQuestionText && (
                <Card className="p-8 border-purple-500">
                  <CardContent className="p-0">
                    <h3 className="text-xl font-bold text-center text-purple-600 mb-4">السؤال</h3>
                    <h2 className="text-4xl font-bold leading-relaxed text-center">{question.text}</h2>
                  </CardContent>
                </Card>
              )}

              {/* الإجابة */}
              {showAnswer && (
                <>
                  <Card className="border-green-500 bg-green-50 dark:bg-green-950 p-8">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-center gap-3 mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                        <h3 className="text-2xl font-bold text-green-800 dark:text-green-200">الإجابة الصحيحة:</h3>
                      </div>
                      <p className="text-2xl font-bold text-green-700 dark:text-green-300 text-center">
                        {question.answer}
                      </p>
                    </CardContent>
                  </Card>

                  {/* منح النقاط للفرق */}
                  <div className="space-y-4">
                    <h3 className="text-2xl font-bold text-center">منح النقاط للفريق:</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {teams.map((team) => (
                        <Card
                          key={team.id}
                          className="cursor-pointer hover:shadow-lg transition-all border-4 p-4"
                          style={{
                            borderColor: team.backgroundColor,
                            backgroundColor: `${team.backgroundColor}20`,
                          }}
                          onClick={() => onAwardPoints(team.id)}
                        >
                          <CardContent className="p-0 text-center">
                            <div
                              className="w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center"
                              style={{ backgroundColor: team.backgroundColor }}
                            >
                              <Avatar className="w-14 h-14">
                                <AvatarImage src={team.avatar || "/placeholder.svg"} />
                                <AvatarFallback className="text-white text-lg font-bold">
                                  {team.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                            <h4 className="font-bold text-lg mb-2">{team.name}</h4>
                            <div className="text-sm text-muted-foreground mb-3">النقاط الحالية: {team.score}</div>
                            <Badge variant="outline" className="text-xl px-4 py-2 font-bold">
                              +{question.points}
                            </Badge>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* أزرار التحكم */}
              <div className="flex justify-center gap-4 pt-6">
                {!showAnswer && isNarratorMode && question.type === "direct" && (
                  <Button onClick={showAnswerHandler} size="lg" className="px-8 py-4 text-lg">
                    <CheckCircle className="w-5 h-5 ml-2" />
                    إظهار الإجابة
                  </Button>
                )}

                <Button variant="outline" onClick={onMarkAsUsed} size="lg" className="px-8 py-4 text-lg bg-transparent">
                  <Timer className="w-5 h-5 ml-2" />
                  تخطي السؤال
                </Button>

                <Button variant="destructive" onClick={onClose} size="lg" className="px-8 py-4 text-lg">
                  إغلاق
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
