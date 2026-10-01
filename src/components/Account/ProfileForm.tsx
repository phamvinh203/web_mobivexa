import { useEffect, useRef } from 'react'
import type { ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import Skeleton from '@mui/material/Skeleton'
import Alert from '@mui/material/Alert'
import IconButton from '@mui/material/IconButton'
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded'
import { getProfile, updateProfile, uploadAvatar, userKeys } from '../../services/User/UserService'
import type { UpdateProfilePayload } from '../../services/User/UserTypes'
import { useAuth } from '../../context/AuthContext'
import { toastApiError } from '../../utils/apiError'
import { ALLOWED_IMAGE_ACCEPT, validateImageFile } from '../../utils/imageUpload'
import { validateFullName, validatePhone } from '../../utils/validators'
import { BRAND } from '../../config/brand'

interface ProfileFormValues {
  fullName: string
  phone: string
}

export default function ProfileForm() {
  const queryClient = useQueryClient()
  const { updateUser } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: userKeys.profile,
    queryFn: getProfile,
  })
  const user = data?.user

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({ defaultValues: { fullName: '', phone: '' } })

  // Query trả về sau khi form đã mount -> nạp giá trị thật vào form
  useEffect(() => {
    if (user) reset({ fullName: user.fullName, phone: user.phone ?? '' })
  }, [user, reset])

  const profileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (result) => {
      toast.success(result.message)
      // Header đọc tên từ AuthContext nên phải vá phiên, không chỉ invalidate query
      updateUser({ fullName: result.user.fullName, phone: result.user.phone })
      queryClient.invalidateQueries({ queryKey: userKeys.profile })
    },
    // 409 nếu số điện thoại đã thuộc về tài khoản khác
    onError: (err) => toastApiError(err, 'Cập nhật thông tin thất bại'),
  })

  const avatarMutation = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (result) => {
      toast.success(result.message)
      updateUser({ avatarUrl: result.avatarUrl, avatarPublicId: result.avatarPublicId })
      queryClient.invalidateQueries({ queryKey: userKeys.profile })
    },
    // 429 nếu quá 10 lần trong 1 giờ
    onError: (err) => toastApiError(err, 'Tải ảnh đại diện thất bại'),
  })

  const handlePickAvatar = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Reset input để chọn lại đúng file vừa chọn vẫn kích được onChange
    event.target.value = ''
    if (!file) return

    // Chặn ở FE bằng đúng bộ luật của multer — đỡ một vòng mạng và đỡ ăn quota
    const error = validateImageFile(file)
    if (error) return toast.error(error)

    avatarMutation.mutate(file)
  }

  const onSubmit = (values: ProfileFormValues) => {
    const payload: UpdateProfilePayload = { fullName: values.fullName.trim() }
    // Bỏ hẳn field khi rỗng: BE từ chối chuỗi rỗng (rớt PHONE_RE -> 400)
    const phone = values.phone.trim()
    if (phone) payload.phone = phone

    profileMutation.mutate(payload)
  }

  if (isPending) {
    return (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Skeleton variant="circular" width={72} height={72} />
          <Box sx={{ flex: 1, maxWidth: 260 }}>
            <Skeleton width="60%" height={28} />
            <Skeleton width="85%" />
          </Box>
        </Box>
        <Skeleton variant="rounded" height={56} sx={{ maxWidth: 600, mb: 2.5 }} />
        <Skeleton variant="rounded" height={56} sx={{ maxWidth: 600 }} />
      </Box>
    )
  }

  if (isError || !user) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => refetch()}>
            Thử lại
          </Button>
        }
      >
        Không tải được thông tin tài khoản.
      </Alert>
    )
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box sx={{ position: 'relative' }}>
          <Avatar
            src={user.avatarUrl ?? undefined}
            sx={{ width: 72, height: 72, bgcolor: BRAND.teal, color: BRAND.ink, fontSize: 28, fontWeight: 700 }}
          >
            {user.fullName.charAt(0)}
          </Avatar>
          <IconButton
            size="small"
            onClick={() => fileInputRef.current?.click()}
            loading={avatarMutation.isPending}
            aria-label="Đổi ảnh đại diện"
            sx={{
              position: 'absolute',
              right: -4,
              bottom: -4,
              bgcolor: '#fff',
              boxShadow: 2,
              '&:hover': { bgcolor: '#fff' },
            }}
          >
            <PhotoCameraRoundedIcon fontSize="small" />
          </IconButton>
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept={ALLOWED_IMAGE_ACCEPT}
            onChange={handlePickAvatar}
          />
        </Box>

        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 18 }}>{user.fullName}</Typography>
          <Typography sx={{ color: 'text.secondary' }}>{user.email}</Typography>
        </Box>
      </Box>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5, maxWidth: 600 }}
      >
        <TextField
          label="Họ và tên"
          fullWidth
          {...register('fullName', { validate: (v) => validateFullName(v) ?? true })}
          error={Boolean(errors.fullName)}
          helperText={errors.fullName?.message}
        />
        <TextField
          label="Số điện thoại"
          fullWidth
          {...register('phone', { validate: (v) => (v.trim() ? validatePhone(v) ?? true : true) })}
          error={Boolean(errors.phone)}
          helperText={errors.phone?.message ?? 'Có thể bỏ trống'}
        />
        {/* BE không có endpoint đổi email — validateUpdateProfile chỉ nhận fullName và phone */}
        <TextField
          label="Email"
          fullWidth
          disabled
          value={user.email}
          helperText="Không thể thay đổi email"
          sx={{ gridColumn: { sm: '1 / -1' } }}
        />

        <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={!isDirty}
            loading={profileMutation.isPending}
            sx={{ borderRadius: 999, px: 4 }}
          >
            Lưu thay đổi
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
