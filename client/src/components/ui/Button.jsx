import Link from "next/link";
import { cn } from "@/lib/utils";
const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-emerald-700/20 focus-visible:ring-offset-1 focus-visible:ring-offset-white select-none";
const variants = {
    primary: "bg-ink text-white shadow-micro hover:bg-ink-soft",
    brand: "bg-brand text-white shadow-micro hover:bg-brand-hover",
    secondary: "border border-line bg-surface text-ink shadow-micro hover:border-zinc-300 hover:bg-[#FCFCFB]",
    ghost: "text-stone-text hover:bg-recessed hover:text-ink",
    danger: "border border-rose-200 bg-surface text-rose-700 hover:border-rose-300 hover:bg-rose-50",
};
const sizes = {
    sm: "h-8 px-3 text-[13px]",
    md: "h-9 px-3.5 text-sm",
    lg: "h-11 px-5 text-[15px]",
};
export function buttonClass({ variant = "primary", size = "md", className } = {}) {
    return cn(base, variants[variant], sizes[size], className);
}
export function Button({ variant, size, className, type = "button", ...props }) {
    return <button type={type} className={buttonClass({ variant, size, className })} {...props}/>;
}
export function ButtonLink({ variant, size, className, href, children, ...props }) {
    return (<Link href={href} className={buttonClass({ variant, size, className })} {...props}>
      {children}
    </Link>);
}
