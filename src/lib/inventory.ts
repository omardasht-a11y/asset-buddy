export function isLowStock(stockQuantity: number, minimumStock: number): boolean {
  return stockQuantity <= minimumStock;
}