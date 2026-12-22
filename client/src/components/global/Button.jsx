import React from "react";

const Button = ({
  as: Tagname = "button",
  children,
  className = "",
  variant = "white",
  ...props
}) => {
  const variantClasses = {
    transparent:
      "bg-transparent text-success_207 !p-0 hover:translate-x-1 transition-transform duration-300",
    green:
      "glossy-btn glossy-btn-green bg-gradient-to-b from-[#08c90f] to-success_207 text-white",
    white:
      "glossy-btn bg-white/85 backdrop-blur-md text-success_207 border border-black/15 shadow-sm hover:shadow-md dark:bg-white/10 dark:text-emerald-300 dark:border-white/20",
  };

  return (
    <Tagname
      {...props}
      className={`
        ${variantClasses[variant]}
       py-2 lg:py-4 px-4 lg:px-10
       text-[8px] lg:text-[16px]
        font-semibold
        leading-[120%]
        flex items-center
        justify-center
       gap-2 lg:gap-4
        rounded-full
        ${className}
      `}
    >
      {children}
    </Tagname>
  );
};

export default Button;
