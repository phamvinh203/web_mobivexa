import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import { createAddress, updateAddress, userKeys } from '../../services/User/UserService'
import type { Address } from '../../services/User/UserTypes'
import { toastApiError } from '../../utils/apiError'
import { validateFullName, validatePhone } from '../../utils/validators'

interface AddressFormValues {
  fullName: string
  phone: string
  province: string
  district: string
  ward: string
  streetDetail: string
  isDefault: boolean
}

const EMPTY: AddressFormValues = {
  fullName: '',
  phone: '',
  province: '',
  district: '',
  ward: '',
  streetDetail: '',
  isDefault: false,
}

interface AddressFormDialogProps {
  open: boolean
  /** null = thêm mới, có giá trị = sửa */
  address: Address | null
  onClose: () => void
}

export default function AddressFormDialog({ open, address, onClose }: AddressFormDialogProps) {
  const queryClient = useQueryClient()
  const isEdit = address !== null

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({ defaultValues: EMPTY })

  // Nạp lại mỗi lần mở: cùng một dialog dùng cho cả thêm lẫn sửa nhiều địa chỉ
  useEffect(() => {
    if (!open) return
    reset(
      address
        ? {
            fullName: address.fullName,
            phone: address.phone,
            province: address.province,
            district: address.district,
            ward: address.ward,
            streetDetail: address.streetDetail,
            isDefault: address.isDefault,
          }
        : EMPTY,
    )
  }, [open, address, reset])

  const mutation = useMutation({
    mutationFn: (values: AddressFormValues) =>
      address ? updateAddress({ id: address.id, ...values }) : createAddress(values),
    onSuccess: (result) => {
      toast.success(result.message)
      queryClient.invalidateQueries({ queryKey: userKeys.addresses })
      onClose()
    },
    onError: (err) => toastApiError(err, isEdit ? 'Cập nhật địa chỉ thất bại' : 'Thêm địa chỉ thất bại'),
  })

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 800 }}>{isEdit ? 'Sửa địa chỉ' : 'Thêm địa chỉ'}</DialogTitle>

      {/* validateAddress của BE chạy cho cả POST lẫn PUT nên sửa cũng phải gửi đủ 6 trường */}
      <Box component="form" onSubmit={handleSubmit((values) => mutation.mutate(values))}>
        <DialogContent
          sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5, pt: 1 }}
        >
          <TextField
            label="Họ tên người nhận"
            fullWidth
            autoFocus
            {...register('fullName', { validate: (v) => validateFullName(v) ?? true })}
            error={Boolean(errors.fullName)}
            helperText={errors.fullName?.message}
          />
          <TextField
            label="Số điện thoại"
            fullWidth
            {...register('phone', { validate: (v) => validatePhone(v) ?? true })}
            error={Boolean(errors.phone)}
            helperText={errors.phone?.message}
          />
          <TextField
            label="Tỉnh / Thành phố"
            fullWidth
            {...register('province', { required: 'Vui lòng nhập tỉnh/thành phố' })}
            error={Boolean(errors.province)}
            helperText={errors.province?.message}
          />
          <TextField
            label="Quận / Huyện"
            fullWidth
            {...register('district', { required: 'Vui lòng nhập quận/huyện' })}
            error={Boolean(errors.district)}
            helperText={errors.district?.message}
          />
          <TextField
            label="Phường / Xã"
            fullWidth
            {...register('ward', { required: 'Vui lòng nhập phường/xã' })}
            error={Boolean(errors.ward)}
            helperText={errors.ward?.message}
          />
          <TextField
            label="Số nhà, tên đường"
            fullWidth
            {...register('streetDetail', { required: 'Vui lòng nhập số nhà, tên đường' })}
            error={Boolean(errors.streetDetail)}
            helperText={errors.streetDetail?.message}
          />

          {/* Địa chỉ đang mặc định thì bỏ tick cũng không có tác dụng — BE chỉ xử lý
              chiều bật lên. Muốn đổi mặc định thì bấm nút ở địa chỉ khác. */}
          <FormControlLabel
            sx={{ gridColumn: { sm: '1 / -1' } }}
            control={<Checkbox size="small" disabled={address?.isDefault} {...register('isDefault')} />}
            label="Đặt làm địa chỉ mặc định"
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} sx={{ borderRadius: 999 }}>
            Huỷ
          </Button>
          <Button
            type="submit"
            variant="contained"
            loading={mutation.isPending}
            sx={{ borderRadius: 999, px: 3 }}
          >
            {isEdit ? 'Lưu' : 'Thêm'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  )
}
