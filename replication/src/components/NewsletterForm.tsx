"use client";

export default function NewsletterForm() {
  return (
    <form
      className="mt-6 flex flex-col gap-3"
      onSubmit={(e) => e.preventDefault()}
    >
      <input
        type="email"
        required
        placeholder="Email address"
        className="w-full bg-white text-ink placeholder:text-ink/40 rounded-[10px] px-5 py-4 outline-none focus:ring-2 focus:ring-accent"
      />
      <button
        type="submit"
        className="w-full bg-accent text-white font-semibold rounded-[10px] px-5 py-4 hover:bg-white hover:text-ink transition-colors"
      >
        Sign up
      </button>
    </form>
  );
}
