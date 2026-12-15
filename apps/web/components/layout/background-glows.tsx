/** Các vệt màu pastel mờ phía sau nội dung — nền chung lấy từ trang đăng nhập. */
export function BackgroundGlows() {
  return (
    <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-secondary/25 rounded-full blur-3xl" />
      <div className="absolute top-1/3 right-10 w-80 h-80 bg-pale-pink/20 rounded-full blur-3xl" />
    </div>
  );
}
