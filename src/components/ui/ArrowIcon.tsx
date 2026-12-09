type ArrowIconProps = {
	size?: number;
	className?: string;
};

/** Small outbound arrow used by buttons and links. Decorative. */
export default function ArrowIcon({size = 14, className}: ArrowIconProps) {
	return (
		<svg
			className={className}
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="square"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M3 13 13 3M5 3h8v8" />
		</svg>
	);
}
