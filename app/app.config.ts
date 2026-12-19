export default defineAppConfig({
  ui: {
    colors: {
      primary: 'brand',
      secondary: 'pink',
      neutral: 'slate'
    },
    button: {
      compoundVariants: [{
        color: 'primary',
        variant: 'solid',
        class: 'hover:bg-primary-800 active:bg-primary-900 dark:hover:bg-primary-100 dark:active:bg-primary-300'
      }]
    },
    navigationMenu: {
      compoundVariants: [{
        color: 'primary',
        variant: 'pill',
        active: true,
        class: {
          link: 'before:bg-primary-50 dark:before:bg-primary/10'
        }
      }]
    }
  }
})
