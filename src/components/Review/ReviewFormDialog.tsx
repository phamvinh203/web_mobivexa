import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Rating from '@mui/material/Rating'
import IconButton from '@mui/material/IconButton'
import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import { createReview, reviewKeys, updateReview } from '../../services/Review/ReviewService'
import type { MyReview, PendingReviewItem } from '../../services/Review/ReviewTypes'
import { toastApiError } from '../../utils/apiError'
import { ALLOWED_IMAGE_ACCEPT, validateImageFile } from '../../utils/imageUpload'
import {
  MAX_REVIEW_CONTENT,
  MAX_REVIEW_PHOTOS,
  MIN_REVIEW_CONTENT,
} from '../../config/reviewLimits'
import { BRAND } from '../../config/brand'

/** Ảnh kèm URL xem trước, tạo MỘT lần lúc chọn file. */
interface PickedPhoto {
  file: File
  previewUrl: string
}

interface ReviewFormDialogProps {
  open: boolean
  onClose: () => void
  /** Viết mới cho một dòng hàng đã giao. */
  pendingItem?: PendingReviewItem | null
  /** Sửa đánh giá đã có. */
  review?: MyReview | null
}

/**
 * Dialog giữ nguyên để còn hiệu ứng đóng/mở, còn phần form chỉ mount khi mở và
 * được key theo mục tiêu — nhờ vậy state khởi tạo đúng mà không cần useEffect
 * đồng bộ tay (cách đó gây cascading render, eslint cũng chặn).
 */
export default function ReviewFormDialog({ open, onClose, pendingItem, review }: ReviewFormDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      {open && (
        <ReviewForm
          key={review?.id ?? pendingItem?.id ?? 'new'}
          onClose={onClose}
          pendingItem={pendingItem}
          review={review}
        />
      )}
    </Dialog>
  )
}

