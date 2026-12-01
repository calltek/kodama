import { shallowRef } from 'vue'
import type { Component } from 'vue'
import { legacyIconMap } from './icon-map'

type LucideModule = Record<string, Component>

/** Clases de Font Awesome que acompañan al nombre y que Lucide no necesita. */
const FA_MODIFIERS = new Set([
    'fas',
    'far',
    'fal',
    'fad',
    'fab',
    'fat',
    'fa',
    'fa-solid',
    'fa-regular',
    'fa-light',
    'fa-duotone',
    'fa-brands',
    'fa-thin',
    'fa-sharp',
    'fa-fw',
    'fa-spin',
    'fa-pulse'
])

const warned = new Set<string>()

/**
 * Lucide se carga en un chunk aparte (≈700 KB sin comprimir): así no engorda el paquete
 * principal de la app (el precache de la PWA falla con ficheros de más de 2 MiB). La carga
 * empieza al importar kodama y los iconos aparecen en cuanto llega el chunk.
 */
const lucide = shallowRef<LucideModule | null>(null)
let loading: Promise<void> | null = null

export const loadIcons = (): Promise<void> => {
    if (!loading) {
        loading = import('@lucide/vue').then((module) => {
            lucide.value = module as unknown as LucideModule
        })
    }

    return loading
}

loadIcons()

const toPascalCase = (name: string): string =>
    name
        .split('-')
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join('')

/**
 * Normaliza lo que llega en la prop `icon`: acepta el nombre limpio (`trash-2`), con
 * prefijo antiguo (`fa-trash-can`) o con clases completas (`far fa-truck-fast`).
 */
export const normalizeIconName = (value: string): string => {
    const tokens = String(value || '')
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter((token) => token && !FA_MODIFIERS.has(token))

    const name = tokens[tokens.length - 1] || ''
    return name.startsWith('fa-') ? name.slice(3) : name
}

/**
 * Resuelve un nombre de icono a su componente de Lucide.
 * Orden: tabla de compatibilidad con Font Awesome → nombre de Lucide.
 * Devuelve `null` mientras Lucide se está cargando y, una vez cargado, si el nombre no
 * existe (avisa una sola vez por nombre). Es reactivo: los iconos aparecen al terminar la carga.
 */
export const resolveIcon = (value: string): Component | null => {
    const name = normalizeIconName(value)
    const icons = lucide.value

    if (!name || !icons) return null

    const legacy = legacyIconMap[name]
    const component = (legacy && icons[toPascalCase(legacy)]) || icons[toPascalCase(name)]

    if (!component && !warned.has(name)) {
        warned.add(name)
        console.warn(`[kodama] Icono "${value}" no encontrado en Lucide (https://lucide.dev/icons).`)
    }

    return component || null
}
