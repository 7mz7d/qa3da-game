"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Save, Download, Upload, History, Clock, Trash2, RefreshCw, CheckCircle, Copy, Database } from "lucide-react"

interface GameState {
  id: string
  name: string
  timestamp: string
  categories: any[]
  packages: any[]
  teams: any[]
  questions: any[]
  gameProgress: any
  themeSettings: any
  type: "manual" | "auto"
  size: string
}

interface AdvancedSaveSystemProps {
  currentData: any
  onLoad: (data: any) => void
}

export function AdvancedSaveSystem({ currentData, onLoad }: AdvancedSaveSystemProps) {
  const [savedStates, setSavedStates] = useState<GameState[]>([])
  const [selectedState, setSelectedState] = useState<GameState | null>(null)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showLoadDialog, setShowLoadDialog] = useState(false)
  const [showExportDialog, setShowExportDialog] = useState(false)
  const [saveName, setSaveName] = useState("")
  const [exportOptions, setExportOptions] = useState({
    includeCategories: true,
    includeQuestions: true,
    includeTeams: true,
    includeProgress: true,
    includeTheme: true,
  })
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true)
  const [autoSaveInterval, setAutoSaveInterval] = useState(5) // minutes
  const { toast } = useToast()

  useEffect(() => {
    loadSavedStates()

    // Auto-save setup
    if (autoSaveEnabled) {
      const interval = setInterval(
        () => {
          createAutoSave()
        },
        autoSaveInterval * 60 * 1000,
      )

      return () => clearInterval(interval)
    }
  }, [autoSaveEnabled, autoSaveInterval])

  const loadSavedStates = () => {
    try {
      const saved = localStorage.getItem("qa3da-saved-states")
      if (saved) {
        setSavedStates(JSON.parse(saved))
      }
    } catch (error) {
      console.error("Error loading saved states:", error)
      toast({
        title: "خطأ في تحميل الحفظات",
        description: "فشل في تحميل الحفظات المحفوظة",
        variant: "destructive",
      })
    }
  }

  const saveSavedStates = (states: GameState[]) => {
    try {
      localStorage.setItem("qa3da-saved-states", JSON.stringify(states))
      setSavedStates(states)
    } catch (error) {
      console.error("Error saving states:", error)
      toast({
        title: "خطأ في الحفظ",
        description: "فشل في حفظ البيانات",
        variant: "destructive",
      })
    }
  }

  const createManualSave = () => {
    if (!saveName.trim()) {
      toast({
        title: "اسم الحفظة مطلوب",
        description: "يرجى إدخال اسم للحفظة",
        variant: "destructive",
      })
      return
    }

    const newState: GameState = {
      id: Date.now().toString(),
      name: saveName.trim(),
      timestamp: new Date().toISOString(),
      categories: currentData.categories || [],
      packages: currentData.packages || [],
      teams: currentData.teams || [],
      questions: currentData.questions || [],
      gameProgress: currentData.gameProgress || {},
      themeSettings: currentData.themeSettings || {},
      type: "manual",
      size: calculateSize(currentData),
    }

    const updatedStates = [newState, ...savedStates].slice(0, 50) // Keep only 50 saves
    saveSavedStates(updatedStates)

    setSaveName("")
    setShowSaveDialog(false)

    toast({
      title: "تم الحفظ بنجاح",
      description: `تم حفظ "${newState.name}" بنجاح`,
    })
  }

  const createAutoSave = () => {
    const newState: GameState = {
      id: `auto-${Date.now()}`,
      name: `حفظ تلقائي - ${formatDate(new Date().toISOString())}`,
      timestamp: new Date().toISOString(),
      categories: currentData.categories || [],
      packages: currentData.packages || [],
      teams: currentData.teams || [],
      questions: currentData.questions || [],
      gameProgress: currentData.gameProgress || {},
      themeSettings: currentData.themeSettings || {},
      type: "auto",
      size: calculateSize(currentData),
    }

    // Keep only last 10 auto saves
    const manualSaves = savedStates.filter((state) => state.type === "manual")
    const autoSaves = savedStates.filter((state) => state.type === "auto").slice(0, 9)
    const updatedStates = [...manualSaves, newState, ...autoSaves]

    saveSavedStates(updatedStates)
  }

  const loadState = (stateId: string) => {
    const state = savedStates.find((s) => s.id === stateId)
    if (!state) return

    try {
      onLoad({
        categories: state.categories,
        packages: state.packages,
        teams: state.teams,
        questions: state.questions,
        gameProgress: state.gameProgress,
        themeSettings: state.themeSettings,
      })

      setShowLoadDialog(false)
      toast({
        title: "تم تحميل الحفظة",
        description: `تم تحميل "${state.name}" بنجاح`,
      })
    } catch (error) {
      toast({
        title: "خطأ في التحميل",
        description: "فشل في تحميل الحفظة",
        variant: "destructive",
      })
    }
  }

  const deleteState = (stateId: string) => {
    const state = savedStates.find((s) => s.id === stateId)
    const updatedStates = savedStates.filter((s) => s.id !== stateId)
    saveSavedStates(updatedStates)

    toast({
      title: "تم حذف الحفظة",
      description: `تم حذف "${state?.name}" بنجاح`,
    })
  }

  const duplicateState = (stateId: string) => {
    const state = savedStates.find((s) => s.id === stateId)
    if (!state) return

    const duplicatedState: GameState = {
      ...state,
      id: Date.now().toString(),
      name: `${state.name} - نسخة`,
      timestamp: new Date().toISOString(),
      type: "manual",
    }

    const updatedStates = [duplicatedState, ...savedStates]
    saveSavedStates(updatedStates)

    toast({
      title: "تم نسخ الحفظة",
      description: `تم إنشاء نسخة من "${state.name}"`,
    })
  }

  const exportState = (stateId: string) => {
    const state = savedStates.find((s) => s.id === stateId)
    if (!state) return

    const exportData: any = {
      exportInfo: {
        name: state.name,
        exportDate: new Date().toISOString(),
        version: "2.0.0",
        gameVersion: "qa3da-v1.0",
      },
    }

    if (exportOptions.includeCategories) exportData.categories = state.categories
    if (exportOptions.includeQuestions) exportData.packages = state.packages
    if (exportOptions.includeTeams) exportData.teams = state.teams
    if (exportOptions.includeProgress) exportData.gameProgress = state.gameProgress
    if (exportOptions.includeTheme) exportData.themeSettings = state.themeSettings

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `qa3da-${state.name.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, "_")}-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    setShowExportDialog(false)
    toast({
      title: "تم التصدير",
      description: `تم تصدير "${state.name}" بنجاح`,
    })
  }

  const importStates = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const importedData = JSON.parse(text)

      if (importedData.exportInfo) {
        // Import as game state
        const newState: GameState = {
          id: Date.now().toString(),
          name: importedData.exportInfo.name || "حفظة مستوردة",
          timestamp: new Date().toISOString(),
          categories: importedData.categories || [],
          packages: importedData.packages || [],
          teams: importedData.teams || [],
          questions: importedData.questions || [],
          gameProgress: importedData.gameProgress || {},
          themeSettings: importedData.themeSettings || {},
          type: "manual",
          size: calculateSize(importedData),
        }

        const updatedStates = [newState, ...savedStates]
        saveSavedStates(updatedStates)

        toast({
          title: "تم الاستيراد",
          description: `تم استيراد "${newState.name}" بنجاح`,
        })
      } else {
        toast({
          title: "خطأ في الاستيراد",
          description: "تنسيق الملف غير صحيح",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "خطأ في الاستيراد",
        description: "فشل في قراءة الملف",
        variant: "destructive",
      })
    }

    // Reset file input
    event.target.value = ""
  }

  const calculateSize = (data: any): string => {
    const jsonString = JSON.stringify(data)
    const sizeInBytes = new Blob([jsonString]).size
    const sizeInKB = sizeInBytes / 1024
    return sizeInKB > 1024 ? `${(sizeInKB / 1024).toFixed(1)} MB` : `${sizeInKB.toFixed(1)} KB`
  }

  const formatDate = (isoString: string): string => {
    return new Date(isoString).toLocaleString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStateIcon = (state: GameState) => {
    if (state.type === "auto") {
      return <Clock className="w-4 h-4 text-blue-500" />
    }
    return <Save className="w-4 h-4 text-green-500" />
  }

  const getStateStats = (state: GameState) => {
    const stats = []
    if (state.categories?.length) stats.push(`${state.categories.length} فئة`)
    if (state.packages?.length) stats.push(`${state.packages.length} باقة`)
    if (state.teams?.length) stats.push(`${state.teams.length} فريق`)
    return stats.join(" • ")
  }

  return (
    <div className="space-y-4">
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Save className="w-4 h-4 ml-2" />
              حفظ يدوي
            </Button>
          </DialogTrigger>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>حفظ الحالة الحالية</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>اسم الحفظة</Label>
                <Input
                  value={saveName}
                  onChange={(e) => setSaveName(e.target.value)}
                  placeholder="مثال: جلسة المساء - المرحلة الثانية"
                  onKeyPress={(e) => e.key === "Enter" && createManualSave()}
                />
              </div>

              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  سيتم حفظ جميع البيانات بما في ذلك الفئات والأسئلة والفرق والتقدم الحالي
                </AlertDescription>
              </Alert>

              <div className="flex gap-2">
                <Button onClick={createManualSave} className="flex-1">
                  <Save className="w-4 h-4 ml-2" />
                  حفظ
                </Button>
                <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                  إلغاء
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showLoadDialog} onOpenChange={setShowLoadDialog}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <History className="w-4 h-4 ml-2" />
              تحميل ({savedStates.length})
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle>تحميل حفظة محفوظة</DialogTitle>
            </DialogHeader>

            <div className="space-y-3">
              {savedStates.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Database className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>لا توجد حفظات متاحة</p>
                </div>
              ) : (
                savedStates.map((state) => (
                  <Card key={state.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          {getStateIcon(state)}
                          <h4 className="font-medium">{state.name}</h4>
                          <Badge variant={state.type === "auto" ? "secondary" : "default"}>
                            {state.type === "auto" ? "تلقائي" : "يدوي"}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground space-y-1">
                          <div>{formatDate(state.timestamp)}</div>
                          <div>
                            {getStateStats(state)} • {state.size}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button size="sm" onClick={() => loadState(state.id)}>
                          <RefreshCw className="w-4 h-4" />
                          تحميل
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => duplicateState(state.id)}>
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedState(state)
                            setShowLoadDialog(false)
                            setShowExportDialog(true)
                          }}
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteState(state.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
          <DialogContent dir="rtl">
            <DialogHeader>
              <DialogTitle>تصدير: {selectedState?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-base font-medium">اختر ما تريد تصديره:</Label>

                <div className="space-y-2">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <input
                      type="checkbox"
                      id="include-categories"
                      checked={exportOptions.includeCategories}
                      onChange={(e) => setExportOptions({ ...exportOptions, includeCategories: e.target.checked })}
                    />
                    <Label htmlFor="include-categories">الفئات والباقات</Label>
                  </div>

                  <div className="flex items-center space-x-2 space-x-reverse">
                    <input
                      type="checkbox"
                      id="include-questions"
                      checked={exportOptions.includeQuestions}
                      onChange={(e) => setExportOptions({ ...exportOptions, includeQuestions: e.target.checked })}
                    />
                    <Label htmlFor="include-questions">الأسئلة</Label>
                  </div>

                  <div className="flex items-center space-x-2 space-x-reverse">
                    <input
                      type="checkbox"
                      id="include-teams"
                      checked={exportOptions.includeTeams}
                      onChange={(e) => setExportOptions({ ...exportOptions, includeTeams: e.target.checked })}
                    />
                    <Label htmlFor="include-teams">الفرق</Label>
                  </div>

                  <div className="flex items-center space-x-2 space-x-reverse">
                    <input
                      type="checkbox"
                      id="include-progress"
                      checked={exportOptions.includeProgress}
                      onChange={(e) => setExportOptions({ ...exportOptions, includeProgress: e.target.checked })}
                    />
                    <Label htmlFor="include-progress">تقدم اللعبة</Label>
                  </div>

                  <div className="flex items-center space-x-2 space-x-reverse">
                    <input
                      type="checkbox"
                      id="include-theme"
                      checked={exportOptions.includeTheme}
                      onChange={(e) => setExportOptions({ ...exportOptions, includeTheme: e.target.checked })}
                    />
                    <Label htmlFor="include-theme">إعدادات المظهر</Label>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => selectedState && exportState(selectedState.id)} className="flex-1">
                  <Download className="w-4 h-4 ml-2" />
                  تصدير
                </Button>
                <Button variant="outline" onClick={() => setShowExportDialog(false)}>
                  إلغاء
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <input type="file" accept=".json" onChange={importStates} className="hidden" id="import-states" />
        <Button variant="outline" onClick={() => document.getElementById("import-states")?.click()}>
          <Upload className="w-4 h-4 ml-2" />
          استيراد
        </Button>
      </div>

      {/* Auto-save Settings */}
      <Card className="bg-muted/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="w-4 h-4" />
            إعدادات الحفظ التلقائي
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="flex items-center justify-between">
            <Label>تفعيل الحفظ التلقائي</Label>
            <div className="flex items-center gap-2">
              <input type="checkbox" checked={autoSaveEnabled} onChange={(e) => setAutoSaveEnabled(e.target.checked)} />
              <span className="text-sm text-muted-foreground">{autoSaveEnabled ? "مفعل" : "معطل"}</span>
            </div>
          </div>

          {autoSaveEnabled && (
            <div className="flex items-center gap-3">
              <Label className="text-sm">الفترة الزمنية:</Label>
              <Select
                value={autoSaveInterval.toString()}
                onValueChange={(value) => setAutoSaveInterval(Number.parseInt(value))}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">دقيقة واحدة</SelectItem>
                  <SelectItem value="2">دقيقتان</SelectItem>
                  <SelectItem value="5">5 دقائق</SelectItem>
                  <SelectItem value="10">10 دقائق</SelectItem>
                  <SelectItem value="15">15 دقيقة</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Current State Info */}
      <Card className="bg-muted/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">معلومات الحالة الحالية</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">الفئات</div>
              <div className="font-medium">{currentData?.categories?.length || 0}</div>
            </div>
            <div>
              <div className="text-muted-foreground">الباقات</div>
              <div className="font-medium">{currentData?.packages?.length || 0}</div>
            </div>
            <div>
              <div className="text-muted-foreground">الفرق</div>
              <div className="font-medium">{currentData?.teams?.length || 0}</div>
            </div>
            <div>
              <div className="text-muted-foreground">الحجم</div>
              <div className="font-medium">{calculateSize(currentData)}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
