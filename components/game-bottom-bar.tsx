"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Crown, Users, Zap, Phone, Shield, Edit, Plus, Minus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

interface GameBottomBarProps {
  teams: Team[]
  currentTurn: number
  onTeamsChange: (teams: Team[]) => void
  onCurrentTurnChange: (turn: number) => void
  isNarratorMode?: boolean
}

export function GameBottomBar({
  teams,
  currentTurn,
  onTeamsChange,
  onCurrentTurnChange,
  isNarratorMode = false,
}: GameBottomBarProps) {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [editingScore, setEditingScore] = useState<string>("")
  const [showScoreEdit, setShowScoreEdit] = useState(false)
  const { toast } = useToast()

  const handleTeamClick = (team: Team) => {
    setSelectedTeam(team)
    setEditingScore(team.score.toString())
  }

  const updateTeamScore = (teamId: string, newScore: number) => {
    const updatedTeams = teams.map((team) => (team.id === teamId ? { ...team, score: Math.max(0, newScore) } : team))
    onTeamsChange(updatedTeams)

    const teamName = teams.find((t) => t.id === teamId)?.name
    toast({
      title: "تم تحديث النقاط",
      description: `تم تحديث نقاط ${teamName} إلى ${Math.max(0, newScore)}`,
    })
  }

  const adjustScore = (teamId: string, adjustment: number) => {
    const team = teams.find((t) => t.id === teamId)
    if (team) {
      updateTeamScore(teamId, team.score + adjustment)
    }
  }

  const saveScoreEdit = () => {
    if (selectedTeam) {
      const newScore = Number.parseInt(editingScore) || 0
      updateTeamScore(selectedTeam.id, newScore)
      setShowScoreEdit(false)
    }
  }

  const nextTurn = () => {
    const nextTurnIndex = (currentTurn + 1) % teams.length
    onCurrentTurnChange(nextTurnIndex)
    toast({
      title: "تم تغيير الدور",
      description: `الدور الآن للفريق: ${teams[nextTurnIndex]?.name}`,
    })
  }

  const getPowerUpIcon = (type: string) => {
    switch (type) {
      case "callFriend":
        return <Phone className="w-3 h-3" />
      case "doubleAnswer":
        return <Zap className="w-3 h-3" />
      case "trap":
        return <Shield className="w-3 h-3" />
      default:
        return null
    }
  }

  const getPowerUpName = (type: string) => {
    switch (type) {
      case "callFriend":
        return "اتصال بصديق"
      case "doubleAnswer":
        return "إجابة مضاعفة"
      case "trap":
        return "فخ"
      default:
        return ""
    }
  }

  // الحصول على لون الخلفية من الكلاس
  const getBackgroundColor = (bgClass: string) => {
    const colorMap: { [key: string]: string } = {
      "bg-red-500": "#ef4444",
      "bg-blue-500": "#3b82f6",
      "bg-green-500": "#22c55e",
      "bg-yellow-500": "#eab308",
      "bg-purple-500": "#a855f7",
      "bg-pink-500": "#ec4899",
      "bg-orange-500": "#f97316",
      "bg-teal-500": "#14b8a6",
      "bg-indigo-500": "#6366f1",
      "bg-cyan-500": "#06b6d4",
      "bg-gray-500": "#6b7280",
    }
    return colorMap[bgClass] || "#6b7280"
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-t p-2 z-40">
        <div className="max-w-7xl mx-auto">
          {/* شريط واحد يحتوي على الدور الحالي والفرق والمطور */}
          <div className="flex items-center gap-3">
            {/* مربع الدور الحالي - أقصى اليسار */}
            <Card className="bg-yellow-500/20 border-yellow-500 border-2 flex-shrink-0">
              <CardContent className="p-2 flex items-center gap-2">
                <Crown className="w-4 h-4 text-yellow-600" />
                <div className="flex flex-col">
                  <span className="text-xs font-bold">الدور الحالي:</span>
                  <span className="text-sm font-bold">{teams[currentTurn]?.name}</span>
                </div>
                {isNarratorMode && (
                  <Button size="sm" variant="outline" onClick={nextTurn} className="h-6 px-2 text-xs bg-transparent">
                    التالي
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* شريط الفرق */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
              {teams.map((team, index) => {
                const isCurrentTeam = index === currentTurn
                const bgColor = getBackgroundColor(team.backgroundColor)

                return (
                  <Dialog key={team.id}>
                    <DialogTrigger asChild>
                      <Card
                        className={`cursor-pointer transition-all duration-300 hover:shadow-md ${
                          isCurrentTeam ? "ring-2 ring-yellow-400 shadow-md" : ""
                        }`}
                        style={{
                          backgroundColor: bgColor,
                          borderColor: bgColor,
                          borderWidth: "2px",
                        }}
                        onClick={() => handleTeamClick(team)}
                      >
                        <CardContent className="p-2 relative flex items-center gap-2">
                          {/* صورة الفريق - على اليمين ومربعة */}
                          <div className="w-10 h-10 rounded-md flex items-center justify-center bg-white/20 flex-shrink-0">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={team.avatar || "/placeholder.svg"} />
                              <AvatarFallback className="text-white font-bold text-sm bg-transparent">
                                {team.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                          </div>

                          {/* اسم الفريق - في المنتصف */}
                          <div className="flex-1 text-center">
                            <h4 className="font-bold text-sm text-white truncate" title={team.name}>
                              {team.name}
                            </h4>
                          </div>

                          {/* النقاط - على اليسار */}
                          <div className="flex-shrink-0">
                            <Badge
                              variant="secondary"
                              className="text-sm font-bold px-2 py-1 bg-white/90 text-gray-800"
                            >
                              {team.score}
                            </Badge>
                          </div>

                          {/* مؤشر الدور الحالي */}
                          {isCurrentTeam && (
                            <Crown className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-3 h-3 text-yellow-400 fill-yellow-300" />
                          )}
                        </CardContent>
                      </Card>
                    </DialogTrigger>

                    {/* نافذة تفاصيل الفريق */}
                    <DialogContent className="max-w-md" dir="rtl">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: bgColor }}
                          >
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={team.avatar || "/placeholder.svg"} />
                              <AvatarFallback className="text-white font-bold bg-transparent">
                                {team.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div>
                            <h3 className="text-xl font-bold">{team.name}</h3>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-sm">
                                {team.score} نقطة
                              </Badge>
                              {index === currentTurn && (
                                <Badge variant="default" className="text-xs bg-yellow-500">
                                  الدور الحالي
                                </Badge>
                              )}
                            </div>
                          </div>
                        </DialogTitle>
                      </DialogHeader>

                      <div className="space-y-4">
                        {/* تعديل النقاط للراوي */}
                        {isNarratorMode && (
                          <div>
                            <h4 className="font-bold mb-2 flex items-center gap-2">
                              <Edit className="w-4 h-4" />
                              تعديل النقاط
                            </h4>
                            <div className="flex items-center gap-2 mb-2">
                              <Button size="sm" variant="outline" onClick={() => adjustScore(team.id, -100)}>
                                <Minus className="w-3 h-3" />
                                100
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => adjustScore(team.id, -50)}>
                                <Minus className="w-3 h-3" />
                                50
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => adjustScore(team.id, -10)}>
                                <Minus className="w-3 h-3" />
                                10
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => adjustScore(team.id, 10)}>
                                <Plus className="w-3 h-3" />
                                10
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => adjustScore(team.id, 50)}>
                                <Plus className="w-3 h-3" />
                                50
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => adjustScore(team.id, 100)}>
                                <Plus className="w-3 h-3" />
                                100
                              </Button>
                            </div>
                            <div className="flex items-center gap-2">
                              {!showScoreEdit ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setShowScoreEdit(true)}
                                  className="w-full"
                                >
                                  <Edit className="w-3 h-3 ml-1" />
                                  تعديل مخصص
                                </Button>
                              ) : (
                                <>
                                  <Input
                                    type="number"
                                    value={editingScore}
                                    onChange={(e) => setEditingScore(e.target.value)}
                                    className="flex-1"
                                    placeholder="النقاط الجديدة"
                                  />
                                  <Button size="sm" onClick={saveScoreEdit}>
                                    حفظ
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => setShowScoreEdit(false)}>
                                    إلغاء
                                  </Button>
                                </>
                              )}
                            </div>
                          </div>
                        )}

                        {/* الأعضاء */}
                        {team.players.length > 0 && (
                          <div>
                            <h4 className="font-bold mb-2 flex items-center gap-2">
                              <Users className="w-4 h-4" />
                              أعضاء الفريق ({team.players.length})
                            </h4>
                            <div className="space-y-1 max-h-32 overflow-y-auto">
                              {team.players.map((player, index) => (
                                <div key={index} className="text-sm p-2 bg-muted rounded">
                                  {player}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* القوى الخاصة */}
                        <div>
                          <h4 className="font-bold mb-2 flex items-center gap-2">
                            <Zap className="w-4 h-4" />
                            القوى الخاصة
                          </h4>
                          <div className="grid grid-cols-1 gap-2">
                            {Object.entries(team.powerUps).map(([type, count]) => (
                              <div key={type} className="flex items-center justify-between p-2 bg-muted rounded">
                                <div className="flex items-center gap-2">
                                  {getPowerUpIcon(type)}
                                  <span className="text-sm">{getPowerUpName(type)}</span>
                                </div>
                                <Badge variant="secondary" className="text-xs">
                                  {count}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                )
              })}
            </div>

            {/* اسم المطور - أقصى اليمين */}
            <div className="flex-shrink-0">
              <Badge
                variant="outline"
                className="bg-black/20 backdrop-blur-sm text-white border-white/30 text-xs px-3 py-1"
              >
                dev: @7mz7d
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* مساحة فارغة لتجنب تداخل المحتوى مع الشريط السفلي */}
      <div className="h-20" />
    </>
  )
}
