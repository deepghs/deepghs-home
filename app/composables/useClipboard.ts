import type { Toast } from '@nuxt/ui/composables'
import { refAutoReset } from '@vueuse/core'

export const useClipboard = () => {
  const copied = refAutoReset(false, 1500)
  const toast = useToast()

  async function copy(source: string, successToast?: Partial<Toast>) {
    try {
      await navigator.clipboard.writeText(source)
    } catch {
      copied.value = false
      return false
    }

    copied.value = true
    if (successToast) toast.add(successToast)
    return true
  }

  return {
    copy,
    copied: readonly(copied)
  }
}
