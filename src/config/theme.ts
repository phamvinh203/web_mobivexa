import { createTheme } from '@mui/material/styles'
import { BRAND } from './brand'

export const theme = createTheme({
  palette: {
    primary: { main: BRAND.teal, dark: BRAND.tealHover, contrastText: BRAND.ink },
    error: { main: BRAND.danger },
    info: { main: BRAND.blue },
    warning: { main: BRAND.gold },
    text: { primary: BRAND.ink, secondary: BRAND.slate },
    background: { default: BRAND.paper, paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif",
    h5: { fontWeight: 700, color: BRAND.ink },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { paddingBlock: 10 } },
    },
  },
})
