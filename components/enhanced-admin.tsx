"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Plus,
  Trash2,
  Edit,
  Save,
  AlertTriangle,
  CheckCircle,
  Package,
  ImageIcon,
  Video,
  Music,
  Flame,
  X,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Category {
  id: string
  name: string
  version: string // V1, V2, etc.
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
  isComplete: boolean // 6 أسئلة بالضبط
}

interface EnhancedAdminProps {
  categories: Category[]
  packages: QuestionPackage[]
  onCategoriesChange: (categories: Category[]) => void
  onPackagesChange: (packages: QuestionPackage[]) => void
}

const pointLevels = [200, 400, 600]
const colorOptions = [
  { value: "bg-red-500", label: "أحمر", color: "bg-red-500" },
  { value: "bg-blue-500", label: "أزرق", color: "bg-blue-500" },
  { value: "bg-green-500", label: "أخضر", color: "bg-green-500" },
  { value: "bg-yellow-500", label: "أصفر", color: "bg-yellow-500" },
  { value: "bg-purple-500", label: "بنفسجي", color: "bg-purple-500" },
  { value: "bg-pink-500", label: "وردي", color: "bg-pink-500" },
  { value: "bg-orange-500", label: "برتقالي", color: "bg-orange-500" },
  { value: "bg-teal-500", label: "تركوازي", color: "bg-teal-500" },
]

