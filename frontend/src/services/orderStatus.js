export const orderStatusLabels = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  delivered: 'Đã giao hàng',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
  returned: 'Trả hàng',
};

export const orderStatusLabel = (status) => orderStatusLabels[status] ?? status;

const paymentStatusLabels = {
  unpaid: 'Chưa thanh toán',
  pending: 'Chờ xác nhận thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Thanh toán thất bại',
};

export const paymentStatusLabel = (status) => paymentStatusLabels[status] ?? '—';
