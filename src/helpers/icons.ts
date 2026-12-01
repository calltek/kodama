import * as lucide from '@lucide/vue'
import type { Component } from 'vue'
import { legacyIconMap } from './icon-map'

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

const findComponent = (name: string): Component | null => {
    const component = (lucide as unknown as Record<string, Component>)[toPascalCase(name)]
    return component || null
}

/**
 * Resuelve un nombre de icono a su componente de Lucide.
 * Orden: tabla de compatibilidad con Font Awesome → nombre de Lucide.
 * Devuelve `null` (y avisa una sola vez por nombre) si no existe.
 */
export const resolveIcon = (value: string): Component | null => {
    const name = normalizeIconName(value)

    if (!name) return null

    const legacy = legacyIconMap[name]
    const component = (legacy && findComponent(legacy)) || findComponent(name)

    if (!component && !warned.has(name)) {
        warned.add(name)
        console.warn(`[kodama] Icono "${value}" no encontrado en Lucide (https://lucide.dev/icons).`)
    }

    return component
}