function ReviewForm({
  onClose,
  pendingItem,
  review,
}: Omit<ReviewFormDialogProps, 'open'>) {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const isEdit = Boolean(review)

  const [rating, setRating] = useState(review?.rating ?? 5)
  const [content, setContent] = useState(review?.content ?? '')
  const [photos, setPhotos] = useState<PickedPhoto[]>([])

  /**
   * Blob URL giữ nguyên bytes của File trong bộ nhớ tới khi revoke. Trước đây
   * URL được tạo ngay trong render nên mỗi lần gõ một ký tự lại sinh thêm một
   * URL cho MỖI ảnh — gõ vài trăm ký tự với 5 ảnh là giữ hàng trăm MB.
   *
   * Bỏ từng ảnh thì revoke ngay trong removePhoto; ở đây chỉ dọn nốt lúc đóng
   * form. Phải đi qua ref: nếu để [photos] làm dependency thì cleanup chạy mỗi
   * lần thêm ảnh và revoke luôn URL đang hiển thị.
   */
  const photosRef = useRef(photos)
  useEffect(() => {
    photosRef.current = photos
  }, [photos])
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.previewUrl)), [])

  const mutation = useMutation({
    mutationFn: () =>
      review
        ? updateReview({ id: review.id, rating, content, ...(files.length > 0 && { photos: files }) })
        : createReview({ orderItemId: pendingItem!.id, rating, content, ...(files.length > 0 && { photos: files }) }),
    onSuccess: () => {
      toast.success(isEdit ? 'Đã cập nhật đánh giá' : 'Cảm ơn bạn đã đánh giá!')
      queryClient.invalidateQueries({ queryKey: reviewKeys.all })
      onClose()
    },
    // 409 đã đánh giá rồi · 400 quá 30 ngày không sửa được nữa
    onError: (err) => toastApiError(err, isEdit ? 'Không cập nhật được đánh giá' : 'Không gửi được đánh giá'),
  })

  const handlePickPhotos = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? [])
    event.target.value = ''

    for (const file of picked) {
      const error = validateImageFile(file)
      if (error) return toast.error(error)
    }
    // BE cắt bớt sau ảnh thứ 5 mà không báo lỗi — chặn ở đây để người dùng biết
    setPhotos((prev) => {
      if (prev.length + picked.length > MAX_REVIEW_PHOTOS) {
        toast.info(`Tối đa ${MAX_REVIEW_PHOTOS} ảnh`)
      }
      const room = Math.max(0, MAX_REVIEW_PHOTOS - prev.length)
      const added = picked.slice(0, room).map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      }))
      return [...prev, ...added]
    })
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl)
      return prev.filter((_, i) => i !== index)
    })
  }

  const files = photos.map((p) => p.file)

  const trimmedLength = content.trim().length
  const contentError =
    trimmedLength > 0 && trimmedLength < MIN_REVIEW_CONTENT
      ? `Cần ít nhất ${MIN_REVIEW_CONTENT} ký tự`
      : ''
  const canSubmit = trimmedLength >= MIN_REVIEW_CONTENT && trimmedLength <= MAX_REVIEW_CONTENT
  const productName = review?.product.name ?? pendingItem?.productName ?? ''

  return (
    <>
      <DialogTitle sx={{ fontWeight: 800 }}>{isEdit ? 'Sửa đánh giá' : 'Viết đánh giá'}</DialogTitle>

      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
        <Typography sx={{ fontWeight: 600 }}>{productName}</Typography>

        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 0.5 }}>
            Bạn chấm mấy sao?
          </Typography>
          <Rating value={rating} onChange={(_, value) => setRating(value ?? 1)} size="large" />
        </Box>

        <TextField
          label="Nhận xét"
          fullWidth
          multiline
          minRows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          error={Boolean(contentError)}
          helperText={contentError || `${trimmedLength}/${MAX_REVIEW_CONTENT} ký tự`}
          slotProps={{ htmlInput: { maxLength: MAX_REVIEW_CONTENT } }}
        />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Button
              size="small"
              startIcon={<AddPhotoAlternateOutlinedIcon />}
              onClick={() => fileInputRef.current?.click()}
              disabled={photos.length >= MAX_REVIEW_PHOTOS}
            >
              Thêm ảnh ({photos.length}/{MAX_REVIEW_PHOTOS})
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              multiple
              accept={ALLOWED_IMAGE_ACCEPT}
              onChange={handlePickPhotos}
            />
          </Box>

          {photos.length > 0 && (
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {photos.map((photo, i) => (
                <Box key={photo.previewUrl} sx={{ position: 'relative' }}>
                  <Box
                    component="img"
                    src={photo.previewUrl}
                    alt=""
                    sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 2, display: 'block' }}
                  />
                  <IconButton
                    size="small"
                    onClick={() => removePhoto(i)}
                    sx={{ position: 'absolute', top: -8, right: -8, bgcolor: '#fff', boxShadow: 1, '&:hover': { bgcolor: '#fff' } }}
                    aria-label="Bỏ ảnh"
                  >
                    <CloseRoundedIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}

          {/* BE thay TOÀN BỘ ảnh cũ khi có ảnh mới — nói rõ để đừng mất ảnh oan */}
          {isEdit && (review?.photos.length ?? 0) > 0 && (
            <Typography variant="caption" sx={{ color: 'warning.main', display: 'block', mt: 1 }}>
              Đánh giá đang có {review?.photos.length} ảnh. Chọn ảnh mới sẽ thay thế toàn bộ ảnh cũ.
            </Typography>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, bgcolor: BRAND.paper }}>
        <Button onClick={onClose} sx={{ borderRadius: 999 }}>
          Huỷ
        </Button>
        <Button
          variant="contained"
          disabled={!canSubmit}
          loading={mutation.isPending}
          onClick={() => mutation.mutate()}
          sx={{ borderRadius: 999, px: 3 }}
        >
          {isEdit ? 'Lưu' : 'Gửi đánh giá'}
        </Button>
      </DialogActions>
    </>
  )
}
