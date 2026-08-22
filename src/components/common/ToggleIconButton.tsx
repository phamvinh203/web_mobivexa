import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import type { SxProps, Theme } from '@mui/material/styles'
import type MuiSvgIcon from '@mui/material/SvgIcon'

type SvgIconComponent = typeof MuiSvgIcon

interface ToggleIconButtonProps {
  active: boolean
  /** Nhãn khi CHƯA bật — dùng cho cả tooltip lẫn aria-label. */
  label: string
  /** Nhãn khi ĐANG bật. */
  activeLabel: string
  icon: SvgIconComponent
  /** Mặc định dùng lại `icon` — chỉ khai khi trạng thái bật đổi hẳn hình (tim rỗng -> tim đặc). */
  activeIcon?: SvgIconComponent
  /** Màu icon lúc bật, ví dụ 'error.main'. */
  activeColor?: string
  onToggle: () => void
  disabled?: boolean
  size?: 'small' | 'medium' | 'large'
  /** sx của IconButton — card cần định vị tuyệt đối, trang chi tiết thì không. */
  sx?: SxProps<Theme>
}

/**
 * Nút biểu tượng bật/tắt: yêu thích, so sánh.
 *
 * Gom lại vì hai nút đó từng là hai bản chép của cùng một khung — và đã kịp lệch
 * nhau: bản yêu thích có <span> bọc ngoài (MUI Tooltip không gắn được vào child
 * đang disabled, thiếu nó là tooltip câm khi nút khoá), bản so sánh thì không.
 * Hai nút ngồi cạnh nhau trên CÙNG một card mà render ra DOM khác nhau.
 *
 * Nút nằm ĐÈ LÊN link phủ kín card nên tự chặn preventDefault + stopPropagation
 * — chỗ gọi không phải nhớ.
 */
export default function ToggleIconButton({
  active,
  label,
  activeLabel,
  icon: Icon,
  activeIcon: ActiveIcon,
  activeColor,
  onToggle,
  disabled,
  size = 'small',
  sx,
}: ToggleIconButtonProps) {
  const CurrentIcon = active ? ActiveIcon ?? Icon : Icon
  const currentLabel = active ? activeLabel : label

  return (
    // describeChild: nút đã tự có aria-label, không có cờ này thì Tooltip gắn
    // THÊM một aria-label y hệt lên <span> bọc ngoài, thành hai phần tử cùng
    // nhãn nằm lồng nhau — trình đọc màn hình đọc hai lần.
    <Tooltip title={currentLabel} describeChild>
      {/* span để tooltip còn hiện được lúc nút disabled */}
      <span style={{ display: 'inline-flex' }}>
        <IconButton
          size={size}
          disabled={disabled}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            onToggle()
          }}
          aria-label={currentLabel}
          aria-pressed={active}
          sx={sx}
        >
          <CurrentIcon fontSize={size} sx={active && activeColor ? { color: activeColor } : undefined} />
        </IconButton>
      </span>
    </Tooltip>
  )
}
