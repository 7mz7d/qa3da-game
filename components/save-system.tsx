"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Save, Download, Upload, AlertTriangle, CheckCircle, Clock, Trash2, RefreshCw, Database } from "lucide-react"
import { AdvancedSaveSystem } from "./advanced-save-system"

interface SaveData {
  categories: any[]
  packages: any[]
  teams: any[]
  audioSettings?: any
  themeSettings?: any
  gameState?: any
  timestamp: string
  version: string
}

interface BackupFile {
  id: string
  name: string
  timestamp: string
  size: string
  type: "manual" | "auto"
  data: SaveData
}

interface SaveSystemProps {
  currentData: SaveData
  onSave: (data: SaveData) => void
  onLoad: (data: SaveData) => void
  onExport: () => void
  onImport: (file: File, mode: "merge" | "replace") => void
}

export function SaveSystem({ currentData, onSave, onLoad, onExport, onImport }: SaveSystemProps) {
  const [showImportDialog, setShowImportDialog] = useState(false)
  const [showBackupsDialog, setShowBackupsDialog] = useState(false)
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [confirmImport, setConfirmImport] = useState(false)
  const [backups, setBackups] = useState<BackupFile[]>([])
  const [autoSaveEnabled, setAutoSaveEnabled] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    loadBackups()

    // Auto-save every 5 minutes
    if (autoSaveEnabled) {
      const interval = setInterval(
        () => {
          createAutoBackup()
        },
        5 * 60 * 1000,
      )

      return () => clearInterval(interval)
    }
  }, [autoSaveEnabled, currentData])

  const loadBackups = () => {
    try {
      const saved = localStorage.getItem("qa3da-backups")
      if (saved) {
        const loadedBackups = JSON.parse(saved)
        setBackups(loadedBackups)
      }
    } catch (error) {
      console.error("Error loading backups:", error)
    }
  }

  const saveBackups = (newBackups: BackupFile[]) => {
    try {
      localStorage.setItem("qa3da-backups", JSON.stringify(newBackups))
      setBackups(newBackups)
    } catch (error) {
      console.error("Error saving backups:", error)
      toast({
        title: "خطأ في الحفظ",
        description: "فشل في حفظ النسخة الاحتياطية",
        variant: "destructive",
      })
    }
  }

  const handleSave = () => {
    try {
      const saveData: SaveData = {
        ...currentData,
        timestamp: new Date().toISOString(),
        version: "1.0.0",
      }

      // Save to localStorage
      localStorage.setItem("qa3da-current-state", JSON.stringify(saveData))

      // Create manual backup
      createManualBackup(saveData)

      onSave(saveData)
      toast({
        title: "تم الحفظ بنجاح",
        description: "تم حفظ الحالة الحالية مع إنشاء نسخة احتياطية",
      })
    } catch (error) {
      toast({
        title: "خطأ في الحفظ",
        description: "فشل في حفظ البيانات",
        variant: "destructive",
      })
    }
  }

  const createManualBackup = (data: SaveData) => {
    const newBackup: BackupFile = {
      id: Date.now().toString(),
      name: `حفظ يدوي - ${formatDate(new Date().toISOString())}`,
      timestamp: new Date().toISOString(),
      size: calculateSize(data),
      type: "manual",
      data: data,
    }

    const updatedBackups = [newBackup, ...backups].slice(0, 20) // Keep only 20 backups
    saveBackups(updatedBackups)
  }

  const createAutoBackup = () => {
    if (!currentData || Object.keys(currentData).length === 0) return

    const newBackup: BackupFile = {
      id: `auto-${Date.now()}`,
      name: `حفظ تلقائي - ${formatDate(new Date().toISOString())}`,
      timestamp: new Date().toISOString(),
      size: calculateSize(currentData),
      type: "auto",
      data: { ...currentData, timestamp: new Date().toISOString(), version: "1.0.0" },
    }

    // Keep only last 5 auto backups
    const manualBackups = backups.filter((backup) => backup.type === "manual")
    const autoBackups = backups.filter((backup) => backup.type === "auto").slice(0, 4)
    const updatedBackups = [...manualBackups, newBackup, ...autoBackups]

    saveBackups(updatedBackups)
  }

  const handleExport = () => {
    try {
      const exportData = {
        ...currentData,
        exportDate: new Date().toISOString(),
        exportVersion: "1.0.0",
      }

      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `qa3da-export-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      onExport()
      toast({
        title: "تم التصدير بنجاح",
        description: "تم تصدير البيانات إلى ملف JSON",
      })
    } catch (error) {
      toast({
        title: "خطأ في التصدير",
        description: "فشل في تصدير البيانات",
        variant: "destructive",
      })
    }
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setConfirmImport(true)
    }
  }

  const handleImport = async () => {
    if (!selectedFile) return

    try {
      // Create backup before import
      createManualBackup(currentData)

      onImport(selectedFile, importMode)
      setShowImportDialog(false)
      setSelectedFile(null)
      setConfirmImport(false)

      toast({
        title: "تم الاستيراد بنجاح",
        description: `تم ${importMode === "merge" ? "دمج" : "استبدال"} البيانات بنجاح`,
      })
    } catch (error) {
      toast({
        title: "خطأ في الاستيراد",
        description: "فشل في قراءة أو معالجة الملف",
        variant: "destructive",
      })
    }
  }

  const loadBackup = (backupId: string) => {
    try {
      const backup = backups.find((b) => b.id === backupId)
      if (!backup) return

      onLoad(backup.data)
      setShowBackupsDialog(false)

      toast({
        title: "تم تحميل النسخة الاحتياطية",
        description: `تم تحميل ${backup.name} بنجاح`,
      })
    } catch (error) {
      toast({
        title: "خطأ في التحميل",
        description: "فشل في تحميل النسخة الاحتياطية",
        variant: "destructive",
      })
    }
  }

  const deleteBackup = (backupId: string) => {
    try {
      const updatedBackups = backups.filter((backup) => backup.id !== backupId)
      saveBackups(updatedBackups)

      toast({
        title: "تم حذف النسخة الاحتياطية",
        description: "تم حذف النسخة الاحتياطية بنجاح",
      })
    } catch (error) {
      toast({
        title: "خطأ في الحذف",
        description: "فشل في حذف النسخة الاحتياطية",
        variant: "destructive",
      })
    }
  }

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const calculateSize = (data: any): string => {
    const jsonString = JSON.stringify(data)
    const sizeInBytes = new Blob([jsonString]).size
    const sizeInKB = sizeInBytes / 1024
    return sizeInKB > 1024 ? `${(sizeInKB / 1024).toFixed(1)} MB` : `${sizeInKB.toFixed(1)} KB`
  }

  return (
    <div className="space-y-6">
      {/* Use Advanced Save System */}
      <AdvancedSaveSystem currentData={currentData} onLoad={onLoad} />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
          <Save className="w-4 h-4 ml-2" />
          حفظ سريع
        </Button>

        <Button onClick={handleExport} variant="outline">
          <Download className="w-4 h-4 ml-2" />
          تصدير البيانات
        </Button>

        <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Upload className="w-4 h-4 ml-2" />
              استيراد البيانات
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md" dir="rtl">
            <DialogHeader>
              <DialogTitle>استيراد البيانات</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                  سيتم إنشاء نسخة احتياطية تلقائياً قبل الاستيراد
                </AlertDescription>
              </Alert>

              <div>
                <Label>وضع الاستيراد</Label>
                <Select value={importMode} onValueChange={(value: "merge" | "replace") => setImportMode(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="merge">دمج مع البيانات الحالية</SelectItem>
                    <SelectItem value="replace">استبدال البيانات الحالية</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  {importMode === "merge"
                    ? "سيتم إضافة البيانات الجديدة مع الاحتفاظ بالبيانات الحالية"
                    : "سيتم حذف جميع البيانات الحالية واستبدالها بالملف المستورد"}
                </p>
              </div>

              <div>
                <Label>اختيار الملف</Label>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  className="w-full p-2 border rounded-md"
                />
              </div>

              {confirmImport && selectedFile && (
                <Alert className="border-blue-500 bg-blue-50 dark:bg-blue-950">
                  <CheckCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800 dark:text-blue-200">
                    جاهز لاستيراد: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex gap-2">
                <Button onClick={handleImport} disabled={!confirmImport} className="flex-1">
                  تأكيد الاستيراد
                </Button>
                <Button variant="outline" onClick={() => setShowImportDialog(false)}>
                  إلغاء
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showBackupsDialog} onOpenChange={setShowBackupsDialog}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Clock className="w-4 h-4 ml-2" />
              النسخ الاحتياطية ({backups.length})
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>إدارة النسخ الاحتياطية</span>
                <div className="flex items-center gap-2">
                  <Label className="text-sm">حفظ تلقائي:</Label>
                  <input
                    type="checkbox"
                    checked={autoSaveEnabled}
                    onChange={(e) => setAutoSaveEnabled(e.target.checked)}
                  />
                </div>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid gap-3">
                {backups.map((backup) => (
                  <Card key={backup.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{backup.name}</h4>
                          <Badge variant={backup.type === "auto" ? "secondary" : "default"}>
                            {backup.type === "auto" ? "تلقائي" : "يدوي"}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <div>{formatDate(backup.timestamp)}</div>
                          <div>الحجم: {backup.size}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => loadBackup(backup.id)}>
                          <RefreshCw className="w-4 h-4" />
                          استرجاع
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteBackup(backup.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              {backups.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Database className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>لا توجد نسخ احتياطية متاحة</p>
                  <p className="text-sm mt-1">سيتم إنشاؤها تلقائياً أثناء اللعب</p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Current Save Info */}
      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-sm">معلومات الحفظ الحالي</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">آخر حفظ</div>
              <div className="font-medium">
                {currentData.timestamp ? formatDate(currentData.timestamp) : "لم يتم الحفظ"}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">الفئات</div>
              <div className="font-medium">{(currentData.categories || []).length}</div>
            </div>
            <div>
              <div className="text-muted-foreground">الباقات</div>
              <div className="font-medium">{(currentData.packages || []).length}</div>
            </div>
            <div>
              <div className="text-muted-foreground">الفرق</div>
              <div className="font-medium">{(currentData.teams || []).length}</div>
            </div>
            <div>
              <div className="text-muted-foreground">الحجم</div>
              <div className="font-medium">{calculateSize(currentData)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Auto-save status */}
      {autoSaveEnabled && (
        <Alert className="border-green-500 bg-green-50 dark:bg-green-950">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            الحفظ التلقائي مفعل - يتم إنشاء نسخة احتياطية كل 5 دقائق
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
