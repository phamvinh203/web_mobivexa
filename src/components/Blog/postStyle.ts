import type MuiSvgIcon from '@mui/material/SvgIcon'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import MemoryRoundedIcon from '@mui/icons-material/MemoryRounded'
import MenuBookRoundedIcon from '@mui/icons-material/MenuBookRounded'
import type { PostTag } from '../../mocks/posts'

type SvgIconComponent = typeof MuiSvgIcon

export const POST_TAG_STYLE: Record<PostTag, { icon: SvgIconComponent; gradient: string; color: string }> = {
  'khuyen-mai': { icon: LocalOfferRoundedIcon, gradient: 'linear-gradient(135deg, #E06868 0%, #8C2626 100%)', color: '#D64545' },
  'tin-cong-nghe': { icon: MemoryRoundedIcon, gradient: 'linear-gradient(135deg, #4A8FE0 0%, #1B3F73 100%)', color: '#2F6FBF' },
  'huong-dan': { icon: MenuBookRoundedIcon, gradient: 'linear-gradient(135deg, #00BFA6 0%, #00655A 100%)', color: '#00A892' },
}
