import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";

/** External links open safely in a new tab; internal and anchor links stay as they are. */
function A({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) {
  const external = /^https?:\/\//.test(href);
  if (!external) return <a href={href} {...rest}>{children}</a>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Wide tables scroll inside their own focusable box instead of the page. */
function Table(props: ComponentPropsWithoutRef<"table">) {
  return (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  );
}

const components: MDXComponents = { a: A, table: Table };

export function useMDXComponents(): MDXComponents {
  return components;
}
