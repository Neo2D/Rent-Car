"use client"

import { User, LogOut, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { useState, useRef, useEffect } from "react"

export function SimpleDropdown() {
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const handleLogout = async () => {
    try {
      console.log('🔄 Intentando cerrar sesión...')
      await logout()
      console.log('✅ Sesión cerrada exitosamente')
      setIsOpen(false)
    } catch (error) {
      console.error('❌ Error during logout:', error)
    }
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
    <div className="relative" ref={dropdownRef}>
      <Button 
        variant="ghost" 
        className="flex items-center gap-2 hover:bg-accent"
        onClick={() => {
          console.log('🔍 Click en botón del dropdown, estado actual:', isOpen)
          setIsOpen(!isOpen)
          console.log('🔄 Estado después del click:', !isOpen)
        }}
      >
        <User className="h-4 w-4" />
        <span className="text-sm font-medium">
          {user ? user.nombre : 'Usuario'}
        </span>
        <ChevronDown className={`h-3 w-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </Button>

      {isOpen && (
        <div className="absolute bottom-full left-0 mb-2 w-56 z-[9999] bg-white border border-gray-200 shadow-lg rounded-md" style={{ display: 'block' }}>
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
            onClick={handleLogout}
            className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
