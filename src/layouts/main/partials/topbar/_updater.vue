<template>
    <k-tooltip
        v-if="updateAvailable"
        content="🍾 Actualización disponible"
        placement="left"
    >
        <k-button
            neon
            color="success"
            icon="cloud-download"
            @click="update"
        />
    </k-tooltip>
</template>

<script type="module" lang="ts">
    import { defineComponent, onMounted, onUnmounted, ref } from 'vue'
    import { useRouter } from 'vue-router'

    // No se usa `virtual:pwa-register`: recarga cada pestaña en cuanto la versión
    // nueva toma el control, aunque haya sido otra pestaña la que ha actualizado.
    export default defineComponent({
        name: 'KUpdater',
        setup() {
            const router = useRouter()
            const updateAvailable = ref(false)
            // Esta pestaña sigue en la versión anterior y la nueva ya tiene el control
            let outdated = false
            let controlled = false
            let polling: ReturnType<typeof setInterval> | undefined
            let removeErrorHandler: (() => void) | undefined

            const update = async () => {
                const registration =
                    await navigator.serviceWorker.getRegistration()
                const waiting = registration?.waiting
                if (!waiting) return window.location.reload()

                waiting.addEventListener('statechange', () => {
                    if (waiting.state === 'activated') window.location.reload()
                })
                waiting.postMessage({ type: 'SKIP_WAITING' })
            }

            const onControllerChange = () => {
                // La primera instalación también lo dispara si usa `clientsClaim`
                if (controlled) {
                    outdated = true
                    updateAvailable.value = true
                }
                controlled = true
            }

            const watchInstall = (worker: ServiceWorker | null) => {
                worker?.addEventListener('statechange', () => {
                    if (
                        worker.state === 'installed' &&
                        navigator.serviceWorker.controller
                    ) {
                        updateAvailable.value = true
                    }
                })
            }

            onMounted(async () => {
                if (!('serviceWorker' in navigator)) return

                controlled = !!navigator.serviceWorker.controller
                navigator.serviceWorker.addEventListener(
                    'controllerchange',
                    onControllerChange
                )

                // En una pestaña anterior, las pantallas aún no cargadas ya no existen
                removeErrorHandler = router.onError((_error, to) => {
                    if (!outdated) return
                    window.history.pushState(
                        null,
                        '',
                        router.resolve(to.fullPath).href
                    )
                    window.location.reload()
                })

                const registration = await navigator.serviceWorker
                    .register('/sw.js', { scope: '/' })
                    .catch(() => null)
                if (!registration) return

                if (registration.waiting) updateAvailable.value = true
                watchInstall(registration.installing)
                registration.addEventListener('updatefound', () =>
                    watchInstall(registration.installing)
                )

                polling = setInterval(() => {
                    registration.update().catch(() => {})
                }, 60000)
            })

            onUnmounted(() => {
                if (polling) clearInterval(polling)
                removeErrorHandler?.()
                navigator.serviceWorker?.removeEventListener(
                    'controllerchange',
                    onControllerChange
                )
            })

            return { update, updateAvailable }
        }
    })
</script>

<style scoped></style>
