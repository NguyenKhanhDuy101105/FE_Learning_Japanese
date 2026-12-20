interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "w-9 h-9" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#3C4BB4" />
      <path
        d="M12 20C12 15.5817 15.5817 12 20 12H36C40.4183 12 44 15.5817 44 20V30C44 34.4183 40.4183 38 36 38H22L14 44V36.5C12.75 34.7 12 32.45 12 30V20Z"
        fill="#FFFFFF"
      />
      <circle cx="28" cy="25" r="6.5" fill="#D9432B" />
      <path
        d="M27 33C27 29.6863 29.6863 27 33 27H47C50.3137 27 53 29.6863 53 33V42C53 45.3137 50.3137 48 47 48H46V53.5L39.5 48H33C29.6863 48 27 45.3137 27 42V33Z"
        fill="#F4A4C0"
      />
      <text
        x="40"
        y="42.5"
        textAnchor="middle"
        fill="#3D1E2D"
        fontSize="14.5"
        fontWeight="800"
      >
        あ
      </text>
    </svg>
  );
}

export function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5 shrink-0 group">
      <BrandMark className="w-9 h-9 shadow-xs rounded-xl transition-transform duration-200 group-hover:scale-105" />
      <div className="leading-none">
        <div className="text-[17px] font-extrabold tracking-tight">
          <span className="text-[#1F2233]">Cùng </span>
          <span className="text-[#3C4BB4]">Duy</span>
        </div>
        <div className="text-[9.5px] font-bold tracking-[0.2em] text-[#506078] uppercase mt-1">
          HỌC TIẾNG NHẬT
        </div>
      </div>
    </div>
  );
}
