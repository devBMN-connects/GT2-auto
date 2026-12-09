import React from "react";
import Link from "next/link";

/** GT2 button: glowing pill. variant: black | green | ghost | light. */
export function Button({ children, variant = "black", href, arrow = true, className = "", ...rest }) {
  const classes = `btn btn-${variant} ${className}`.trim();
  const content = (
    <>
      <span>{children}</span>
      {arrow && <span aria-hidden="true">→</span>}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}