export function EnhancedAdmin({ categories, packages, onCategoriesChange, onPackagesChange }: EnhancedAdminProps) {
  const [showCategoryDialog, setShowCategoryDialog] = useState(false)
  const [showPackageDialog, setShowPackageDialog] = useState(false)
  const [showQuestionDialog, setShowQuestionDialog] = useState(false)
  const [showImagePreview, setShowImagePreview] = useState<string | null>(null)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editingPackage, setEditingPackage] = useState<QuestionPackage | null>(null)
  const [selectedPackageForQuestion, setSelectedPackageForQuestion] = useState<string>("")
  const [confirmDialog, setConfirmDialog] = useState<{
    show: boolean
    title: string
    message: string
    onConfirm: () => void
  }>({ show: false, title: "", message: "", onConfirm: () => {} })

  const [newCategory, setNewCategory] = useState({
    name: "",
    image: "",
    color: "bg-gray-500",
  })

  const [newPackage, setNewPackage] = useState({
    name: "",
    categoryId: "",
    createNewCategory: false,
    newCategoryName: "",
  })

  const [newQuestion, setNewQuestion] = useState({
    text: "",
    image: "",
    video: "",
    audio: "",
    answer: "",
    points: 200,
    category: "",
    type: "direct" as "direct" | "staged",
  })

  const { toast } = useToast()

  // إنشاء رقم إصدار جديد للفئة
  const generateCategoryVersion = () => {
    const existingVersions = categories.map((cat) => {
      const match = cat.version.match(/V(\d+)/)
      return match ? Number.parseInt(match[1]) : 0
    })
    const maxVersion = Math.max(0, ...existingVersions)
    return `V${maxVersion + 1}`
  }

  // التحقق من اكتمال الباقة
  const checkPackageCompletion = (pkg: QuestionPackage): boolean => {
    if (pkg.questions.length !== 6) return false

    const pointDistribution = pointLevels.reduce(
      (acc, points) => {
        acc[points] = pkg.questions.filter((q) => q.points === points).length
        return acc
      },
      {} as Record<number, number>,
    )

    return pointLevels.every((points) => pointDistribution[points] === 2)
  }

  // رفع صورة الفئة
  const handleCategoryImageUpload = (categoryId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast({
        title: "نوع ملف غير صحيح",
        description: "يرجى اختيار ملف صورة صحيح",
        variant: "destructive",
      })
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "الملف كبير جداً",
        description: "يرجى اختيار صورة أصغر من 10 ميجابايت",
        variant: "destructive",
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (result) {
        const updatedCategories = categories.map((cat) => (cat.id === categoryId ? { ...cat, image: result } : cat))
        onCategoriesChange(updatedCategories)

        // حفظ فوري
        localStorage.setItem("qa3da-all-categories", JSON.stringify(updatedCategories))

        toast({
          title: "تم رفع الصورة بنجاح",
          description: "تم تحديث صورة الفئة",
        })
      }
    }
    reader.readAsDataURL(file)
  }

  // إضافة فئة جديدة
  const handleAddCategory = () => {
    if (!newCategory.name.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال اسم الفئة",
        variant: "destructive",
      })
      return
    }

    const category: Category = {
      id: Date.now().toString(),
      name: newCategory.name.trim(),
      version: generateCategoryVersion(),
      image: newCategory.image || `/placeholder.svg?height=120&width=120&query=${encodeURIComponent(newCategory.name)}`,
      color: newCategory.color,
      selected: false,
    }

    onCategoriesChange([...categories, category])
    setNewCategory({ name: "", image: "", color: "bg-gray-500" })
    setShowCategoryDialog(false)
    toast({
      title: "تم إضافة الفئة",
      description: `تم إضافة الفئة ${category.version} بنجاح`,
    })
  }

  // تعديل فئة
  const handleUpdateCategory = () => {
    if (!editingCategory || !newCategory.name.trim()) return

    const updatedCategories = categories.map((cat) =>
      cat.id === editingCategory.id
        ? {
            ...cat,
            name: newCategory.name.trim(),
            image: newCategory.image || cat.image,
            color: newCategory.color,
          }
        : cat,
    )

    onCategoriesChange(updatedCategories)
    setEditingCategory(null)
    setNewCategory({ name: "", image: "", color: "bg-gray-500" })
    setShowCategoryDialog(false)
    toast({
      title: "تم تحديث الفئة",
      description: "تم تحديث الفئة بنجاح",
    })
  }

  // حذف فئة مع التأكيد
  const handleDeleteCategory = (categoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId)
    const hasPackages = packages.some((pkg) => pkg.categoryId === categoryId)

    if (hasPackages) {
      toast({
        title: "لا يمكن حذف الفئة",
        description: "هذه الفئة تحتوي على باقات. احذف الباقات أولاً",
        variant: "destructive",
      })
      return
    }

    setConfirmDialog({
      show: true,
      title: "تأكيد الحذف",
      message: `هل أنت متأكد من حذف الفئة "${category?.name} (${category?.version})"؟`,
      onConfirm: () => {
        onCategoriesChange(categories.filter((cat) => cat.id !== categoryId))
        toast({
          title: "تم حذف الفئة",
          description: "تم حذف الفئة بنجاح",
        })
        setConfirmDialog({ show: false, title: "", message: "", onConfirm: () => {} })
      },
    })
  }

  // إضافة باقة جديدة
  const handleAddPackage = () => {
    if (!newPackage.name.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال اسم الباقة",
        variant: "destructive",
      })
      return
    }

    let categoryId = newPackage.categoryId

    // إنشاء فئة جديدة إذا لزم الأمر
    if (newPackage.createNewCategory && newPackage.newCategoryName.trim()) {
      const newCat: Category = {
        id: Date.now().toString(),
        name: newPackage.newCategoryName.trim(),
        version: generateCategoryVersion(),
        image: `/placeholder.svg?height=120&width=120&query=${encodeURIComponent(newPackage.newCategoryName)}`,
        color: colorOptions[Math.floor(Math.random() * colorOptions.length)].value,
        selected: false,
      }
      onCategoriesChange([...categories, newCat])
      categoryId = newCat.id
    }

    if (!categoryId) {
      toast({
        title: "خطأ",
        description: "يرجى اختيار فئة أو إنشاء فئة جديدة",
        variant: "destructive",
      })
      return
    }

    const pkg: QuestionPackage = {
      id: Date.now().toString(),
      name: newPackage.name.trim(),
      categoryId,
      questions: [],
      isComplete: false,
    }

    onPackagesChange([...packages, pkg])
    setNewPackage({ name: "", categoryId: "", createNewCategory: false, newCategoryName: "" })
    setShowPackageDialog(false)
    toast({
      title: "تم إضافة الباقة",
      description: "تم إضافة باقة الأسئلة بنجاح",
    })
  }

  // إضافة سؤال جديد
  const handleAddQuestion = () => {
    if (!newQuestion.text.trim() || !newQuestion.answer.trim() || !selectedPackageForQuestion) {
      toast({
        title: "خطأ",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive",
      })
      return
    }

    const selectedPackage = packages.find((pkg) => pkg.id === selectedPackageForQuestion)
    if (!selectedPackage) return

    // التحقق من عدد الأسئلة لنفس مستوى النقاط
    const samePointsCount = selectedPackage.questions.filter((q) => q.points === newQuestion.points).length
    if (samePointsCount >= 2) {
      toast({
        title: "تحذير",
        description: `تحتوي الباقة على ${samePointsCount} أسئلة بنفس مستوى النقاط. الحد الأقصى هو 2 أسئلة لكل مستوى.`,
        variant: "destructive",
      })
      return
    }

    const question: Question = {
      id: Date.now().toString(),
      text: newQuestion.text.trim(),
      image: newQuestion.image || undefined,
      video: newQuestion.video || undefined,
      audio: newQuestion.audio || undefined,
      answer: newQuestion.answer.trim(),
      points: newQuestion.points,
      category: selectedPackage.categoryId,
      used: false,
      type: newQuestion.type,
    }

    const updatedPackages = packages.map((pkg) => {
      if (pkg.id === selectedPackageForQuestion) {
        const updatedQuestions = [...pkg.questions, question]
        return {
          ...pkg,
          questions: updatedQuestions,
          isComplete: checkPackageCompletion({ ...pkg, questions: updatedQuestions }),
        }
      }
      return pkg
    })

    onPackagesChange(updatedPackages)
    setNewQuestion({
      text: "",
      image: "",
      video: "",
      audio: "",
      answer: "",
      points: 200,
      category: "",
      type: "direct",
    })
    setSelectedPackageForQuestion("")
    setShowQuestionDialog(false)
    toast({
      title: "تم إضافة السؤال",
      description: "تم إضافة السؤال للباقة بنجاح",
    })
  }

  const getCategoryName = (categoryId: string) => {
    const category = categories.find((cat) => cat.id === categoryId)
    return category ? `${category.name} (${category.version})` : "غير محدد"
  }

  const getPackageStats = () => {
    const total = packages.length
    const complete = packages.filter((pkg) => pkg.isComplete).length
    const totalQuestions = packages.reduce((sum, pkg) => sum + pkg.questions.length, 0)
    return { total, complete, totalQuestions }
  }

  const stats = getPackageStats()

  return (
    <div className="space-y-6">
      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{categories.length}</div>
            <div className="text-sm opacity-90">الفئات المتاحة</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.complete}</div>
            <div className="text-sm opacity-90">الباقات المكتملة</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.total}</div>
            <div className="text-sm opacity-90">إجمالي الباقات</div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold">{stats.totalQuestions}</div>
            <div className="text-sm opacity-90">إجمالي الأسئلة</div>
          </CardContent>
        </Card>
      </div>

      {/* تحذيرات */}
      {packages.some((pkg) => !pkg.isComplete) && (
        <Alert className="border-yellow-500 bg-yellow-50 dark:bg-yellow-950">
          <AlertTriangle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800 dark:text-yellow-200">
            يوجد {packages.filter((pkg) => !pkg.isComplete).length} باقة غير مكتملة. كل باقة تحتاج 6 أسئلة (2 لكل مستوى
            نقاط).
          </AlertDescription>
        </Alert>
      )}

      {/* إدارة الفئات */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              إدارة الفئات ({categories.length})
            </span>
            <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة فئة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle>{editingCategory ? "تعديل الفئة" : "إضافة فئة جديدة"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>اسم الفئة</Label>
                    <Input
                      value={newCategory.name}
                      onChange={(e) => setNewCategory((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="مثال: التاريخ الإسلامي"
                    />
                  </div>
                  <div>
                    <Label>صورة الفئة</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onload = (event) => {
                            setNewCategory((prev) => ({ ...prev, image: event.target?.result as string }))
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                    />
                    {newCategory.image && (
                      <div className="mt-2">
                        <img
                          src={newCategory.image || "/placeholder.svg"}
                          alt="معاينة"
                          className="w-20 h-20 object-cover rounded border"
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <Label>لون الفئة</Label>
                    <Select
                      value={newCategory.color}
                      onValueChange={(value) => setNewCategory((prev) => ({ ...prev, color: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {colorOptions.map((color) => (
                          <SelectItem key={color.value} value={color.value}>
                            <div className="flex items-center gap-2">
                              <div className={`w-4 h-4 rounded ${color.color}`}></div>
                              {color.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={editingCategory ? handleUpdateCategory : handleAddCategory} className="flex-1">
                      <Save className="w-4 h-4 ml-2" />
                      {editingCategory ? "تحديث" : "إضافة"}
                    </Button>
                    <Button variant="outline" onClick={() => setShowCategoryDialog(false)}>
                      إلغاء
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <Card key={category.id} className="border-2 hover:shadow-lg transition-all">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="font-mono">
                      {category.version}
                    </Badge>
                    <div className={`w-4 h-4 rounded ${category.color}`}></div>
                  </div>

                  {/* صورة الفئة */}
                  <div className="w-full h-32 mb-3 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800">
                    {category.image &&
                    category.image !==
                      `/placeholder.svg?height=120&width=120&query=${encodeURIComponent(category.name)}` ? (
                      <img
                        src={category.image || "/placeholder.svg"}
                        alt={category.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer"
                        onClick={() => setShowImagePreview(category.image)}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-gray-400">
                        {category.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <h3 className="font-bold mb-2 text-center">{category.name}</h3>
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <span>{packages.filter((pkg) => pkg.categoryId === category.id).length} باقة</span>
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleCategoryImageUpload(category.id, e)}
                      className="hidden"
                      id={`category-image-${category.id}`}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => document.getElementById(`category-image-${category.id}`)?.click()}
                      className="flex-1"
                    >
                      <ImageIcon className="w-4 h-4 ml-2" />
                      صورة
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingCategory(category)
                        setNewCategory({
                          name: category.name,
                          image: category.image,
                          color: category.color,
                        })
                        setShowCategoryDialog(true)
                      }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>

                    <Button size="sm" variant="destructive" onClick={() => handleDeleteCategory(category.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* إدارة الباقات */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Package className="w-5 h-5 text-blue-500" />
              إدارة الباقات ({packages.length})
            </span>
            <Dialog open={showPackageDialog} onOpenChange={setShowPackageDialog}>
              <DialogTrigger asChild>
                <Button disabled={categories.length === 0}>
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة باقة جديدة
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md" dir="rtl">
                <DialogHeader>
                  <DialogTitle>إضافة باقة جديدة</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>اسم الباقة</Label>
                    <Input
                      value={newPackage.name}
                      onChange={(e) => setNewPackage((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="مثال: أسئلة رمضانية"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        id="existing-category"
                        name="category-option"
                        checked={!newPackage.createNewCategory}
                        onChange={() => setNewPackage((prev) => ({ ...prev, createNewCategory: false }))}
                      />
                      <Label htmlFor="existing-category">اختيار فئة موجودة</Label>
                    </div>

                    {!newPackage.createNewCategory && (
                      <Select
                        value={newPackage.categoryId}
                        onValueChange={(value) => setNewPackage((prev) => ({ ...prev, categoryId: value }))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الفئة" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id}>
                              {category.name} ({category.version})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        id="new-category"
                        name="category-option"
                        checked={newPackage.createNewCategory}
                        onChange={() => setNewPackage((prev) => ({ ...prev, createNewCategory: true }))}
                      />
                      <Label htmlFor="new-category">إنشاء فئة جديدة</Label>
                    </div>

                    {newPackage.createNewCategory && (
                      <Input
                        value={newPackage.newCategoryName}
                        onChange={(e) => setNewPackage((prev) => ({ ...prev, newCategoryName: e.target.value }))}
                        placeholder="اسم الفئة الجديدة"
                      />
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleAddPackage} className="flex-1">
                      <Save className="w-4 h-4 ml-2" />
                      إضافة
                    </Button>
                    <Button variant="outline" onClick={() => setShowPackageDialog(false)}>
                      إلغاء
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <Card
                key={pkg.id}
                className={`border-2 ${pkg.isComplete ? "border-green-500" : "border-yellow-500"} hover:shadow-lg transition-all`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={pkg.isComplete ? "default" : "secondary"}>
                      {pkg.isComplete ? (
                        <CheckCircle className="w-3 h-3 ml-1" />
                      ) : (
                        <AlertTriangle className="w-3 h-3 ml-1" />
                      )}
                      {pkg.isComplete ? "مكتملة" : "غير مكتملة"}
                    </Badge>
                  </div>

                  <h3 className="font-bold mb-1 text-center">{pkg.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2 text-center">{getCategoryName(pkg.categoryId)}</p>
                  <div className="text-sm mb-3">
                    <div className="flex justify-between">
                      <span>الأسئلة:</span>
                      <span className={pkg.questions.length === 6 ? "text-green-600" : "text-yellow-600"}>
                        {pkg.questions.length}/6
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-1 mt-2 text-xs">
                      {pointLevels.map((points) => {
                        const count = pkg.questions.filter((q) => q.points === points).length
                        return (
                          <div key={points} className="text-center">
                            <div className={`font-mono ${count === 2 ? "text-green-600" : "text-yellow-600"}`}>
                              {count}/2
                            </div>
                            <div>{points}ن</div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => {
                      setSelectedPackageForQuestion(pkg.id)
                      setNewQuestion((prev) => ({ ...prev, category: pkg.categoryId }))
                      setShowQuestionDialog(true)
                    }}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة سؤال
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* إضافة سؤال */}
      <Dialog open={showQuestionDialog} onOpenChange={setShowQuestionDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle>إضافة سؤال جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>نص السؤال *</Label>
              <Textarea
                value={newQuestion.text}
                onChange={(e) => setNewQuestion((prev) => ({ ...prev, text: e.target.value }))}
                placeholder="اكتب السؤال هنا..."
                rows={3}
              />
            </div>

            <div>
              <Label>الإجابة الصحيحة *</Label>
              <Input
                value={newQuestion.answer}
                onChange={(e) => setNewQuestion((prev) => ({ ...prev, answer: e.target.value }))}
                placeholder="الإجابة الصحيحة"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>مستوى النقاط *</Label>
                <Select
                  value={newQuestion.points.toString()}
                  onValueChange={(value) => setNewQuestion((prev) => ({ ...prev, points: Number.parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {pointLevels.map((points) => (
                      <SelectItem key={points} value={points.toString()}>
                        {points} نقطة
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>الباقة *</Label>
                <Select value={selectedPackageForQuestion} onValueChange={setSelectedPackageForQuestion}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الباقة" />
                  </SelectTrigger>
                  <SelectContent>
                    {packages.map((pkg) => (
                      <SelectItem key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.questions.length}/6)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  صورة (اختياري)
                </Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        setNewQuestion((prev) => ({ ...prev, image: event.target?.result as string }))
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                />
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  فيديو (اختياري)
                </Label>
                <Input
                  type="file"
                  accept="video/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        setNewQuestion((prev) => ({ ...prev, video: event.target?.result as string }))
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                />
              </div>

              <div>
                <Label className="flex items-center gap-2">
                  <Music className="w-4 h-4" />
                  صوت (اختياري)
                </Label>
                <Input
                  type="file"
                  accept="audio/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onload = (event) => {
                        setNewQuestion((prev) => ({ ...prev, audio: event.target?.result as string }))
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAddQuestion} className="flex-1">
                <Save className="w-4 h-4 ml-2" />
                إضافة السؤال
              </Button>
              <Button variant="outline" onClick={() => setShowQuestionDialog(false)}>
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* معاينة الصورة */}
      <Dialog open={!!showImagePreview} onOpenChange={() => setShowImagePreview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>معاينة الصورة</DialogTitle>
          </DialogHeader>
          {showImagePreview && (
            <div className="relative">
              <img
                src={showImagePreview || "/placeholder.svg"}
                alt="معاينة"
                className="w-full h-auto max-h-96 object-contain rounded"
              />
              <Button
                size="sm"
                variant="destructive"
                className="absolute top-2 right-2"
                onClick={() => setShowImagePreview(null)}
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* نافذة التأكيد */}
      <Dialog
        open={confirmDialog.show}
        onOpenChange={(open) => !open && setConfirmDialog({ show: false, title: "", message: "", onConfirm: () => {} })}
      >
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              {confirmDialog.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>{confirmDialog.message}</p>
            <div className="flex gap-2">
              <Button variant="destructive" onClick={confirmDialog.onConfirm} className="flex-1">
                تأكيد الحذف
              </Button>
              <Button
                variant="outline"
                onClick={() => setConfirmDialog({ show: false, title: "", message: "", onConfirm: () => {} })}
              >
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
