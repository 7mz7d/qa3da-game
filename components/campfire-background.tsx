"use client"

import { useEffect, useState } from "react"

interface CampfireBackgroundProps {
  intensity?: number
  speed?: number
}

export function CampfireBackground({ intensity = 75, speed = 50 }: CampfireBackgroundProps) {
  const [flames, setFlames] = useState<Array<{ id: number; delay: number; size: number }>>([])

  useEffect(() => {
    // إنشاء ألسنة اللهب
    const flameCount = Math.floor((intensity / 100) * 12) + 3
    const newFlames = Array.from({ length: flameCount }, (_, i) => ({
      id: i,
      delay: Math.random() * 2,
      size: 0.5 + Math.random() * 0.8,
    }))
    setFlames(newFlames)
  }, [intensity])

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none">
      {/* خلفية ليلية متدرجة */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-950 via-purple-950 to-gray-900" />

      {/* النجوم */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 60}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* القمر */}
      <div className="absolute top-10 right-10 w-16 h-16 bg-yellow-100 rounded-full shadow-lg opacity-80" />

      {/* النار المركزية */}
      <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2">
        {/* الحطب */}
        <div className="relative">
          <div className="w-32 h-4 bg-amber-900 rounded-full transform rotate-12 absolute bottom-0 left-4" />
          <div className="w-28 h-4 bg-amber-800 rounded-full transform -rotate-12 absolute bottom-0 right-4" />
          <div className="w-24 h-3 bg-amber-900 rounded-full transform rotate-6 absolute bottom-1 left-8" />
        </div>

        {/* ألسنة اللهب */}
        <div className="relative flex items-end justify-center">
          {flames.map((flame) => (
            <div
              key={flame.id}
              className="flame-animation"
              style={{
                animationDelay: `${flame.delay}s`,
                animationDuration: `${2 - speed / 100}s`,
                transform: `scale(${flame.size})`,
              }}
            >
              <div className="w-8 h-16 bg-gradient-to-t from-red-600 via-orange-500 to-yellow-400 rounded-full blur-sm opacity-80" />
            </div>
          ))}
        </div>

        {/* الجمر */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-20 h-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-red-500 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            />
          ))}
        </div>

        {/* الدخان */}
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="smoke-animation"
              style={{
                animationDelay: `${i * 0.5}s`,
                left: `${-10 + i * 5}px`,
              }}
            >
              <div className="w-4 h-8 bg-gray-400 rounded-full opacity-20 blur-md" />
            </div>
          ))}
        </div>
      </div>

      {/* ظلال الأصدقاء */}
      <div className="absolute bottom-0 left-1/4 transform -translate-x-1/2">
        <div className="w-16 h-32 bg-black opacity-30 rounded-t-full transform skew-x-12" />
      </div>
      <div className="absolute bottom-0 right-1/4 transform translate-x-1/2">
        <div className="w-20 h-28 bg-black opacity-25 rounded-t-full transform -skew-x-6" />
      </div>
      <div className="absolute bottom-0 left-1/6">
        <div className="w-12 h-24 bg-black opacity-20 rounded-t-full transform skew-x-6" />
      </div>

      {/* الأشجار في الخلفية */}
      <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black/40 to-transparent" />
      <div className="absolute bottom-0 left-10">
        <div className="w-2 h-24 bg-gray-800 opacity-60" />
        <div className="w-16 h-16 bg-gray-800 opacity-40 rounded-full -mt-8 -ml-7" />
      </div>
      <div className="absolute bottom-0 right-16">
        <div className="w-3 h-32 bg-gray-800 opacity-50" />
        <div className="w-20 h-20 bg-gray-800 opacity-30 rounded-full -mt-10 -ml-8" />
      </div>

      {/* CSS للحركات */}
      <style jsx>{`
        .flame-animation {
          animation: flicker infinite ease-in-out;
        }

        .smoke-animation {
          animation: smoke 4s infinite ease-out;
        }

        @keyframes flicker {
          0%,
          100% {
            transform: scaleY(1) scaleX(1);
            opacity: 0.8;
          }
          25% {
            transform: scaleY(1.1) scaleX(0.9);
            opacity: 0.9;
          }
          50% {
            transform: scaleY(0.9) scaleX(1.1);
            opacity: 0.7;
          }
          75% {
            transform: scaleY(1.2) scaleX(0.8);
            opacity: 0.85;
          }
        }

        @keyframes smoke {
          0% {
            transform: translateY(0) scale(0.5);
            opacity: 0.3;
          }
          50% {
            transform: translateY(-20px) scale(0.8);
            opacity: 0.1;
          }
          100% {
            transform: translateY(-40px) scale(1);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  )
}
