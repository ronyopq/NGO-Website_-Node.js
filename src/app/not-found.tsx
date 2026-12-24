import Link from "next/link";
import { ChevronRight } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-green-900 px-[15px] py-20 text-center text-white">
      <p className="text-[70px] font-semibold leading-[78px] md:text-[120px] md:leading-[130px]">404</p>
      <h1 className="text-[26px] font-semibold leading-[34px] md:text-[32px] md:font-bold md:leading-[42px]">
        Page not found
      </h1>
      <p className="max-w-[520px] text-base font-normal leading-[26px] text-white/80">
        The page you are looking for may have been moved or no longer exists.
      </p>
      <Link
        href="/"
        className="mt-2 flex w-fit flex-row items-center gap-2 rounded-full bg-red-600 stroke-white px-6 py-[13px] text-sm font-semibold leading-[22px] text-white transition-all duration-300 hover:bg-red-900 md:py-[15px] md:text-base md:leading-[24px]"
      >
        <span>Back to Home</span>
        <ChevronRight />
      </Link>
    </div>
  );
}
