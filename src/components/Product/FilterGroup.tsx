import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Collapse from '@mui/material/Collapse'
import Typography from '@mui/material/Typography'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'

interface FilterGroupProps {
  title: string
  /** Lựa chọn hiện tại, hiện cạnh tiêu đề khi nhóm đang đóng. */
  summary?: string
  defaultOpen?: boolean
  children: ReactNode
}

/**
 * Một nhóm bộ lọc đóng/mở được. Bấm cả hàng tiêu đề để bật, để người dùng gập
 * bớt 4 nhóm cho đỡ phải cuộn — nhất là trên mobile, nơi bộ lọc nằm trong
 * Drawer. Mặc định mở hết, giữ nguyên hành vi cũ.
 *
 * Lúc đóng vẫn hiện lựa chọn đang áp dụng nên không phải mở ra mới biết mình
 * đang lọc theo gì.
 */
export default function FilterGroup({ title, summary, defaultOpen = true, children }: FilterGroupProps) {
  const [open, setOpen] = useState(defaultOpen)
  const contentId = useId()

  return (
    <Box>
      <Box
        component="button"
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={contentId}
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 0,
          py: 0.75,
          bgcolor: 'transparent',
          border: 0,
          cursor: 'pointer',
          textAlign: 'left',
          color: 'text.primary',
          '&:hover': { color: 'primary.main' },
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'inherit' }}>
          {title}
        </Typography>

        {/* Đóng lại thì tiêu đề phải tự nói đang lọc gì, không thì mất dấu */}
        {!open && summary && (
          <Typography variant="caption" sx={{ color: 'text.secondary', ml: 'auto', minWidth: 0 }} noWrap>
            {summary}
          </Typography>
        )}

        <ExpandMoreRoundedIcon
          fontSize="small"
          sx={{
            ml: open || !summary ? 'auto' : 0,
            flexShrink: 0,
            color: 'text.secondary',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform .2s',
          }}
        />
      </Box>

      <Collapse in={open} unmountOnExit>
        <Box id={contentId} sx={{ pb: 0.5 }}>
          {children}
        </Box>
      </Collapse>
    </Box>
  )
}
