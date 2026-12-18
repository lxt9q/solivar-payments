import React, { useId } from 'react';

interface SolivarLogoProps {
  className?: string;
}

export const SolivarLogo: React.FC<SolivarLogoProps> = ({
  className = 'w-10 h-10',
}) => {
  const gradientId = useId();

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="شعار سوليفار Solivar"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="12"
          y1="8"
          x2="52"
          y2="56"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#46A6A6" />
          <stop offset="55%" stopColor="#2D6E6E" />
          <stop offset="100%" stopColor="#1D5050" />
        </linearGradient>
      </defs>

      {/* Upper geometric arch with crisp right-closed horizontal slot */}
      <path
        d="M15 31V22.5C15 14.5 21 9 29.5 9H49V24.5H31.5C29.4 24.5 28 25.8 28 28V31.5L22.5 33V27.5C22.5 22.8 25.8 19.5 30.8 19.5H43.5V14.5H29.5C24.2 14.5 20.5 17.8 20.5 22.5V32.5L15 31Z"
        fill={`url(#${gradientId})`}
      />

      {/* Lower S-wave ribbon with crisp left-closed horizontal slot */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15 36.5H24.5C29.5 36.5 32.5 34.5 36 31.5C39 29 42 28 46 28H49V42C49 50 43 55 34.5 55H15V44H33.5C37.2 44 39.5 41.8 39.5 38.2V35.2C38.4 35.8 37.4 36.6 36.2 37.6C32.6 40.8 29 42 24.5 42H15V36.5ZM20.5 48.2H34.5C39.2 48.2 42.5 45.4 42.5 41V34.2H44.8V41C44.8 46.8 40.2 50.6 34.5 50.6H20.5V48.2Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
};
