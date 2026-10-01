import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Alert from '@mui/material/Alert'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import AddressFormDialog from './AddressFormDialog'
import { deleteAddress, getAddresses, setDefaultAddress, userKeys } from '../../services/User/UserService'
import type { Address } from '../../services/User/UserTypes'
import { toastApiError } from '../../utils/apiError'
import { BRAND } from '../../config/brand'

function formatAddress(address: Address): string {
  return [address.streetDetail, address.ward, address.district, address.province].join(', ')
}

export default function AddressBook() {
  const queryClient = useQueryClient()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Address | null>(null)

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: userKeys.addresses,
    queryFn: getAddresses,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: userKeys.addresses })

  const defaultMutation = useMutation({
    mutationFn: setDefaultAddress,
    onSuccess: (result) => {
      toast.success(result.message)
      invalidate()
    },
    onError: (err) => toastApiError(err, 'Không đặt được địa chỉ mặc định'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: (result) => {
      toast.success(result.message)
      // Xoá địa chỉ mặc định thì BE tự nâng cái mới nhất lên — phải load lại
      // danh sách chứ không suy được ở FE
      invalidate()
    },
    onError: (err) => toastApiError(err, 'Xoá địa chỉ thất bại'),
  })

  const openCreate = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (address: Address) => {
    setEditing(address)
    setDialogOpen(true)
  }

  const handleDelete = (address: Address) => {
    if (!window.confirm(`Xoá địa chỉ "${formatAddress(address)}"?`)) return
    deleteMutation.mutate(address.id)
  }

  const addresses = data?.addresses ?? []
  const busyId = deleteMutation.variables ?? defaultMutation.variables

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 2 }}>
        <Typography sx={{ color: 'text.secondary' }}>
          Địa chỉ mặc định được điền sẵn khi thanh toán.
        </Typography>
        <Button
          variant="outlined"
          startIcon={<AddRoundedIcon />}
          onClick={openCreate}
          sx={{ borderRadius: 999, flexShrink: 0 }}
        >
          Thêm địa chỉ
        </Button>
      </Box>

      {isPending && (
        <Box sx={{ display: 'grid', gap: 1.5 }}>
          <Skeleton variant="rounded" height={104} />
          <Skeleton variant="rounded" height={104} />
        </Box>
      )}

      {isError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Thử lại
            </Button>
          }
        >
          Không tải được sổ địa chỉ.
        </Alert>
      )}

      {!isPending && !isError && addresses.length === 0 && (
        <Box
          sx={{
            border: '1px dashed',
            borderColor: 'divider',
            borderRadius: 3,
            p: 4,
            textAlign: 'center',
            color: 'text.secondary',
          }}
        >
          Chưa có địa chỉ nào. Địa chỉ đầu tiên sẽ tự động là mặc định.
        </Box>
      )}

      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {addresses.map((address) => (
          <Box
            key={address.id}
            sx={{
              border: '1px solid',
              borderColor: address.isDefault ? BRAND.teal : 'divider',
              borderRadius: 3,
              p: 2,
              opacity: busyId === address.id ? 0.5 : 1,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
              <Typography sx={{ fontWeight: 700 }}>{address.fullName}</Typography>
              <Typography sx={{ color: 'text.secondary' }}>· {address.phone}</Typography>
              {address.isDefault && (
                <Chip label="Mặc định" size="small" sx={{ bgcolor: BRAND.teal, color: BRAND.ink, fontWeight: 700 }} />
              )}
            </Box>

            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {formatAddress(address)}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, mt: 1.5, flexWrap: 'wrap' }}>
              <Button size="small" onClick={() => openEdit(address)}>
                Sửa
              </Button>
              {!address.isDefault && (
                <Button
                  size="small"
                  onClick={() => defaultMutation.mutate(address.id)}
                  disabled={defaultMutation.isPending}
                >
                  Đặt làm mặc định
                </Button>
              )}
              <Button
                size="small"
                color="error"
                onClick={() => handleDelete(address)}
                disabled={deleteMutation.isPending}
              >
                Xoá
              </Button>
            </Box>
          </Box>
        ))}
      </Box>

      <AddressFormDialog open={dialogOpen} address={editing} onClose={() => setDialogOpen(false)} />
    </Box>
  )
}
