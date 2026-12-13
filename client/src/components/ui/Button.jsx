// components/ui/Button.jsx

function Button({
    children,
    onClick,
    type = "button",
    disabled = false,
    className = "",
}) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`rounded-xl bg-primary-dark px-4 py-3 text-xl font-bold text-white transition-colors hover:bg-[#c94a14] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-dark-blue disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        >
            {children}
        </button>
    );
}

export default Button;
