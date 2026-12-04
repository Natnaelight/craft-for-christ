import Form from "next/form";

type Props = {
  id: string; // each form on a page needs its own id
  defaultValue?: string; // pre-fills the box (used on the results page)
  preserve?: Record<string, string | undefined>; // filters to keep when searching
  placeholder?: string;
};

export default function SearchForm({
  id,
  defaultValue,
  preserve = {},
  placeholder = "Search",
}: Props) {
  return (
    <Form action="/products" role="search" className="relative">
      {Object.entries(preserve).map(([name, value]) =>
        value ? (
          <input key={name} type="hidden" name={name} value={value} />
        ) : null,
      )}

      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={60}
        autoComplete="off"
        enterKeyHint="search"
        className="w-full rounded-full border border-border bg-surface py-2.5 pl-4 pr-11 text-base text-foreground placeholder:text-muted focus:border-primary md:text-sm"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-primary"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="M16 16l4.5 4.5" />
        </svg>
      </button>
    </Form>
  );
}
