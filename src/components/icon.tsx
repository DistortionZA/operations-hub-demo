import type { SVGProps } from "react";

export type IconName =
  | "home"
  | "sales"
  | "analytics"
  | "calculator"
  | "reports"
  | "invoices"
  | "reference"
  | "menu"
  | "close"
  | "arrow";

type IconProps = SVGProps<SVGSVGElement> & {
  name: IconName;
};

export function Icon({ name, ...props }: IconProps) {
  const paths: Record<IconName, React.ReactNode> = {
    home: (
      <>
        <path d="M3.5 10.4 10 4.8l6.5 5.6" />
        <path d="M5.5 9.2v6.2h9V9.2M8.2 15.4v-4h3.6v4" />
      </>
    ),
    sales: (
      <>
        <path d="M3.5 15.5h13" />
        <path d="m4.8 12.8 3.1-3.1 2.5 1.9 4.8-5" />
        <path d="M12.2 6.6h3v3" />
      </>
    ),
    analytics: (
      <>
        <path d="M4 15.5V10h2.8v5.5M8.6 15.5V5.3h2.8v10.2M13.2 15.5V8h2.8v7.5" />
      </>
    ),
    calculator: (
      <>
        <rect x="4" y="2.8" width="12" height="14.4" rx="1.8" />
        <path d="M6.5 6.3h7M7 10h.1M10 10h.1M13 10h.1M7 13.4h.1M10 13.4h.1M13 13.4h.1" />
      </>
    ),
    reports: (
      <>
        <path d="M5 2.8h7l3 3v11.4H5z" />
        <path d="M12 2.8v3h3M7.5 9h5M7.5 12h5M7.5 15h3" />
      </>
    ),
    invoices: (
      <>
        <path d="M5 2.8h10v14.4l-2-1.2-2 1.2-2-1.2-2 1.2-2-1.2z" />
        <path d="M7.5 7h5M7.5 10h5M7.5 13h3" />
      </>
    ),
    reference: (
      <>
        <path d="M3.8 4.2c2.3-.8 4.3-.5 6.2.8v11c-1.9-1.3-3.9-1.6-6.2-.8z" />
        <path d="M16.2 4.2c-2.3-.8-4.3-.5-6.2.8v11c1.9-1.3 3.9-1.6 6.2-.8z" />
      </>
    ),
    menu: <path d="M3 5.5h14M3 10h14M3 14.5h14" />,
    close: <path d="m4.5 4.5 11 11M15.5 4.5l-11 11" />,
    arrow: <path d="M4 10h11M11 6l4 4-4 4" />,
  };

  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}

