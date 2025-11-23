"use client"

import { User, LogOut, ChevronDown, Settings } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

export function SidebarUserDropdown() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  const handleLogout = async () => {
    try {
      console.log('🔄 Intentando cerrar sesión desde sidebar...')
      await logout()
      console.log('✅ Sesión cerrada exitosamente desde sidebar')
      setIsOpen(false)
    } catch (error) {
      console.error('❌ Error during logout from sidebar:', error)
    }
  }

  const handleSettings = () => {
    router.push('/ajustes')
    setIsOpen(false)
  }

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        onClick={() => {
          console.log('🔍 Click en usuario del sidebar, estado actual:', isOpen)
          setIsOpen(!isOpen)
          console.log('🔄 Estado después del click:', !isOpen)
        }}
        className="flex w-full items-center gap-3 px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
      >
        <User className="h-5 w-5" />
        <span className="flex-1 text-left">
          {user ? user.nombre : 'Usuario'}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-gray-200 shadow-lg rounded-md z-[9999]">
          <div className="p-3">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">
                {user ? user.nombre : 'Usuario de Prueba'}
              </p>
              <p className="text-xs leading-none text-muted-foreground">
                {user ? user.email : 'usuario@prueba.com'}
              </p>
            </div>
          </div>
          <div className="border-t border-gray-200"></div>
          <button
            onClick={handleSettings}
            className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
          >
            <Settings className="h-4 w-4" />
            Ajustes
          </button>
          <div className="border-t border-gray-200"></div>
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
