"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import {
  ArrowRight,
  Plus,
  Trash2,
  Edit,
  Save,
  Upload,
  Download,
  FileText,
  ImageIcon,
  Video,
  Music,
  Eye,
  X,
  AlertTriangle,
  Settings,
} from "lucide-react"

interface Question {
  id: string
  text: string
  image?: string
  video?: string
  audio?: string
  answer: string
  points: number
  category: string
  packageId: string
  used: boolean
  type: "direct" | "staged"
  stages?: {
    preparation: { duration: number; message: string }
    display: { duration: number; message: string }
    discussion: { duration: number; message: string }
  }
  narratorControlled?: boolean
}

interface QuestionPackage {
  id: string
  name: string
  categoryId: string
  questions: Question[]
}

interface Category {
  id: string
  name: string
  image: string
  color: string
  selected: boolean
}

interface NarratorDashboardProps {
  categories: Category[]
  packages: QuestionPackage[]
  onCategoriesChange: (categories: Category[]) => void
  onPackagesChange: (packages: QuestionPackage[]) => void
}

const pointLevels = [200, 400, 600]
const categoryColors = [
  { value: "bg-red-500", label: "أحمر", color: "bg-red-500" },
  { value: "bg-blue-500", label: "أزرق", color: "bg-blue-500" },
  { value: "bg-green-500", label: "أخضر", color: "bg-green-500" },
  { value: "bg-yellow-500", label: "أصفر", color: "bg-yellow-500" },
  { value: "bg-purple-500", label: "بنفسجي", color: "bg-purple-500" },
  { value: "bg-pink-500", label: "وردي", color: "bg-pink-500" },
  { value: "bg-orange-500", label: "برتقالي", color: "bg-orange-500" },
  { value: "bg-teal-500", label: "تركوازي", color: "bg-teal-500" },
  { value: "bg-indigo-500", label: "نيلي", color: "bg-indigo-500" },
  { value: "bg-cyan-500", label: "سماوي", color: "bg-cyan-500" },
]

