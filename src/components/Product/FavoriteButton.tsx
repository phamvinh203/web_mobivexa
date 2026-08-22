import type { SxProps, Theme } from '@mui/material/styles'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import ToggleIconButton from '../common/ToggleIconButton'
import { useFavoriteIds, useToggleFavorite } from '../../hooks/useFavorites'

interface FavoriteButtonProps {
  productId: string
  size?: 'small' | 'medium' | 'large'
  sx?: SxProps<Theme>
}

/**
 * Nút tim. Tự đọc trạng thái từ cache ids nên chỗ gọi chỉ cần truyền productId —
 * không phải luồn prop `isFavorite` qua từng cấp component.
 */
export default function FavoriteButton({ productId, size, sx }: FavoriteButtonProps) {
  const favoriteIds = useFavoriteIds()
  const { toggleFavorite, isPending } = useToggleFavorite()
  const isFavorite = favoriteIds.has(productId)

  return (
    <ToggleIconButton
      active={isFavorite}
      label="Thêm vào yêu thích"
      activeLabel="Bỏ khỏi yêu thích"
      icon={FavoriteBorderRoundedIcon}
      activeIcon={FavoriteRoundedIcon}
      activeColor="error.main"
      onToggle={() => toggleFavorite(productId, isFavorite)}
      disabled={isPending}
      size={size}
      sx={sx}
    />
  )
}
