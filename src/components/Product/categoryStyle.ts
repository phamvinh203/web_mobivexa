import type MuiSvgIcon from '@mui/material/SvgIcon'
import SmartphoneRoundedIcon from '@mui/icons-material/SmartphoneRounded'
import LaptopMacRoundedIcon from '@mui/icons-material/LaptopMacRounded'
import TabletMacRoundedIcon from '@mui/icons-material/TabletMacRounded'
import WatchRoundedIcon from '@mui/icons-material/WatchRounded'
import HeadphonesRoundedIcon from '@mui/icons-material/HeadphonesRounded'
import type { ProductCategory } from '../../mocks/products'

type SvgIconComponent = typeof MuiSvgIcon

export const CATEGORY_STYLE: Record<ProductCategory, { icon: SvgIconComponent; gradient: string }> = {
  phone: { icon: SmartphoneRoundedIcon, gradient: 'linear-gradient(135deg, #00BFA6 0%, #00655A 100%)' },
  laptop: { icon: LaptopMacRoundedIcon, gradient: 'linear-gradient(135deg, #4A8FE0 0%, #1B3F73 100%)' },
  tablet: { icon: TabletMacRoundedIcon, gradient: 'linear-gradient(135deg, #E0B65C 0%, #8C6A20 100%)' },
  watch: { icon: WatchRoundedIcon, gradient: 'linear-gradient(135deg, #7A868C 0%, #2E3538 100%)' },
  accessory: { icon: HeadphonesRoundedIcon, gradient: 'linear-gradient(135deg, #E06868 0%, #8C2626 100%)' },
}