export function NarratorDashboard({
  categories = [],
  packages = [],
  onCategoriesChange,
  onPackagesChange,
}: NarratorDashboardProps) {
  const [currentView, setCurrentView] = useState<"categories" | "packages" | "questions">("categories")
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [selectedPackage, setSelectedPackage] = useState<QuestionPackage | null>(null)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)
  const [showQuestionDialog, setShowQuestionDialog] = useState(false)
  const [showImagePreview, setShowImagePreview] = useState<string | null>(null)
  const [showCategorySettings, setShowCategorySettings] = useState(false)
  const [editingCategorySettings, setEditingCategorySettings] = useState<Category | null>(null)
  const [newCategoryName, setNewCategoryName] = useState("")
  const [newPackageName, setNewPackageName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()

  // إضافة state جديد في بداية الكومبوننت:
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [showSaveWarning, setShowSaveWarning] = useState(false)

  // تحميل البيانات المحفوظة عند بدء التشغيل
  useEffect(() => {
    loadSavedData()
  }, [])

  // إضافة useEffect لتتبع التغييرات:
  useEffect(() => {
    setHasUnsavedChanges(true)
  }, [categories, packages])

  // إضافة دالة للتحقق من الحفظ قبل الخروج:
  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (hasUnsavedChanges) {
      e.preventDefault()
      e.returnValue = ""
    }
  }

  useEffect(() => {
    window.addEventListener("beforeunload", handleBeforeUnload)
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload)
    }
  }, [hasUnsavedChanges])

  // حفظ البيانات تلقائياً عند التغيير
  useEffect(() => {
    if (categories.length > 0 || packages.length > 0) {
      saveData()
    }
  }, [categories, packages])

  // Helper function to load chunked data
  const loadChunkedData = (key: string) => {
    const chunkCount = localStorage.getItem(`${key}-chunk-count`);

    if (!chunkCount) {
      return null;
    }

    const count = parseInt(chunkCount, 10);
    let data = "";

    for (let i = 0; i < count; i++) {
      const chunk = localStorage.getItem(`${key}-chunk-${i}`);
      if (chunk === null) {
        throw new Error(`Missing chunk ${i} for ${key}`);
      }
      data += chunk;
    }

    return data;
  }

  const loadSavedData = () => {
    try {
      // Check if we're using chunked storage
      const storageMode = localStorage.getItem("qa3da-storage-mode");

      if (storageMode === "chunked") {
        try {
          // Load categories from chunks
          const categoriesData = loadChunkedData("qa3da-all-categories");
          if (categoriesData) {
            const loadedCategories = JSON.parse(categoriesData);
            onCategoriesChange(loadedCategories);
          }

          // Load packages from chunks
          const packagesData = loadChunkedData("qa3da-packages");
          if (packagesData) {
            const loadedPackages = JSON.parse(packagesData);
            onPackagesChange(loadedPackages);
          }

          toast({
            title: "تم تحميل البيانات بنجاح",
            description: "تم تحميل البيانات المقسمة بنجاح",
          });
        } catch (chunkError) {
          console.error("Error loading chunked data:", chunkError);
          toast({
            title: "خطأ في تحميل البيانات المقسمة",
            description: "حدث خطأ أثناء تحميل البيانات المقسمة. قد تكون بعض البيانات تالفة.",
            variant: "destructive",
          });
        }
      } else {
        // Load data normally (not chunked)
        const savedCategories = localStorage.getItem("qa3da-all-categories");
        const savedPackages = localStorage.getItem("qa3da-packages");

        if (savedCategories) {
          try {
            const loadedCategories = JSON.parse(savedCategories);
            onCategoriesChange(loadedCategories);
          } catch (parseError) {
            console.error("Error parsing categories data:", parseError);
            toast({
              title: "خطأ في قراءة بيانات الفئات",
              description: "تعذر قراءة بيانات الفئات المحفوظة",
              variant: "destructive",
            });
          }
        }

        if (savedPackages) {
          try {
            const loadedPackages = JSON.parse(savedPackages);
            onPackagesChange(loadedPackages);
          } catch (parseError) {
            console.error("Error parsing packages data:", parseError);
            toast({
              title: "خطأ في قراءة بيانات الحزم",
              description: "تعذر قراءة بيانات الحزم المحفوظة",
              variant: "destructive",
            });
          }
        }
      }
    } catch (error) {
      console.error("Error loading saved data:", error);
      toast({
        title: "خطأ في تحميل البيانات",
        description: "حدث خطأ أثناء تحميل البيانات المحفوظة",
        variant: "destructive",
      });
    }
  }

  // Helper function to check if we're dealing with a quota exceeded error
  const isQuotaExceededError = (error: any) => {
    return (
      error instanceof DOMException &&
      (error.name === "QuotaExceededError" ||
        error.name === "NS_ERROR_DOM_QUOTA_REACHED" ||
        error.code === 22 ||
        error.code === 1014)
    )
  }

  // Helper function to compress data for storage
  const compressData = (data: any) => {
    try {
      // Simple compression - remove unnecessary whitespace
      const jsonString = JSON.stringify(data)
      return jsonString.replace(/\s+/g, ' ').trim()
    } catch (error) {
      console.error("Error compressing data:", error)
      return JSON.stringify(data)
    }
  }

  // Helper function to estimate size of data in bytes
  const getDataSize = (data: string) => {
    // Rough estimate: each character is 2 bytes in JavaScript
    return data.length * 2
  }

  // Helper function to check available localStorage space
  const getAvailableStorageSpace = () => {
    try {
      // Test string of increasing size to find available space
      let testSize = 1024 * 1024 // Start with 1MB
      let testString = ''

      // Create a test string of known size
      while (testString.length < testSize) {
        testString += 'x'
      }

      // Try to save it
      localStorage.setItem('qa3da-storage-test', testString)
      localStorage.removeItem('qa3da-storage-test')

      // If successful, try larger sizes until we find the limit
      while (testSize < 10 * 1024 * 1024) { // Max test size 10MB
        testSize += 1024 * 1024 // Add 1MB
        testString = ''
        while (testString.length < testSize) {
          testString += 'x'
        }

        try {
          localStorage.setItem('qa3da-storage-test', testString)
          localStorage.removeItem('qa3da-storage-test')
        } catch (e) {
          // We found the limit
          return testSize - 1024 * 1024
        }
      }

      return testSize
    } catch (e) {
      // If we can't even save 1MB, estimate conservatively
      return 512 * 1024 // 512KB
    }
  }

  // Helper function to split data into chunks
  const splitDataIntoChunks = (data: string, chunkSize: number) => {
    const chunks = [];
    for (let i = 0; i < data.length; i += chunkSize) {
      chunks.push(data.substring(i, i + chunkSize));
    }
    return chunks;
  }

  // Helper function to save data in chunks with error handling
  const saveDataInChunks = (key: string, data: string, chunkSize: number) => {
    const chunks = splitDataIntoChunks(data, chunkSize);

    // First, save the number of chunks
    localStorage.setItem(`${key}-chunk-count`, chunks.length.toString());

    // Then save each chunk with error handling
    let savedChunks = 0;
    for (let i = 0; i < chunks.length; i++) {
      try {
        localStorage.setItem(`${key}-chunk-${i}`, chunks[i]);
        savedChunks++;
      } catch (error) {
        console.error(`Failed to save chunk ${i} for ${key}:`, error);

        // Clean up any chunks we've already saved
        for (let j = 0; j < i; j++) {
          localStorage.removeItem(`${key}-chunk-${j}`);
        }
        localStorage.removeItem(`${key}-chunk-count`);

        throw new Error(`Failed to save chunk ${i}. Storage quota exceeded.`);
      }
    }

    return savedChunks;
  }

  // Helper function to clear old chunked data
  const clearChunkedData = (key: string) => {
    const chunkCount = localStorage.getItem(`${key}-chunk-count`);
    if (chunkCount) {
      const count = parseInt(chunkCount, 10);
      for (let i = 0; i < count; i++) {
        localStorage.removeItem(`${key}-chunk-${i}`);
      }
      localStorage.removeItem(`${key}-chunk-count`);
    }
  }

  // Helper function to create a downloadable file
  const createDownloadFile = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // تحديث دالة الحفظ:
  const saveData = () => {
    try {
      // Compress the data
      const compressedCategories = compressData(categories)
      const compressedPackages = compressData(packages)

      // Check if we have enough space
      const categoriesSize = getDataSize(compressedCategories)
      const packagesSize = getDataSize(compressedPackages)
      const totalSize = categoriesSize + packagesSize
      const availableSpace = getAvailableStorageSpace()

      // Clear any existing chunked data
      clearChunkedData("qa3da-all-categories");
      clearChunkedData("qa3da-packages");

      if (totalSize <= availableSpace) {
        // If we have enough space, save normally
        localStorage.setItem("qa3da-all-categories", compressedCategories)
        localStorage.setItem("qa3da-packages", compressedPackages)

        setHasUnsavedChanges(false)
        toast({
          title: "تم الحفظ بنجاح",
          description: "تم حفظ جميع التغييرات",
        })
      } else {
        // If we don't have enough space, try to save in chunks
        // Use a much smaller chunk size to be safe
        const chunkSize = Math.floor(availableSpace * 0.2); // Use only 20% of available space per chunk

        try {
          // Try to save categories in chunks
          const categoriesChunks = saveDataInChunks("qa3da-all-categories", compressedCategories, chunkSize);

          // Try to save packages in chunks
          const packagesChunks = saveDataInChunks("qa3da-packages", compressedPackages, chunkSize);

          // Save metadata about chunked storage
          localStorage.setItem("qa3da-storage-mode", "chunked");
          localStorage.setItem("qa3da-categories-chunks", categoriesChunks.toString());
          localStorage.setItem("qa3da-packages-chunks", packagesChunks.toString());

          setHasUnsavedChanges(false)
          toast({
            title: "تم الحفظ بنجاح",
            description: `تم حفظ البيانات مقسمة إلى ${categoriesChunks + packagesChunks} أجزاء بسبب حجمها الكبير`,
          })
        } catch (chunkError) {
          console.error("Error saving data in chunks:", chunkError);

          // If chunked storage fails, offer to download the data
          toast({
            title: "مساحة التخزين غير كافية",
            description: "لا يمكن حفظ البيانات بسبب حجمها الكبير جدًا. هل تريد تنزيلها كملف؟",
            variant: "destructive",
            action: (
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={() => {
                    createDownloadFile({ categories, packages }, "qa3da-data.json");
                    toast({
                      title: "تم تنزيل البيانات",
                      description: "تم حفظ البيانات في ملف على جهازك",
                    });
                  }}
                >
                  تنزيل الكل
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    createDownloadFile(categories, "qa3da-categories.json");
                    toast({
                      title: "تم تنزيل الفئات",
                      description: "تم حفظ بيانات الفئات في ملف على جهازك",
                    });
                  }}
                >
                  تنزيل الفئات فقط
                </Button>
              </div>
            ),
          })
        }
      }
    } catch (error: any) {
      console.error("Error saving data:", error)

      if (isQuotaExceededError(error) || error.message.includes("Storage quota exceeded")) {
        toast({
          title: "مساحة التخزين ممتلئة",
          description: "لا يمكن حفظ البيانات بسبب حجمها الكبير جدًا. يرجى حذف بعض البيانات أو تصديرها.",
          variant: "destructive",
          action: (
            <Button 
              size="sm" 
              onClick={() => {
                createDownloadFile({ categories, packages }, "qa3da-data.json");
                toast({
                  title: "تم تنزيل البيانات",
                  description: "تم حفظ البيانات في ملف على جهازك",
                });
              }}
            >
              تنزيل البيانات
            </Button>
          ),
        })
      } else {
        toast({
          title: "خطأ في الحفظ",
          description: "حدث خطأ أثناء حفظ البيانات",
          variant: "destructive",
        })
      }
    }
  }

  const addCategory = () => {
    if (!newCategoryName.trim()) {
      toast({
        title: "اسم الفئة مطلوب",
        description: "يرجى إدخال اسم للفئة الجديدة",
        variant: "destructive",
      })
      return
    }

    const newCategory: Category = {
      id: Date.now().toString(),
      name: newCategoryName.trim(),
      image: `/placeholder.svg?height=120&width=120&query=${encodeURIComponent(newCategoryName.trim())}`,
      color: categoryColors[categories.length % categoryColors.length].value,
      selected: false,
    }

    onCategoriesChange([...categories, newCategory])
    setNewCategoryName("")
    toast({
      title: "تم إضافة الفئة",
      description: `تم إضافة فئة "${newCategory.name}" بنجاح`,
    })
  }

  const deleteCategory = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId)
    if (!category) return

    // حذف جميع الباقات المرتبطة بهذه الفئة
    const updatedPackages = packages.filter((pkg) => pkg.categoryId !== categoryId)
    onPackagesChange(updatedPackages)

    // حذف الفئة
    const updatedCategories = categories.filter((c) => c.id !== categoryId)
    onCategoriesChange(updatedCategories)

    toast({
      title: "تم حذف الفئة",
      description: `تم حذف فئة "${category.name}" وجميع باقاتها`,
    })
  }

  const updateCategory = (categoryId: string, updates: Partial<Category>) => {
    const updatedCategories = categories.map((cat) => (cat.id === categoryId ? { ...cat, ...updates } : cat))
    onCategoriesChange(updatedCategories)
  }

  // دالة فتح إعدادات الفئة
  const openCategorySettings = (category: Category) => {
    setEditingCategorySettings({ ...category })
    setShowCategorySettings(true)
  }

  // دالة حفظ إعدادات الفئة
  const saveCategorySettings = () => {
    if (!editingCategorySettings) return

    if (!editingCategorySettings.name.trim()) {
      toast({
        title: "اسم الفئة مطلوب",
        description: "يرجى إدخال اسم للفئة",
        variant: "destructive",
      })
      return
    }

    const updatedCategories = categories.map((cat) =>
      cat.id === editingCategorySettings.id
        ? {
            ...cat,
            name: editingCategorySettings.name.trim(),
            image: editingCategorySettings.image,
            color: editingCategorySettings.color,
          }
        : cat,
    )

    onCategoriesChange(updatedCategories)

    // حفظ فوري
    localStorage.setItem("qa3da-all-categories", JSON.stringify(updatedCategories))

    setShowCategorySettings(false)
    setEditingCategorySettings(null)

    toast({
      title: "تم حفظ الإعدادات",
      description: "تم تحديث إعدادات الفئة بنجاح",
    })
  }

  // دالة رفع صورة الفئة في الإعدادات
  const handleCategoryImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !editingCategorySettings) return

    // التحقق من نوع الملف
    if (!file.type.startsWith("image/")) {
      toast({
        title: "نوع ملف غير صحيح",
        description: "يرجى اختيار ملف صورة صحيح (JPG, PNG, GIF, WebP)",
        variant: "destructive",
      })
      return
    }

    // التحقق من حجم الملف (10MB كحد أقصى)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "الملف كبير جداً",
        description: "يرجى اختيار صورة أصغر من 10 ميجابايت",
        variant: "destructive",
      })
      return
    }

    // إظهار حالة التحميل
    toast({
      title: "جاري رفع الصورة...",
      description: "يرجى الانتظار",
    })

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const result = e.target?.result as string
        if (result) {
          setEditingCategorySettings({
            ...editingCategorySettings,
            image: result,
          })

          toast({
            title: "تم رفع الصورة بنجاح",
            description: "تم تحديث صورة الفئة",
          })
        }
      } catch (error) {
        console.error("Error processing image:", error)
        toast({
          title: "خطأ في معالجة الصورة",
          description: "فشل في معالجة الصورة المرفوعة",
          variant: "destructive",
        })
      }
    }

    reader.onerror = () => {
      toast({
        title: "خطأ في قراءة الملف",
        description: "فشل في قراءة ملف الصورة",
        variant: "destructive",
      })
    }

    reader.readAsDataURL(file)
  }

  const addPackage = (categoryId: string) => {
    if (!newPackageName.trim()) {
      toast({
        title: "اسم الباقة مطلوب",
        description: "يرجى إدخال اسم للباقة الجديدة",
        variant: "destructive",
      })
      return
    }

    const newPackage: QuestionPackage = {
      id: Date.now().toString(),
      name: newPackageName.trim(),
      categoryId,
      questions: [],
    }

    onPackagesChange([...packages, newPackage])
    setNewPackageName("")
    toast({
      title: "تم إضافة الباقة",
      description: `تم إضافة باقة "${newPackage.name}" بنجاح`,
    })
  }

  const deletePackage = (packageId: string) => {
    const packageToDelete = packages.find((pkg) => pkg.id === packageId)
    if (!packageToDelete) return

    const updatedPackages = packages.filter((pkg) => pkg.id !== packageId)
    onPackagesChange(updatedPackages)

    toast({
      title: "تم حذف الباقة",
      description: `تم حذف باقة "${packageToDelete.name}" وجميع أسئلتها`,
    })
  }

  const addQuestion = (packageId: string) => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      text: "",
      answer: "",
      points: 200,
      category: selectedCategory?.id || "",
      packageId,
      used: false,
      type: "direct",
      narratorControlled: false,
      stages: {
        preparation: { duration: 10, message: "استعدوا للسؤال..." },
        display: { duration: 30, message: "اقرأوا السؤال بعناية" },
        discussion: { duration: 60, message: "ناقشوا الإجابة" },
      },
    }

    setEditingQuestion(newQuestion)
    setShowQuestionDialog(true)
  }

  const saveQuestion = () => {
    if (!editingQuestion) return

    if (!editingQuestion.text.trim() || !editingQuestion.answer.trim()) {
      toast({
        title: "بيانات ناقصة",
        description: "يرجى إدخال نص السؤال والإجابة",
        variant: "destructive",
      })
      return
    }

    const updatedPackages = packages.map((pkg) => {
      if (pkg.id === editingQuestion.packageId) {
        const existingQuestionIndex = pkg.questions.findIndex((q) => q.id === editingQuestion.id)
        if (existingQuestionIndex >= 0) {
          // تحديث سؤال موجود
          const updatedQuestions = [...pkg.questions]
          updatedQuestions[existingQuestionIndex] = editingQuestion
          return { ...pkg, questions: updatedQuestions }
        } else {
          // إضافة سؤال جديد
          return { ...pkg, questions: [...pkg.questions, editingQuestion] }
        }
      }
      return pkg
    })

    onPackagesChange(updatedPackages)
    setShowQuestionDialog(false)
    setEditingQuestion(null)

    toast({
      title: "تم حفظ السؤال",
      description: "تم حفظ السؤال بنجاح",
    })
  }

  const deleteQuestion = (packageId: string, questionId: string) => {
    const updatedPackages = packages.map((pkg) => {
      if (pkg.id === packageId) {
        return {
          ...pkg,
          questions: pkg.questions.filter((q) => q.id !== questionId),
        }
      }
      return pkg
    })

    onPackagesChange(updatedPackages)
    toast({
      title: "تم حذف السؤال",
      description: "تم حذف السؤال بنجاح",
    })
  }

  const editQuestion = (question: Question) => {
    setEditingQuestion({ ...question })
    setShowQuestionDialog(true)
  }

  const handleFileUpload = (type: "image" | "video" | "audio", event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !editingQuestion) return

    const maxSize = type === "image" ? 5 * 1024 * 1024 : type === "video" ? 50 * 1024 * 1024 : 20 * 1024 * 1024
    const allowedTypes = {
      image: ["image/"],
      video: ["video/"],
      audio: ["audio/"],
    }

    if (!allowedTypes[type].some((allowedType) => file.type.startsWith(allowedType))) {
      toast({
        title: "نوع ملف غير صحيح",
        description: `يرجى اختيار ملف ${type === "image" ? "صورة" : type === "video" ? "فيديو" : "صوتي"} صحيح`,
        variant: "destructive",
      })
      return
    }

    if (file.size > maxSize) {
      toast({
        title: "الملف كبير جداً",
        description: `يرجى اختيار ملف أصغر من ${maxSize / (1024 * 1024)} ميجابايت`,
        variant: "destructive",
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setEditingQuestion({
        ...editingQuestion,
        [type]: result,
      })
      toast({
        title: "تم رفع الملف",
        description: `تم رفع ${type === "image" ? "الصورة" : type === "video" ? "الفيديو" : "الملف الصوتي"} بنجاح`,
      })
    }
    reader.readAsDataURL(file)
  }

  const getCategoryPackages = (categoryId: string) => {
    return packages.filter((pkg) => pkg.categoryId === categoryId)
  }

  const getPackageQuestions = (packageId: string) => {
    const pkg = packages.find((p) => p.id === packageId)
    return pkg?.questions || []
  }

  const exportData = () => {
    const exportData = {
      categories,
      packages,
      exportDate: new Date().toISOString(),
      version: "1.0.0",
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `qa3da-data-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "تم التصدير",
      description: "تم تصدير البيانات بنجاح",
    })
  }

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string)

        if (importedData.categories) {
          onCategoriesChange(importedData.categories)
        }

        if (importedData.packages) {
          onPackagesChange(importedData.packages)
        }

        toast({
          title: "تم الاستيراد",
          description: "تم استيراد البيانات بنجاح",
        })
      } catch (error) {
        toast({
          title: "خطأ في الاستيراد",
          description: "فشل في قراءة الملف أو تحليله",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold">لوحة تحكم الراوي</h2>
          <Badge variant="secondary">
            {categories.length} فئة • {packages.length} باقة
          </Badge>
          {hasUnsavedChanges && (
            <Badge variant="destructive" className="animate-pulse">
              تغييرات غير محفوظة
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          {hasUnsavedChanges && (
            <Button onClick={saveData} className="bg-green-600 hover:bg-green-700">
              <Save className="w-4 h-4 ml-2" />
              حفظ التغييرات
            </Button>
          )}

          <Button onClick={exportData} variant="outline" size="sm">
            <Download className="w-4 h-4 ml-2" />
            تصدير البيانات
          </Button>

          <input ref={fileInputRef} type="file" accept=".json" onChange={importData} className="hidden" />
          <Button onClick={() => fileInputRef.current?.click()} variant="outline" size="sm">
            <Upload className="w-4 h-4 ml-2" />
            استيراد البيانات
          </Button>

          <Button
            onClick={() => {
              if (hasUnsavedChanges) {
                setShowSaveWarning(true)
              } else {
                window.history.back()
              }
            }}
            variant="outline"
            size="sm"
          >
            العودة
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-2 bg-muted p-1 rounded-lg">
        <Button
          variant={currentView === "categories" ? "default" : "ghost"}
          onClick={() => setCurrentView("categories")}
          className="flex-1"
        >
          الفئات ({categories.length})
        </Button>
        <Button
          variant={currentView === "packages" ? "default" : "ghost"}
          onClick={() => setCurrentView("packages")}
          className="flex-1"
          disabled={!selectedCategory}
        >
          الباقات ({selectedCategory ? getCategoryPackages(selectedCategory.id).length : 0})
        </Button>
        <Button
          variant={currentView === "questions" ? "default" : "ghost"}
          onClick={() => setCurrentView("questions")}
          className="flex-1"
          disabled={!selectedPackage}
        >
          الأسئلة ({selectedPackage ? getPackageQuestions(selectedPackage.id).length : 0})
        </Button>
      </div>

      {/* Categories View */}
      {currentView === "categories" && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="اسم الفئة الجديدة..."
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addCategory()}
            />
            <Button onClick={addCategory}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة فئة
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <Card
                key={category.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedCategory?.id === category.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => {
                  setSelectedCategory(category)
                  setCurrentView("packages")
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className={`w-16 h-16 rounded-lg flex items-center justify-center overflow-hidden border-2 bg-gray-100 dark:bg-gray-800`}
                      style={{ borderColor: category.color.replace("bg-", "").replace("-500", "") }}
                    >
                      {category.image && !category.image.includes("placeholder.svg") ? (
                        <img
                          src={category.image || "/placeholder.svg"}
                          alt={category.name}
                          className="w-full h-full object-cover hover:scale-110 transition-transform cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation()
                            setShowImagePreview(category.image)
                          }}
                          onError={(e) => {
                            console.error("Category image failed to load:", category.name)
                            e.currentTarget.style.display = "none"
                            const parent = e.currentTarget.parentElement
                            if (parent) {
                              parent.innerHTML = `<div class="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-500">${category.name.charAt(0)}</div>`
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-500">
                          {category.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <Input
                        value={category.name}
                        onChange={(e) => {
                          e.stopPropagation()
                          updateCategory(category.id, { name: e.target.value })
                        }}
                        className="font-medium"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        openCategorySettings(category)
                      }}
                    >
                      <Settings className="w-4 h-4 ml-2" />
                      إعدادات الفئة
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation()
                        setShowImagePreview(category.image)
                      }}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteCategory(category.id)
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="mt-3 text-sm text-muted-foreground">
                    {getCategoryPackages(category.id).length} باقة
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Packages View */}
      {currentView === "packages" && selectedCategory && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="outline" onClick={() => setCurrentView("categories")}>
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة للفئات
            </Button>
            <h3 className="text-xl font-semibold">باقات فئة: {selectedCategory.name}</h3>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="اسم الباقة الجديدة..."
              value={newPackageName}
              onChange={(e) => setNewPackageName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addPackage(selectedCategory.id)}
            />
            <Button onClick={() => addPackage(selectedCategory.id)}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة باقة
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {getCategoryPackages(selectedCategory.id).map((pkg) => (
              <Card
                key={pkg.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedPackage?.id === pkg.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => {
                  setSelectedPackage(pkg)
                  setCurrentView("questions")
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <Input
                      value={pkg.name}
                      onChange={(e) => {
                        e.stopPropagation()
                        const updatedPackages = packages.map((p) =>
                          p.id === pkg.id ? { ...p, name: e.target.value } : p,
                        )
                        onPackagesChange(updatedPackages)
                      }}
                      className="font-medium"
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        deletePackage(pkg.id)
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{pkg.questions.length} سؤال</span>
                    <div className="flex gap-1">
                      {pointLevels.map((points) => {
                        const count = pkg.questions.filter((q) => q.points === points).length
                        return (
                          <Badge key={points} variant={count > 0 ? "default" : "secondary"} className="text-xs">
                            {points}: {count}
                          </Badge>
                        )
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Questions View */}
      {currentView === "questions" && selectedPackage && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Button variant="outline" onClick={() => setCurrentView("packages")}>
              <ArrowRight className="w-4 h-4 ml-2" />
              العودة للباقات
            </Button>
            <h3 className="text-xl font-semibold">أسئلة باقة: {selectedPackage.name}</h3>
            <Button onClick={() => addQuestion(selectedPackage.id)}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة سؤال
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {getPackageQuestions(selectedPackage.id).map((question, index) => (
              <Card key={question.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">{question.points} نقطة</Badge>
                        <Badge variant={question.type === "direct" ? "default" : "secondary"}>
                          {question.type === "direct" ? "مباشر" : "مرحلي"}
                        </Badge>
                        {question.narratorControlled && <Badge variant="destructive">تحكم الراوي</Badge>}
                        {question.image && <ImageIcon className="w-4 h-4 text-blue-500" />}
                        {question.video && <Video className="w-4 h-4 text-green-500" />}
                        {question.audio && <Music className="w-4 h-4 text-purple-500" />}
                      </div>
                      <p className="font-medium mb-1">{question.text || "سؤال فارغ"}</p>
                      <p className="text-sm text-muted-foreground">الإجابة: {question.answer || "غير محددة"}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => editQuestion(question)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => deleteQuestion(selectedPackage.id, question.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {getPackageQuestions(selectedPackage.id).length === 0 && (
              <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>لا توجد أسئلة في هذه الباقة</p>
                  <Button className="mt-4" onClick={() => addQuestion(selectedPackage.id)}>
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة أول سؤال
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Category Settings Dialog */}
      <Dialog open={showCategorySettings} onOpenChange={setShowCategorySettings}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle>إعدادات الفئة</DialogTitle>
          </DialogHeader>

          {editingCategorySettings && (
            <div className="space-y-4">
              {/* اسم الفئة */}
              <div>
                <Label>اسم الفئة</Label>
                <Input
                  value={editingCategorySettings.name}
                  onChange={(e) =>
                    setEditingCategorySettings({
                      ...editingCategorySettings,
                      name: e.target.value,
                    })
                  }
                  placeholder="اسم الفئة"
                />
              </div>

              {/* صورة الفئة */}
              <div>
                <Label>صورة الفئة</Label>
                <div className="space-y-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCategoryImageUpload}
                    className="hidden"
                    id="category-settings-image"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById("category-settings-image")?.click()}
                    className="w-full"
                  >
                    <ImageIcon className="w-4 h-4 ml-2" />
                    {editingCategorySettings.image && !editingCategorySettings.image.includes("placeholder.svg")
                      ? "تغيير الصورة"
                      : "رفع صورة"}
                  </Button>

                  {/* معاينة الصورة */}
                  {editingCategorySettings.image && !editingCategorySettings.image.includes("placeholder.svg") && (
                    <div className="relative">
                      <img
                        src={editingCategorySettings.image || "/placeholder.svg"}
                        alt="معاينة"
                        className="w-full h-32 object-cover rounded border"
                      />
                      <Button
                        size="sm"
                        variant="destructive"
                        className="absolute top-2 right-2"
                        onClick={() =>
                          setEditingCategorySettings({
                            ...editingCategorySettings,
                            image: `/placeholder.svg?height=120&width=120&query=${encodeURIComponent(editingCategorySettings.name)}`,
                          })
                        }
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* لون الفئة */}
              <div>
                <Label>لون الفئة</Label>
                <Select
                  value={editingCategorySettings.color}
                  onValueChange={(value) =>
                    setEditingCategorySettings({
                      ...editingCategorySettings,
                      color: value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryColors.map((color) => (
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

              {/* أزرار الحفظ والإلغاء */}
              <div className="flex gap-2">
                <Button onClick={saveCategorySettings} className="flex-1">
                  <Save className="w-4 h-4 ml-2" />
                  حفظ الإعدادات
                </Button>
                <Button variant="outline" onClick={() => setShowCategorySettings(false)}>
                  إلغاء
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Question Dialog */}
      <Dialog open={showQuestionDialog} onOpenChange={setShowQuestionDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle>{editingQuestion?.text ? "تعديل السؤال" : "إضافة سؤال جديد"}</DialogTitle>
          </DialogHeader>

          {editingQuestion && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>نوع السؤال</Label>
                  <Select
                    value={editingQuestion.type}
                    onValueChange={(value: "direct" | "staged") =>
                      setEditingQuestion({ ...editingQuestion, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="direct">سؤال مباشر</SelectItem>
                      <SelectItem value="staged">سؤال مرحلي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>النقاط</Label>
                  <Select
                    value={editingQuestion.points.toString()}
                    onValueChange={(value) =>
                      setEditingQuestion({ ...editingQuestion, points: Number.parseInt(value) })
                    }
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
              </div>

              {/* Question Text */}
              <div>
                <Label>نص السؤال *</Label>
                <Textarea
                  value={editingQuestion.text}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, text: e.target.value })}
                  placeholder="اكتب نص السؤال هنا..."
                  rows={3}
                />
              </div>

              {/* Answer */}
              <div>
                <Label>الإجابة *</Label>
                <Textarea
                  value={editingQuestion.answer}
                  onChange={(e) => setEditingQuestion({ ...editingQuestion, answer: e.target.value })}
                  placeholder="اكتب الإجابة الصحيحة هنا..."
                  rows={2}
                />
              </div>

              {/* Media Files */}
              <div className="space-y-4">
                <Label className="text-base font-medium">الملفات المرفقة</Label>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Image Upload */}
                  <div>
                    <Label>صورة</Label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload("image", e)}
                        className="hidden"
                        id="question-image"
                      />
                      <Button
                        variant="outline"
                        onClick={() => document.getElementById("question-image")?.click()}
                        className="w-full"
                      >
                        <ImageIcon className="w-4 h-4 ml-2" />
                        {editingQuestion.image ? "تغيير الصورة" : "رفع صورة"}
                      </Button>
                      {editingQuestion.image && (
                        <div className="relative">
                          <img
                            src={editingQuestion.image || "/placeholder.svg"}
                            alt="معاينة"
                            className="w-full h-20 object-cover rounded border"
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute top-1 right-1"
                            onClick={() => setEditingQuestion({ ...editingQuestion, image: undefined })}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Video Upload */}
                  <div>
                    <Label>فيديو</Label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={(e) => handleFileUpload("video", e)}
                        className="hidden"
                        id="question-video"
                      />
                      <Button
                        variant="outline"
                        onClick={() => document.getElementById("question-video")?.click()}
                        className="w-full"
                      >
                        <Video className="w-4 h-4 ml-2" />
                        {editingQuestion.video ? "تغيير الفيديو" : "رفع فيديو"}
                      </Button>
                      {editingQuestion.video && (
                        <div className="relative">
                          <video
                            src={editingQuestion.video}
                            className="w-full h-20 object-cover rounded border"
                            controls
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute top-1 right-1"
                            onClick={() => setEditingQuestion({ ...editingQuestion, video: undefined })}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Audio Upload */}
                  <div>
                    <Label>صوت</Label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleFileUpload("audio", e)}
                        className="hidden"
                        id="question-audio"
                      />
                      <Button
                        variant="outline"
                        onClick={() => document.getElementById("question-audio")?.click()}
                        className="w-full"
                      >
                        <Music className="w-4 h-4 ml-2" />
                        {editingQuestion.audio ? "تغيير الصوت" : "رفع صوت"}
                      </Button>
                      {editingQuestion.audio && (
                        <div className="relative">
                          <audio src={editingQuestion.audio} className="w-full" controls />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute top-1 right-1"
                            onClick={() => setEditingQuestion({ ...editingQuestion, audio: undefined })}
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Staged Question Settings */}
              {editingQuestion.type === "staged" && (
                <div className="space-y-4">
                  <Label className="text-base font-medium">إعدادات السؤال المرحلي</Label>

                  {/* مدة مرحلة الاستعداد */}
                  <div>
                    <Label>مدة مرحلة الاستعداد (بالثواني)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="5"
                        max="60"
                        value={editingQuestion.stages?.preparation.duration || 10}
                        onChange={(e) =>
                          setEditingQuestion({
                            ...editingQuestion,
                            stages: {
                              ...editingQuestion.stages!,
                              preparation: {
                                ...editingQuestion.stages!.preparation,
                                duration: Math.max(5, Math.min(60, Number.parseInt(e.target.value) || 10)),
                              },
                              display: editingQuestion.stages!.display,
                              discussion: editingQuestion.stages!.discussion,
                            },
                          })
                        }
                        className="w-24"
                      />
                      <span className="text-sm text-muted-foreground">ثانية</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      المدة التي سيظهر فيها "استعدوا" قبل ظهور أزرار التحكم (5-60 ثانية)
                    </p>
                  </div>

                  {/* رسالة مرحلة الاستعداد */}
                  <div>
                    <Label>رسالة مرحلة الاستعداد</Label>
                    <Input
                      value={editingQuestion.stages?.preparation.message || "استعدوا للسؤال..."}
                      onChange={(e) =>
                        setEditingQuestion({
                          ...editingQuestion,
                          stages: {
                            ...editingQuestion.stages!,
                            preparation: {
                              ...editingQuestion.stages!.preparation,
                              message: e.target.value || "استعدوا للسؤال...",
                            },
                            display: editingQuestion.stages!.display,
                            discussion: editingQuestion.stages!.discussion,
                          },
                        })
                      }
                      placeholder="مثال: استعدوا لسؤال التاريخ..."
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      الرسالة التي ستظهر للمتسابقين أثناء مرحلة الاستعداد
                    </p>
                  </div>

                  {/* معلومات إضافية */}
                  <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
                    <h4 className="font-medium text-sm mb-2 text-blue-800 dark:text-blue-200">
                      كيفية عمل السؤال المرحلي:
                    </h4>
                    <ul className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
                      <li>• يبدأ السؤال بمرحلة الاستعداد حسب المدة المحددة</li>
                      <li>• بعدها تظهر 3 خيارات للراوي: عرض الملحق، عرض السؤال، إظهار الإجابة</li>
                      <li>• المؤقت يعد للأعلى من 00:00 ويبدأ عند عرض أول عنصر</li>
                      <li>• يمكن للراوي التحكم في المؤقت (تشغيل/إيقاف/إعادة تعيين)</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowQuestionDialog(false)}>
                  إلغاء
                </Button>
                <Button onClick={saveQuestion}>
                  <Save className="w-4 h-4 ml-2" />
                  حفظ السؤال
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Image Preview Dialog */}
      <Dialog open={!!showImagePreview} onOpenChange={() => setShowImagePreview(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>معاينة الصورة</DialogTitle>
          </DialogHeader>
          {showImagePreview && (
            <img
              src={showImagePreview || "/placeholder.svg"}
              alt="معاينة"
              className="w-full h-auto max-h-96 object-contain rounded"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* إضافة نافذة تحذير الحفظ في نهاية الكومبوننت: */}
      <Dialog open={showSaveWarning} onOpenChange={setShowSaveWarning}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-yellow-600">
              <AlertTriangle className="w-5 h-5" />
              تحذير: تغييرات غير محفوظة
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>لديك تغييرات غير محفوظة. هل تريد حفظها قبل الخروج؟</p>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  saveData()
                  setShowSaveWarning(false)
                  window.history.back()
                }}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                حفظ والخروج
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowSaveWarning(false)
                  setHasUnsavedChanges(false)
                  window.history.back()
                }}
              >
                خروج بدون حفظ
              </Button>
              <Button variant="outline" onClick={() => setShowSaveWarning(false)}>
                إلغاء
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
