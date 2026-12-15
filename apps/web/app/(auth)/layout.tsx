import { BackgroundGlows } from '@/components/layout/background-glows';
import { BrandLogo } from '@/components/layout/brand-logo';

/** Layout chung cho đăng nhập / đăng ký. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative isolate min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <BackgroundGlows />
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <BrandLogo size="lg" className="justify-center" />
        {children}
      </div>
    </div>
  );
}
