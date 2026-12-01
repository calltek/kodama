<template>
    <component
        :is="iconComponent"
        v-if="iconComponent"
        :class="classes"
        :style="style"
        :fill="fillColor"
        aria-hidden="true"
    />
    <span v-else :class="classes" :style="style" aria-hidden="true"></span>
</template>

<script lang="ts">
    import { defineComponent, computed, PropType, StyleValue } from 'vue'
    import { colors } from '@/helpers/utils'
    import { resolveIcon, normalizeIconName } from '@/helpers/icons'

    export default defineComponent({
        name: 'KIcon',
        autoload: true,
        props: {
            icon: {
                type: String as PropType<string>,
                required: true,
                description:
                    'Nombre del icono de Lucide (https://lucide.dev/icons), por ejemplo `trash-2`'
            },
            type: {
                type: String as PropType<'fas' | 'fal' | 'fad' | 'far' | 'fab'>,
                default: '',
                description:
                    'Obsoleto. Lucide solo tiene un estilo (contorno); se ignora. Con `fas` y los iconos `star`/`star-half` se pinta relleno.'
            },
            fill: {
                type: Boolean,
                default: false,
                description: 'Rellena el icono con el color actual'
            },
            size: {
                type: Number,
                default: 0,
                description: 'Tamaño del icono'
            },
            spin: {
                type: Boolean,
                default: false,
                description: 'Animación de rotación'
            },
            color: {
                type: String,
                control: { type: 'inline-radio' },
                options: colors,
                validator: (val: string) => colors.includes(val) || val === '',
                default: '',
                description: 'Color del icono'
            }
        },
        setup(props) {
            const iconComponent = computed(() => resolveIcon(props.icon))

            const style = computed((): StyleValue => {
                const style: StyleValue = {}

                if (props.size > 0) {
                    style['font-size'] = props.size + 'px'
                }

                return style
            })

            // Lucide solo trae contorno: el relleno se pide con `fill` o, por
            // compatibilidad, con `type="fas"` en las estrellas.
            const fillColor = computed(() => {
                const name = normalizeIconName(props.icon)
                const solidStar =
                    props.type === 'fas' && (name === 'star' || name === 'star-half')

                return props.fill || solidStar ? 'currentColor' : 'none'
            })

            const classes = computed(() => {
                let classes: string[] = ['k-icon']

                if (props.spin) {
                    classes.push('k-icon-spin')
                }

                if (props.color === 'white') {
                    classes.push('text-white')
                } else if (props.color === 'black') {
                    classes.push('text-black')
                } else if (props.color === 'gray') {
                    classes.push('text-gray-300 ')
                } else if (props.color === 'primary') {
                    classes.push('text-primary')
                } else if (props.color === 'secondary') {
                    classes.push('text-secondary')
                } else if (props.color === 'success') {
                    classes.push('text-success')
                } else if (props.color === 'warning') {
                    classes.push('text-warning ')
                } else if (props.color === 'danger') {
                    classes.push('text-danger ')
                } else if (props.color === 'info') {
                    classes.push('text-info')
                }

                return classes
            })

            return { classes, style, iconComponent, fillColor }
        }
    })
</script>
