// components/ui/Input.jsx
// "children" is placed at the right edge of the field (e.g. the show password button)

function Input({ id, label, icon: Icon, children, ...inputProps }) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="font-semibold text-dark-blue">
                {label}
            </label>
            <div className="relative">
                {Icon && (
                    <Icon
                        size={22}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-dark-blue"
                    />
                )}
                <input
                    id={id}
                    className={`glass-input w-full rounded-xl py-3 pl-12 text-lg text-dark-blue placeholder:text-dark-blue/65 ${children ? "pr-12" : "pr-3"}`}
                    {...inputProps}
                />
                {children}
            </div>
        </div>
    );
}

export default Input;
