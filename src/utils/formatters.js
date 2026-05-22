export function formatCurrency(value = 0) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(value) {
  const date = value?.toDate ? value.toDate() : new Date(value || Date.now());
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function getProductStock(product) {
  return Number(product.stock ?? product.quantity ?? 0);
}

export function getOrderTotal(order) {
  return Number(order.totalAmount ?? order.totals?.grandTotal ?? order.total ?? 0);
}
