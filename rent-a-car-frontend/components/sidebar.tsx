"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { CarGoLogoNew } from "@/components/cargo-logo-new"
import { SidebarUserDropdown } from "@/components/sidebar-user-dropdown"
import {
  Car,
  Users,
  UserCheck,
  ClipboardCheck,
  FileText,
  BarChart3,
  Settings,
  Home,
  Truck,
  Tag,
  Fuel,
  ChevronDown,
  ChevronRight,
} from "lucide-react"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  {
    name: "Catálogos",
    icon: Settings,
    children: [
      { name: "Tipos de Vehículos", href: "/catalogos/tipos-vehiculos", icon: Truck },
      { name: "Marcas", href: "/catalogos/marcas", icon: Tag },
      { name: "Modelos", href: "/catalogos/modelos", icon: Car },
      { name: "Tipos de Combustible", href: "/catalogos/combustibles", icon: Fuel },
    ],
  },
  { name: "Vehículos", href: "/vehiculos", icon: Car },
  { name: "Clientes", href: "/clientes", icon: Users },
  { name: "Empleados", href: "/empleados", icon: UserCheck },
  { name: "Inspecciones", href: "/inspecciones", icon: ClipboardCheck },
  { name: "Rentas", href: "/rentas", icon: FileText },
  { name: "Reportes", href: "/reportes", icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  const [catalogsExpanded, setCatalogsExpanded] = useState(true)

  return (
    <div className="flex h-full w-64 flex-col bg-card border-r border-border">
      <div className="flex h-16 items-center px-6 border-b border-border">
        <div className="flex items-center gap-3">
          <CarGoLogoNew size={32} />
          <span className="text-xl font-bold text-foreground">CarGo!</span>
        </div>
      </div>

      <nav className="flex-1 flex flex-col">
        <div className="flex-1 space-y-1 px-3 py-4">
          {navigation.map((item) => {
            if (item.children) {
              return (
                <div key={item.name} className="space-y-1">
                  <button
                    onClick={() => setCatalogsExpanded(!catalogsExpanded)}
                    className="flex w-full items-center px-3 py-4 text-base font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-md transition-colors"
                  >
                    <item.icon className="mr-3 h-5 w-5" />
                    {item.name}
                    {catalogsExpanded ? (
                      <ChevronDown className="ml-auto h-4 w-4" />
                    ) : (
                      <ChevronRight className="ml-auto h-4 w-4" />
                    )}
                  </button>
                  {catalogsExpanded && (
                    <div className="ml-6 space-y-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.href}
                          className={cn(
                            "flex items-center px-3 py-3 text-sm font-medium rounded-md transition-colors",
                            pathname === child.href
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                          )}
                        >
                          <child.icon className="mr-3 h-4 w-4" />
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            }

            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center px-3 py-4 text-base font-medium rounded-md transition-colors",
                  pathname === item.href
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            )
          })}
        </div>
        
        {/* Sección de usuario en la parte inferior */}
        <div className="border-t border-border p-3">
          <SidebarUserDropdown />
        </div>
      </nav>
    </div>
  )
}
