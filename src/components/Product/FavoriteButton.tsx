import IconButton from '@mui/material/IconButton'
import type { SxProps, Theme } from '@mui/material/styles'
import Tooltip from '@mui/material/Tooltip'
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import { useFavoriteIds, useToggleFavorite } from '../../hooks/useFavorites'

interface FavoriteButtonProps {
  productId: string
  size?: 'small' | 'medium' | 'large'
  /** sx của IconButton — card cần định vị tuyệt đối, trang chi tiết thì không. */
  sx?: SxProps<Theme>
}

/**
 * Nút tim dùng chung. Tự đọc trạng thái từ cache ids nên chỗ gọi chỉ cần truyền
 * productId — không phải luồn prop `isFavorite` qua từng cấp component.
 *
 * Nút nằm ĐÈ LÊN link phủ toàn bộ card sản phẩm, nên phải chặn cả preventDefault
 * lẫn stopPropagation, giống nút thêm vào giỏ.
 */
export default function FavoriteButton({ productId, size = 'small', sx }: FavoriteButtonProps) {
  const favoriteIds = useFavoriteIds()
  const { toggleFavorite, isPending } = useToggleFavorite()
  const isFavorite = favoriteIds.has(productId)

  const label = isFavorite ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    toggleFavorite(productId, isFavorite)
  }

  return (
    <Tooltip title={label}>
      {/* span để tooltip còn hiện được lúc nút disabled */}
      <span style={{ display: 'inline-flex' }}>
        <IconButton
          size={size}
          onClick={handleClick}
          disabled={isPending}
          aria-label={label}
          aria-pressed={isFavorite}
          sx={sx}
        >
          {isFavorite ? (
            <FavoriteRoundedIcon fontSize={size} sx={{ color: 'error.main' }} />
          ) : (
            <FavoriteBorderRoundedIcon fontSize={size} />
          )}
        </IconButton>
      </span>
    </Tooltip>
  )
}
