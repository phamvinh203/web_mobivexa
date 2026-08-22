import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Typography from '@mui/material/Typography'
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded'
import AccountLayout from '../../components/Account/AccountLayout'
import ProductGrid from '../../components/Product/ProductGrid'
import PaginationBar from '../../components/common/PaginationBar'
import { usePageParam } from '../../hooks/usePageParam'
import { favoriteKeys, getFavorites } from '../../services/Favorite/FavoriteService'

const PAGE_SIZE = 12

export default function FavoritePage() {
  const [page, setPage] = usePageParam()
  const query = { page, limit: PAGE_SIZE }

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: favoriteKeys.list(query),
    queryFn: () => getFavorites(query),
    // Giữ lưới cũ trong lúc tải trang kế, thay vì nháy skeleton cả trang
    placeholderData: keepPreviousData,
  })

  const favorites = data?.favorites ?? []
  const pagination = data?.pagination

  return (
    <AccountLayout title="Sản phẩm yêu thích" description="Những sản phẩm bạn đã lưu lại để xem sau.">
      {pagination && pagination.total > 0 && (
        <Typography sx={{ fontWeight: 800, mb: 1.5 }}>Đã lưu ({pagination.total})</Typography>
      )}

      {/* ProductGrid tự lo cả ba trạng thái tải/lỗi/rỗng — chỉ đổi lời khối trống */}
      <ProductGrid
        products={favorites.map((favorite) => favorite.product)}
        isLoading={isPending}
        isError={isError}
        onRetry={refetch}
        skeletonCount={PAGE_SIZE}
        emptyIcon={FavoriteBorderRoundedIcon}
        emptyTitle="Chưa có sản phẩm yêu thích"
        emptyDescription="Bấm biểu tượng trái tim trên sản phẩm để lưu lại xem sau."
      />

      {pagination && (
        <PaginationBar page={pagination.page} totalPages={pagination.totalPages} onChange={setPage} />
      )}
    </AccountLayout>
  )
}
