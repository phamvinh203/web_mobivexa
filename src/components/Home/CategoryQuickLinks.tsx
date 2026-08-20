import { Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import { CATEGORIES } from '../../mocks/categories'
import { BRAND } from '../../config/brand'
import SmartphoneRoundedIcon from '@mui/icons-material/SmartphoneRounded'
import LaptopMacRoundedIcon from '@mui/icons-material/LaptopMacRounded'
import TabletMacRoundedIcon from '@mui/icons-material/TabletMacRounded'
import WatchRoundedIcon from '@mui/icons-material/WatchRounded'
import HeadphonesRoundedIcon from '@mui/icons-material/HeadphonesRounded'
import type MuiSvgIcon from '@mui/material/SvgIcon'

type SvgIconComponent = typeof MuiSvgIcon

const CATEGORY_ICON: Record<string, SvgIconComponent> = {
  phone: SmartphoneRoundedIcon,
  laptop: LaptopMacRoundedIcon,
  tablet: TabletMacRoundedIcon,
  watch: WatchRoundedIcon,
  accessory: HeadphonesRoundedIcon,
}

export default function CategoryQuickLinks() {
  return (
    <Container sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: { xs: 'flex-start', sm: 'center' }, gap: { xs: 3, sm: 5 } }}>
        {CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICON[category.id]
          return (
            <Box
              key={category.id}
              component={RouterLink}
              to={`/danh-muc/${category.id}`}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1,
                width: 88,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: BRAND.paper,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color .2s',
                  '&:hover': { bgcolor: '#E4F8F4' },
                }}
              >
                <Icon sx={{ color: BRAND.teal, fontSize: 28 }} />
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'center' }}>
                {category.name}
              </Typography>
            </Box>
          )
        })}
      </Box>
    </Container>
  )
}
