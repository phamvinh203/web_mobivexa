import Box from '@mui/material/Box'
import Pagination from '@mui/material/Pagination'

interface PaginationBarProps {
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/**
 * Thanh phân trang dùng chung. Luôn cuộn lên đầu khi đổi trang — trước đây bốn
 * chỗ tự dựng khối này và chỉ một chỗ có cuộn, nên hành vi lệch nhau mà không
 * ai để ý. Tự ẩn khi chỉ có một trang.
 */
export default function PaginationBar({ page, totalPages, onChange }: PaginationBarProps) {
  if (totalPages <= 1) return null

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
      <Pagination
        count={totalPages}
        page={page}
        color="primary"
        onChange={(_, value) => {
          onChange(value)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />
    </Box>
  )
}
